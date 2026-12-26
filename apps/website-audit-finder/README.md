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

## Verified protected preview
- Separate Vercel project: `sitesignal-website-audit` (project ID `prj_Yh23TKJrNm7g4MYjWlwi3z1p9mEY`).
- Root directory: `apps/website-audit-finder`.
- Preview deployment checked: `dpl_2Q8F5Hu6jbp3iee347pcb9vTMytZ` — READY — https://sitesignal-website-audit-704n4g1vj-jamiedessar-8205s-projects.vercel.app
- That preview contains the app code from commit `4dd3f464aae70ca288fa99734fe250ecba5e6734`; later commits in this record update documentation only.
- Homepage GET returned HTTP 200. GET requests to `/api/audit` and `/mcp` returned HTTP 405 with `Allow: POST`. These checks confirm the homepage and method guards only; deployed POST/MCP request/response behaviour remains unverified.
- Project reports `live: false`; deployment target is preview (`target: null`). SSO protection remains enabled for deployment URLs except custom domains. No custom domain is attached. This is protected staging, not a public launch.
- GitHub Actions CI run #33 passed for documentation commit `db967a23db9b03f054ed8772b4551dc0b3a7a96c`: https://github.com/JD71989/website-stack-benchmark/actions/runs/51921992936. Install, frontend build, server TypeScript check, and automated tests all passed.
- Vercel reports no custom project firewall configuration; the default firewall applies.
- Vercel Security Review findings API returned HTTP 403. The local Vercel CLI fallback was attempted on NITRO5 using CLI 65.15.0, but that CLI is not logged in. No login or token was created or requested.
- Runtime logs returned no records in the checked 60-minute window.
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
- Keep SSO protection enabled until POST/MCP runtime testing, abuse controls, privacy/legal review, and explicit public-release approval are complete.
