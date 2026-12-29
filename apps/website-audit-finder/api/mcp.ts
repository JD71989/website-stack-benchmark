import type { IncomingMessage, ServerResponse } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { auditWebsite } from "../server/audit.js";
import { checkRequestLimit } from "../server/request-limit.js";

type RequestWithBody = IncomingMessage & { body?: unknown };

export default async function handler(req: RequestWithBody, res: ServerResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.statusCode = 405;
    res.end("Method not allowed");
    return;
  }
  const limit = checkRequestLimit(req);
  res.setHeader("X-RateLimit-Limit", "10");
  res.setHeader("X-RateLimit-Remaining", String(limit.remaining));
  if (!limit.allowed) {
    res.setHeader("Retry-After", String(limit.retryAfterSeconds));
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 429;
    res.end(JSON.stringify({ error: "Too many requests. Please try again shortly." }));
    return;
  }
  const server = new McpServer({ name: "sitesignal-website-audit", version: "0.1.0" }, {
    instructions: "Audit only public HTTPS websites. This is a limited first-pass technical check, not a penetration test or certification. Never attempt login, form submission, state changes, or access to private network addresses."
  });
  server.tool(
    "audit_website",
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
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  // Register cleanup before handling the request: the response may close as
  // soon as handleRequest completes, so attaching this listener in finally
  // can miss the close event and leave transport/server resources open.
  res.once("close", () => { void transport.close(); void server.close(); });
  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch {
    if (!res.headersSent) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: "Invalid MCP request." }));
    }
  }
}
