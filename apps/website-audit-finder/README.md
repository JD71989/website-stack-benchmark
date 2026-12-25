# SiteSignal — Website Audit & Fix Finder

An isolated prototype in the `prototype/website-audit-app` branch. It does not change the existing Garden Sanctuary demo or Guardian systems.

## What works in this prototype
- React/Vite interface for submitting a public HTTPS URL.
- TypeScript MCP server exposing `audit_website`.
- Read-only checks for HTTP response, page title, meta description, mobile viewport, H1 structure, canonical link, content type, and selected security response headers.
- Prioritised findings with explicit recommendations.
- IPv4-only DNS resolution validation and pinned-IP HTTPS requests to reduce SSRF exposure; IPv6 destinations are deliberately rejected in this prototype; redirects are manually followed and revalidated.

## Run locally
```sh
npm install
npm run server
```
The MCP endpoint is `http://localhost:8787/mcp`; health endpoint is `http://localhost:8787/health`.

In another terminal:
```sh
npm run dev
```
The UI calls the local `/api/audit` route, which is served by the same Node process; Vite proxies `/api` to port 8787 during development. The MCP tool is exposed separately at `/mcp`.

## Current limitations
- This is a first-pass technical signal check, not Lighthouse, a penetration test, vulnerability scanner, accessibility certification, or SEO guarantee.
- No crawling, JavaScript rendering, performance lab metrics, form testing, or authenticated checks.
- The numeric score is a transparent prototype heuristic, not a benchmark or industry rating.
- No lead capture, analytics, user accounts, or external paid APIs.
- Vercel serverless handlers are included under `api/` with `/mcp` rewritten to `/api/mcp`; a separate Vercel project and public deployment have not yet been created.
- ChatGPT app connection and directory submission have not been performed.

## Security notes
- HTTPS only; local hostnames, literal IPs, non-standard ports, credentials, IPv6 destinations, and DNS results containing non-public IPv4 addresses are rejected.
- The Vercel project must use `apps/website-audit-finder` as its root directory. Keep it separate from the existing website-stack-benchmark deployment.
- Each redirect target is checked independently.
- Request timeouts and a 1.5 MB response cap apply.
- Before production, add rate limiting, abuse monitoring, stronger network egress controls, automated security tests, privacy policy, terms, and deployment-specific hardening.
