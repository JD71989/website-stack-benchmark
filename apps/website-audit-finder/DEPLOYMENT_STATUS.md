# SiteSignal deployment status

## Verified deployment
- Vercel project: `sitesignal-website-audit`
- Project ID: `prj_Yh23TKJrNm7g4MYjWlwi3z1p9mEY`
- Project root: `apps/website-audit-finder`
- Deployment ID: `dpl_4HaJe4dgU6dWMJWrkbiNttCkvhvh`
- Deployment state: `READY`
- Vercel target label: `production` (this is not approval for public release)
- Git branch: `prototype/website-audit-app`
- Commit: `2c89819f389dc26ddbcaffe9175303a07607e2be`
- Project reports `live: false`.
- SSO protection is enabled for all deployment URLs except custom domains. No custom domain is attached.
- Homepage GET returned HTTP 200 through authenticated Vercel fetch.
- POST `/api/audit` and MCP `/mcp` deployed runtime tests remain outstanding.

## Repository and CI
- Draft PR: https://github.com/JD71989/website-stack-benchmark/pull/1
- CI run #27 passed: https://github.com/JD71989/website-stack-benchmark/actions/runs/51735435073
- CI pass covers the configured install/build, frontend/server TypeScript checks and unit tests. It does not prove deployed POST/MCP operation.

## Release blockers
1. Verify deployed POST `/api/audit` and MCP `/mcp` with real request/response tests.
2. Complete independent security review and establish effective abuse/rate controls.
3. Finalize accurate privacy notice, terms and real contact details.
4. Complete Apps SDK/MCP Apps integration and verify ChatGPT client behaviour.
5. Obtain explicit approval before removing deployment protection, promoting a public deployment, or merging the draft PR.

## Safety boundaries
- Keep SSO protection enabled; do not expose the endpoint publicly yet.
- Keep the PR in draft and do not merge.
- Do not modify the original `main` branch or Guardian V5.
- No paid subscriptions or services have been added.
