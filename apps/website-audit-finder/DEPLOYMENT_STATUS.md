# SiteSignal deployment status

## Latest protected preview
- Vercel project: `sitesignal-website-audit`
- Project ID: `prj_Yh23TKJrNm7g4MYjWlwi3z1p9mEY`
- Root directory: `apps/website-audit-finder`
- Latest deployment: `dpl_EEA6vZ2JZg3nH21TX2pRcncX97SM`
- State: READY; target: preview.
- URL: https://sitesignal-website-audit-gienuf2ae-jamiedessar-8205s-projects.vercel.app
- Branch: `prototype/website-audit-app`
- Commit: `1525cc862a698fb5788fdb7fbd2794d8844b0e4a` (`fix(sitesignal): handle Node DNS lookup all mode`).
- User confirmed the browser audit flow now works successfully, including the previously failing Windsor URL.
- SSO protection remains enabled. This is protected staging, not a public launch.

## CI and runtime evidence
- GitHub Actions run #38: https://github.com/JD71989/website-stack-benchmark/actions/runs/52006323397 — SUCCESS.
- Steps passed: dependency install, frontend build, server TypeScript check and automated tests.
- Vercel runtime error query for the previous 24 hours returned no runtime errors.
- Runtime log query for the latest two hours returned no log records. This is not proof of zero traffic.
- Earlier GET checks confirmed the homepage and method guards only; they did not validate MCP protocol behaviour.

## Still outstanding before public release
1. Authenticate to the protected preview and verify MCP `initialize`, `notifications/initialized` and `tools/list` request/response behaviour.
2. Complete an independent security review.
3. Establish and verify persistent/shared abuse and rate controls before public exposure.
4. Finalize accurate privacy notice, terms and real contact details.
5. Complete ChatGPT Apps SDK/MCP Apps integration and test in the ChatGPT client.
6. Obtain separate explicit approval before removing SSO, attaching a public domain, promoting production or merging the draft PR.

## Safety boundaries
- Keep SSO protection enabled.
- Keep PR #1 in draft; do not merge.
- Do not modify repository `main` or Guardian V5.
- Do not add paid services or subscriptions without explicit approval.
