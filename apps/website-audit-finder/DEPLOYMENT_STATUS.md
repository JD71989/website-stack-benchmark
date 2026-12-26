# SiteSignal deployment status

## Verified protected preview
- Vercel project: `sitesignal-website-audit`
- Project ID: `prj_Yh23TKJrNm7g4MYjWlwi3z1p9mEY`
- Project root: `apps/website-audit-finder`
- Preview deployment checked: `dpl_2Q8F5Hu6jbp3iee347pcb9vTMytZ`
- Deployment state: `READY`
- Deployment URL: https://sitesignal-website-audit-704n4g1vj-jamiedessar-8205s-projects.vercel.app
- Deployment target: preview (`target: null`)
- Deployment branch: `prototype/website-audit-app`
- Deployment commit: `db967a23db9b03f054ed8772b4551dc0b3a7a96c` (documentation-only changes; app code remains at `4dd3f464aae70ca288fa99734fe250ecba5e6734`)
- Project reports `live: false`.
- SSO protection is enabled for deployment URLs except custom domains. No custom domain is attached.
- Homepage GET returned HTTP 200.
- GET `/api/audit` and GET `/mcp` returned HTTP 405 with `Allow: POST`. This verifies method guards only; POST and MCP request/response behaviour remain unverified.
- Vercel reports no custom project firewall configuration; the default firewall applies.
- Security Review findings API returned HTTP 403. CLI fallback was attempted on NITRO5 using Vercel CLI 65.15.0, but the CLI is not logged in. No login or token was created.
- Runtime logs returned no records in the checked 60-minute window.

## Repository and CI
- Draft PR: https://github.com/JD71989/website-stack-benchmark/pull/1
- CI run #33 passed: https://github.com/JD71989/website-stack-benchmark/actions/runs/51921992936
- All seven validation steps passed: dependency install, frontend build, server TypeScript check, automated tests, and workflow setup/teardown.
- CI does not prove deployed POST/MCP operation.

## Release blockers
1. Verify deployed POST `/api/audit` and MCP `/mcp` with real request/response tests.
2. Obtain Vercel Security Review findings access or complete an independent security review.
3. Establish and verify effective abuse/rate controls before public exposure.
4. Finalize accurate privacy notice, terms and real contact details.
5. Complete Apps SDK/MCP Apps integration and verify ChatGPT client behaviour.
6. Obtain explicit approval before removing deployment protection, promoting a public deployment, or merging the draft PR.

## Safety boundaries
- Keep SSO protection enabled; do not expose the endpoint publicly yet.
- Keep the PR in draft and do not merge.
- Do not modify the original `main` branch or Guardian V5.
- No paid subscriptions or services have been added.
