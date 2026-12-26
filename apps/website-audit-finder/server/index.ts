import { createServer, type IncomingMessage } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { auditWebsite } from "./audit.js";

const PORT = Number(process.env.PORT || 8787);
function createMcpServer() {
  const server = new McpServer({ name: "sitesignal-website-audit", version: "0.1.0" }, {
    instructions: "Audit only public HTTPS websites. This is a limited first-pass technical check, not a penetration test or certification. Never attempt login, form submission, state changes, or access to private network addresses."
  });
  server.tool("audit_website",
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
  return server;
}
async function readJson(req: IncomingMessage): Promise<any> {
  const chunks: Buffer[] = []; let size = 0;
  for await (const chunk of req) {
    const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += part.length;
    if (size > 1_000_000) throw new Error("Request body too large.");
    chunks.push(part);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
const http = createServer(async (req, res) => {
  const path = new URL(req.url || "/", "http://localhost").pathname;
  if (path === "/health" && req.method === "GET") {
    res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify({ ok: true, service: "sitesignal", version: "0.1.0" }));
    return;
  }
  if (path === "/api/audit" && req.method === "POST") {
    try {
      const body = await readJson(req);
      if (typeof body.url !== "string") throw new Error("A website URL is required.");
      const result = await auditWebsite(body.url);
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" });
      res.end(JSON.stringify(result));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Audit failed.";
      res.writeHead(400, { "content-type": "application/json", "cache-control": "no-store", "x-content-type-options": "nosniff" });
      res.end(JSON.stringify({ error: message }));
    }
    return;
  }
  if (path === "/mcp" && req.method === "POST") {
    try {
      const parsed = await readJson(req);
      const mcp = createMcpServer();
      const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
      await mcp.connect(transport);
      await transport.handleRequest(req, res, parsed);
      res.on("close", () => { void transport.close(); void mcp.close(); });
    } catch {
      if (!res.headersSent) { res.writeHead(400, { "content-type": "application/json" }); res.end(JSON.stringify({ error: "Invalid MCP request" })); }
    }
    return;
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "Not found" }));
});
http.listen(PORT, "0.0.0.0", () => process.stdout.write(`SiteSignal listening on :${PORT}\n`));
