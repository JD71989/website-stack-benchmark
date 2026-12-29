import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import handler from "../api/mcp.js";

async function withMcpServer(run: (baseUrl: string) => Promise<void>) {
  const server = createServer(async (req: IncomingMessage, res: ServerResponse) => {
    try {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(Buffer.from(chunk));
      const raw = Buffer.concat(chunks).toString("utf8");
      (req as IncomingMessage & { body?: unknown }).body = raw ? JSON.parse(raw) : undefined;
      await handler(req as IncomingMessage & { body?: unknown }, res);
    } catch {
      if (!res.headersSent) {
        res.statusCode = 400;
        res.end("Invalid test request");
      }
    }
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address === "object");
  const baseUrl = `http://127.0.0.1:${address.port}/mcp`;
  try {
    await run(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

async function readRpcResult<T>(response: Response): Promise<T> {
  const raw = await response.text();
  // Streamable HTTP may negotiate Server-Sent Events even for a single reply.
  const data = raw.split("\n").find(line => line.startsWith("data: "));
  assert.ok(data, `Expected an SSE data frame, received: ${raw.slice(0, 200)}`);
  return JSON.parse(data.slice(6)) as T;
}

const headers = {
  "content-type": "application/json",
  accept: "application/json, text/event-stream",
};

test("MCP endpoint completes initialize, initialized notification, and tools/list", async () => {
  await withMcpServer(async url => {
    const initialize = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-03-26",
          capabilities: {},
          clientInfo: { name: "sitesignal-protocol-test", version: "1.0.0" },
        },
      }),
    });
    assert.equal(initialize.status, 200);
    assert.equal(initialize.headers.get("cache-control"), "no-cache, no-transform");
    assert.equal(initialize.headers.get("x-content-type-options"), "nosniff");
    assert.equal(initialize.headers.get("referrer-policy"), "no-referrer");
    const initialized = await readRpcResult<{
      result?: { protocolVersion?: string; serverInfo?: { name?: string } };
    }>(initialize);
    assert.equal(initialized.result?.protocolVersion, "2025-03-26");
    assert.equal(initialized.result?.serverInfo?.name, "sitesignal-website-audit");

    const notification = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "notifications/initialized",
      }),
    });
    assert.equal(notification.status, 202);

    const tools = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
        params: {},
      }),
    });
    assert.equal(tools.status, 200);
    const listed = await readRpcResult<{
      result?: { tools?: Array<{ name: string; inputSchema?: unknown }> };
    }>(tools);
    assert.equal(listed.result?.tools?.length, 1);
    assert.equal(listed.result?.tools?.[0]?.name, "audit_website");
    assert.ok(listed.result?.tools?.[0]?.inputSchema);
  });
});


test("MCP endpoint rejects non-POST requests with explicit response headers", async () => {
  await withMcpServer(async url => {
    const response = await fetch(url, { method: "GET" });
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("allow"), "POST");
    assert.equal(response.headers.get("content-type"), "text/plain; charset=utf-8");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(await response.text(), "Method not allowed");
  });
});
