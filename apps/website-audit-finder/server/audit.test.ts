import test from "node:test";
import assert from "node:assert/strict";
import { auditWebsite } from "./audit.js";

test("rejects plain HTTP URLs", async () => {
  await assert.rejects(() => auditWebsite("http://example.com"), /HTTPS/);
});
test("rejects literal loopback IP addresses", async () => {
  await assert.rejects(() => auditWebsite("https://127.0.0.1"), /public domain/);
});
test("rejects localhost hostnames", async () => {
  await assert.rejects(() => auditWebsite("https://localhost"), /public domain/);
});
test("rejects URL credentials", async () => {
  await assert.rejects(() => auditWebsite("https://user:pass@example.com"), /Credentials/);
});
test("rejects non-standard ports", async () => {
  await assert.rejects(() => auditWebsite("https://example.com:8443"), /non-standard ports/);
});
