import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { auditWebsite } from "./audit.js";

const PORT = Number(process.env.PORT || 8787);
const mcp = new McpServer({ name: "sitesignal-website-audit", version: "0.1.0" }, {
  instructions: "Audit only public HTTPS websites. The audit is a limited first-pass technical check, not a penetration test or certification. Never attempt login, form submission, state changes, or access to private network addresses."
});
mcp.tool("audit_website",
  "Run a read-only technical check of a public HTTPS website. Returns observed page metadata, response security headers, and prioritised recommendations. Does not crawl links, authenticate, submit forms, or modify the site.",
  { url: z.string().url().describe("Full public HTTPS URL to inspect, for example https://example.com") },
  async ({ url }) => {
    try {
      const result = await auditWebsite(url);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }], structuredContent: result };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Audit failed.";
      return { isError: true, content: [{ type: "text", text: message }] };
    }
  }
);

const http = createServer(async (req, res) => {
  if (req.url === "/health" && req.method === "GET") {
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify({ ok: true, service: "sitesignal", version: "0.1.0" }));
    return;
  }
  if (req.url !== "/mcp" || req.method !== "POST") {
    res.writeHead(404, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "Not found" })); return;
  }
  let body = "";
  req.on("data", chunk => { body += chunk; if (body.length > 1_000_000) req.destroy(); });
  req.on("end", async () => {
    try {
      const parsed = body ? JSON.parse(body) : undefined;
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      await mcp.connect(transport);
      await transport.handleRequest(req, res, parsed);
    } catch {
      if (!res.headersSent) { res.writeHead(400, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "Invalid MCP request" })); }
    }
  });
});
http.listen(PORT, "0.0.0.0", () => process.stdout.write(`SiteSignal MCP listening on :${PORT}/mcp\n`));
