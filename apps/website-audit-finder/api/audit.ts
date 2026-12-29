import type { IncomingMessage, ServerResponse } from "node:http";
import { auditWebsite } from "../server/audit.js";
import { checkRequestLimit } from "../server/request-limit.js";

type RequestWithBody = IncomingMessage & { body?: unknown };

export default async function handler(req: RequestWithBody, res: ServerResponse) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Method not allowed." }));
    return;
  }
  const limit = checkRequestLimit(req);
  res.setHeader("X-RateLimit-Limit", "10");
  res.setHeader("X-RateLimit-Remaining", String(limit.remaining));
  if (!limit.allowed) {
    res.setHeader("Retry-After", String(limit.retryAfterSeconds));
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.statusCode = 429;
    res.end(JSON.stringify({ error: "Too many audit requests. Please try again shortly." }));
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
