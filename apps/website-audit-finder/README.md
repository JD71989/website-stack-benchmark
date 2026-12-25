# SiteSignal — Website Audit & Fix Finder

An isolated prototype in the `prototype/website-audit-app` branch. It does not change the existing Garden Sanctuary demo or Guardian systems.

## What works in this prototype
- React/Vite interface for submitting a public HTTPS URL.
- TypeScript MCP server exposing `audit_website`.
- Read-only checks for HTTP response, page title, meta description, mobile viewport, H1 structure, canonical link, content type, and selected security response headers.
- Prioritised findings with explicit recommendations.
- IPv4-only DNS resolution validation and pinned-IP HTTPS requests to reduce SSRF exposure; IPv6 destinations are deliberately rejected in this prototype; redirect targets are revalidated.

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

## Current deployment state
- A separate Vercel project exists: `sitesignal-website-audit`.
- Root directory: `apps/website-audit-finder`.
- Deployment built from `prototype/website-audit-app`, commit `2c89819f389dc26ddbcaffe9175303a07607e2be`, is READY.
- Vercel labels the deployment target `production`, but the project reports `live: false` and SSO protection enabled for all deployment URLs except custom domains. Treat it as protected staging, not a public launch.
- Homepage GET returned HTTP 200 through the authenticated Vercel fetch. Deployed POST `/api/audit` and MCP `/mcp` runtime calls have not yet been verified.
- GitHub Actions CI run #27 passed for the current commit. This confirms the configured build, TypeScript checks and tests only; it is not a deployed endpoint test.
- ChatGPT app connection and directory submission have not been performed.

## Current limitations
- This is a first-pass technical signal check, not Lighthouse, a penetration test, vulnerability scanner, accessibility certification, or SEO guarantee.
- No crawling, JavaScript rendering, performance lab metrics, form testing, or authenticated checks.
- The numeric score is a transparent prototype heuristic, not a benchmark or industry rating.
- No lead capture, analytics, user accounts, or external paid APIs.
- No confirmed persistent/shared rate limiter or independent security review is in place.
- No privacy notice, terms, or public contact details have been finalized.

## Security notes
- HTTPS only; local hostnames, literal IPs, non-standard ports, credentials, IPv6 destinations, and DNS results containing non-public IPv4 addresses are rejected.
- DNS resolution is pinned to a validated public IPv4 address for the outbound request to reduce DNS-rebinding risk.
- Redirect targets are revalidated; the prototype does not crawl links or submit forms.
- Request timeouts and a 1.5 MB response cap apply.
- Keep SSO protection enabled until runtime testing, abuse controls, privacy/legal review, and explicit public-release approval are complete.
