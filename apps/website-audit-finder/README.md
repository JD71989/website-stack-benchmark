# SiteSignal — Website Audit & Fix Finder

An isolated prototype in the `prototype/website-audit-app` branch. It does not change Guardian V5 or the repository's `main` branch.

## Current verified state
- The user has confirmed that website audits now complete successfully in the browser, including `https://onboard.windsor.ai/app/`.
- Latest protected Vercel preview: https://sitesignal-website-audit-gienuf2ae-jamiedessar-8205s-projects.vercel.app
- Deployment: `dpl_EEA6vZ2JZg3nH21TX2pRcncX97SM`, state READY, target preview.
- Deployed commit: `1525cc862a698fb5788fdb7fbd2794d8844b0e4a` — `fix(sitesignal): handle Node DNS lookup all mode`.
- GitHub Actions run #38 passed: https://github.com/JD71989/website-stack-benchmark/actions/runs/52006323397. Dependency installation, frontend build, server TypeScript check and automated tests all passed.
- Vercel runtime error query for the last 24 hours returned no runtime errors. The recent runtime log query returned no records; this is not proof that no requests occurred.
- SSO protection remains enabled. This is a protected preview, not a public release.

## What the prototype checks
- Public HTTPS page response and status.
- HTML title, meta description, viewport, H1 structure, canonical link and content type.
- Selected security response headers.
- Prioritised findings and practical recommendations.

## Security controls and limitations
- HTTPS only; local hostnames, literal IPs, credentials, non-standard ports and IPv6 destinations are rejected.
- DNS results are validated as public IPv4 and the outbound request is pinned to a validated address.
- Redirect targets are revalidated; one redirect is followed.
- Requests have an 8-second timeout and a 1.5 MB response cap.
- Read-only GET requests only; no crawling, login, form submission or state changes.
- This is a first-pass technical signal check, not Lighthouse, a penetration test, vulnerability scanner, accessibility certification or SEO guarantee. The numeric score is a prototype heuristic, not an industry benchmark.
- No lead capture, analytics, accounts or paid external APIs are enabled.

## Local development
```sh
npm install
npm run server
```
The Node server listens on port 8787 and exposes `/api/audit`, `/mcp` and `/health`. In a second terminal run `npm run dev`; Vite proxies API and MCP requests to the Node server.

## Remaining release gates
- Complete deployed MCP initialize and `tools/list` request/response verification.
- Complete an independent security review and verify durable abuse/rate controls.
- Finalize a truthful privacy notice, terms and real contact details before public exposure.
- Complete ChatGPT Apps SDK/MCP Apps integration and client testing.
- Obtain separate explicit approval before removing SSO, attaching a public custom domain, promoting production or merging the draft PR.

No production release is authorized by this status note.
