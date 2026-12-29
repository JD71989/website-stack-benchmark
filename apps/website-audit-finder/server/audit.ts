import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import type { LookupFunction } from "node:net";
import { request as httpsRequest } from "node:https";
import type { IncomingHttpHeaders } from "node:http";

export type Finding = { id: string; category: string; severity: "high" | "medium" | "low"; title: string; detail: string; recommendation: string };
export type Audit = { url: string; checkedAt: string; httpStatus: number; title: string | null; description: string | null; score: number; findings: Finding[]; checks: Record<string, boolean | string | number | null> };

function isPublicIpv4(ip: string): boolean {
  const p = ip.split(".").map(Number);
  if (p.length !== 4 || p.some(n => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a,b] = p;
  const c = p[2];
  return !(a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 0 || b === 168 || b === 88 && c === 99)) ||
    (a === 198 && (b === 18 || b === 19 || b === 51 && c === 100)) ||
    (a === 203 && b === 0 && c === 113) || a === 255);
}
export function isPublicAddress(ip: string): boolean {
  const family = isIP(ip);
  if (family === 4) return isPublicIpv4(ip);
  // IPv6 is deliberately disabled in this prototype until a complete
  // special-purpose IPv6 registry check is implemented and tested.
  return false;
}
export function createPinnedLookup(address: { address: string; family: number }): LookupFunction {
  return (_hostname, options, callback) => {
    // Node 20+ may request all DNS candidates for automatic address-family
    // selection. In that mode the lookup callback must return an array.
    if (typeof options === "object" && options !== null && options.all === true) {
      callback(null, [address]);
      return;
    }
    callback(null, address.address, address.family);
  };
}

