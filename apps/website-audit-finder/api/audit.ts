import type { IncomingMessage, ServerResponse } from "node:http";
import { auditWebsite } from "../server/audit.js";

type RequestWithBody = IncomingMessage & { body?: unknown };

export default async function handler(req: RequestWithBody, res: ServerResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Method not allowed." }));
    return;
  }
  try {
    const body = req.body as { url?: unknown } | undefined;
    if (!body || typeof body.url !== "string") throw new Error("A website URL is required.");
    const result = await auditWebsite(body.url);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 200;
    res.end(JSON.stringify(result));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Audit failed.";
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 400;
    res.end(JSON.stringify({ error: message }));
  }
}