async function resolvePublicHost(hostname: string) {
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || isIP(hostname)) {
    throw new Error("Enter a public domain name, not a local or literal IP address.");
  }
  const addresses = await lookup(hostname, { all: true, verbatim: true, family: 4 });
  if (!addresses.length || addresses.some(a => !isPublicAddress(a.address))) {
    throw new Error("The domain does not resolve exclusively to public IP addresses.");
  }
  return addresses[0];
}
async function getPage(url: URL): Promise<{ status: number; headers: IncomingHttpHeaders; body: string }> {
  // Resolve and validate DNS before creating the request. Keeping this outside
  // the Promise executor ensures DNS failures reject through normal async flow.
  const address = await resolvePublicHost(url.hostname);
  return new Promise((resolve, reject) => {
    const req = httpsRequest({
      protocol: "https:", hostname: url.hostname, port: url.port || 443,
      path: url.pathname + url.search, method: "GET", servername: url.hostname,
      lookup: createPinnedLookup(address),
      headers: { "user-agent": "SiteSignalBot/0.1 (+public website diagnostics)", accept: "text/html,application/xhtml+xml" },
      timeout: 8000,
    }, response => {
      const chunks: Buffer[] = []; let size = 0;
      response.on("data", (chunk: Buffer) => {
        size += chunk.length;
        if (size > 1_500_000) {
          req.destroy(new Error("The page is larger than the 1.5 MB audit limit."));
          return;
        }
        chunks.push(chunk);
      });
      response.on("end", () => resolve({
        status: response.statusCode || 0,
        headers: response.headers,
        body: Buffer.concat(chunks).toString("utf8"),
      }));
      response.on("error", reject);
    });
    req.on("timeout", () => req.destroy(new Error("The website did not respond within 8 seconds.")));
    req.on("error", reject);
    req.end();
  });
}
function textMatch(html: string, pattern: RegExp): string | null {
  const match = html.match(pattern);
  return match?.[1]?.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').trim().slice(0, 300) || null;
}
export async function auditWebsite(input: string): Promise<Audit> {
  let url: URL;
  try { url = new URL(input); } catch { throw new Error("Enter a valid website URL, including https://."); }
  if (url.protocol !== "https:") throw new Error("For this first release, audits accept HTTPS websites only.");
  if (url.username || url.password || url.port && url.port !== "443") throw new Error("Credentials and non-standard ports are not accepted.");
  let page = await getPage(url);
  let finalUrl = url;
  if ([301,302,303,307,308].includes(page.status) && page.headers.location) {
    const next = new URL(page.headers.location, url);
    if (next.protocol !== "https:" || next.username || next.password || next.port && next.port !== "443") throw new Error("The website redirects outside the supported HTTPS endpoint.");
    finalUrl = next;
    page = await getPage(finalUrl);
  }
  const html = page.body;
  const title = textMatch(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
  const description = textMatch(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i) ||
    textMatch(html, /<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["'][^>]*>/i);
  const viewport = /<meta[^>]+name=["']viewport["']/i.test(html);
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  const canonical = /<link[^>]+rel=["'][^"']*canonical/i.test(html);
  const headers = page.headers;
  const checks = {
    https: true, httpStatus: page.status, title: Boolean(title), metaDescription: Boolean(description),
    viewport, h1Count, canonical, contentType: String(headers["content-type"] || ""),
    strictTransportSecurity: Boolean(headers["strict-transport-security"]),
    contentSecurityPolicy: Boolean(headers["content-security-policy"]),
    xContentTypeOptions: Boolean(headers["x-content-type-options"]),
    referrerPolicy: Boolean(headers["referrer-policy"]),
  };
  const findings: Finding[] = [];
  const add = (id: string, category: string, severity: Finding["severity"], title: string, detail: string, recommendation: string) =>
    findings.push({ id, category, severity, title, detail, recommendation });
  if (page.status < 200 || page.status >= 400) add("http-status","Availability","high", "Page returned an unsuccessful HTTP status", `The server returned HTTP ${page.status}.`, "Check hosting, routing, and server logs; ensure the intended public page returns HTTP 200.");
  if (!title) add("title","SEO","medium","Page title is missing","No HTML title element was detected.","Add a unique, descriptive title that explains the page and its purpose.");
  if (!description) add("description","SEO","low","Meta description is missing","No standard meta description was detected.","Add a concise page-specific description to help search engines and people understand the page.");
  if (!viewport) add("viewport","Mobile","medium","Mobile viewport declaration is missing","The page does not declare a standard responsive viewport.","Add a viewport meta tag with width=device-width and initial-scale=1.");
  if (h1Count === 0) add("h1-missing","Content structure","medium","No main heading detected","The HTML contains no H1 heading.","Add one clear primary heading that describes the page content.");
  if (h1Count > 1) add("h1-multiple","Content structure","low","Multiple H1 headings detected",`The page contains ${h1Count} H1 elements.`,"Review the heading hierarchy and ensure the primary page topic is clear.");
  if (!canonical) add("canonical","SEO","low","Canonical URL is not declared","No canonical link element was detected.","Add a canonical URL when the page has a preferred indexable address.");
  if (!headers["strict-transport-security"]) add("hsts","Security headers","medium","HSTS response header is missing","Strict-Transport-Security was not present in the response.","If HTTPS is fully enabled across the domain, configure an appropriate HSTS policy.");
  if (!headers["content-security-policy"]) add("csp","Security headers","medium","Content Security Policy is missing","Content-Security-Policy was not present in the response.","Design and test a Content Security Policy that matches the site's scripts, styles, and integrations.");
  if (!headers["x-content-type-options"]) add("nosniff","Security headers","low","X-Content-Type-Options is missing","The response does not include the nosniff header.","Set X-Content-Type-Options: nosniff.");
  if (!headers["referrer-policy"]) add("referrer-policy","Security headers","low","Referrer-Policy is missing","No Referrer-Policy response header was detected.","Set a policy such as strict-origin-when-cross-origin after checking application needs.");
  if (!String(headers["content-type"] || "").toLowerCase().includes("text/html")) add("content-type","Delivery","high","Response does not identify HTML content","The response content type is not recognised as HTML.","Check the URL and hosting configuration; serve the page with a correct text/html content type.");
  const deductions = findings.reduce((sum,f)=>sum + (f.severity==="high"?20:f.severity==="medium"?10:5),0);
  return { url: finalUrl.toString(), checkedAt: new Date().toISOString(), httpStatus: page.status, title, description, score: Math.max(0,100-deductions), findings, checks };
}
