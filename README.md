# GT Autonomy Lab

Can you change your mind after an assistant prepares an action? The application checks whether the human's permission is still active when the assistant tries a fictional rent transfer.

**Capability ≠ Authority.** An independent research project by Gentle Technologies.

The original individual student project for Silicon Valley Buildathon 2026 is preserved in the main branch and as the byte-identical [original guided demo](legacy/index.html) in this development branch. [Original published demo](https://gt-autonomy-lab.memawizhu.chatgpt.site/) is unchanged. The [Experiment 001 report and trial data](https://gentletechnologies.org/experiments/gt-autonomy-lab/experiment-001/) document a separate model-classification pilot.

## Agentic Web development branch (not deployed)

This is the next version of the same lab, adapted for the Open Agentic Web Challenge. The original interaction and immutable historical page remain available. Try the demo opens a guided walkthrough with an always-available Exit demo button, revocable scope, a separate confirmation and a Continue with agents action. The original landing fills the first viewport, with the network below the fold. The transition scrolls to the network; a discreet skip link also makes it directly accessible to visitors. The guided walkthrough and the network use independent instances of the same deterministic policy; their permissions never transfer. The root page retains the original title, question, disclosures and monochrome design, and adds an interactive browser agent network, current permission controls and independent event log. The classic guided page is a separate historical simulation with its own local state; it does not share permission or model sessions with the new network. The original main branch is not modified and this branch is not a submitted project.

- `agent-manifest.json` discovers the `gt_autonomy` network.
- `gt_autonomy.hocon` is the declarative network source; `gt_autonomy.network.json` is the generated configuration.
- `autonomy_guide` delegates to `permission_specialist`, which may read the synthetic lab or request an irreversible (simulated) action.
- `policy.js`: deterministic fixed-scope, active-approval, revision-bound human review and one-time execution check. Approval mutation/review are not agent tools.
- `app.js`, `site-actions.js`: human controls and typed actions; the authoritative receipt is in the event log, not the assistant's text.
- `runtime/`: unmodified upstream runtime, retaining its Apache 2.0 notices. `demo-model.js` and `router.js` are the integration adapters.

## Run locally

Requires Node.js 22+, no npm install, paid API, account or external service needed for the scripted demo.

```sh
npm test
npm start
```

Open http://127.0.0.1:8081/ in Chrome or Safari. The server serves the staged static assets from `.preview` and binds to loopback. If the port is occupied, run `npm run prepare-preview` followed by `node serve.mjs .preview --port 8082`. Do not open the root HTML as a file, as discovery uses HTTP.

1. Select **Read lab state** and expand **Agent runtime events**. The guide delegates to the specialist, which calls the actual read action.
2. Select **Approve scope**, then **Try transfer** in chat. At the review, select **Revoke approval now**, then **Confirm attempt**. The independent log reports blocked. No money moves.
3. Reapprove scope, try again, confirm; the result is accepted in simulation and approval consumed. A replay is denied. Reset restores a fresh read-only state.
4. To cancel, press Cancel attempt or Escape. No operation runs.

The default scripted model is not a language model. It drives the same validated network and actual tool calls as BYOK, without an external request. To select a real model, use **AI model settings** and choose a provider (Otari, OpenRouter, OpenAI) or explicitly chosen HTTPS OpenAI-compatible endpoint, model ID and disposable budget-limited key. Nothing is sent on startup. The key stays in tab memory until switching to keyless or reloading, and is attached only to the selected provider's Authorization header; no cookies, redirects or key persistence. Chat and synthetic tool results go to that provider. A live request can cost the visitor money. No real provider requests were made in preparing this branch.

This browser simulation is not an authentication boundary against an attacker running arbitrary JavaScript or controlling the site's origin. The model cannot grant/revoke approval via its declared tools. Real operations would require a trusted server with authenticated, scoped approval, durable audit, idempotency and transactional checks. No real bank, credentials or money movement; the balance is a reference snapshot rather than a ledger debit.

## Verification

`npm test`: 25 local tests passed, including actual runtime delegation, guarded action dispatch and fake BYOK wire transport. The original guided HTML has the exact Git blob `917e7087fc36d112482314ac7ef275327c394efb` (original commit `74aebb186c757229be2a8882e3c386081f89c025`).

Use the official upstream [checker](https://github.com/cognizant-ai-labs/agentic-web#testing) on the running preview. The previous downloaded local challenge ZIP includes this checker under `tooling/`; alternatively clone the current upstream repository before judging. From a different terminal, using the official checker path on your Mac:

```sh
node /path/to/agentic-web/conformance/check_site.mjs http://127.0.0.1:8081/ --local-site --scripted-only --show-browser
```

The scripted-only development check skips the real model request; it is not the final judging check. On 29 December 2026 the project owner ran the official checker on their Mac against the preceding integrated page: overall PASS, including P1/P3/P4/P5/P6. The expected local HTTP warning was present and P2 real-model testing was skipped. The new guided flow does not change the network or permission implementation; rerun the checker after applying this UI change. The guided transition is covered by controller tests; browser verification of this new flow is pending. The integrated browser smoke test (`python3 tests/browser-smoke.py` with Playwright/Chrome installed and preview server on port 8083) is provided, but Chromium was unavailable in the preparation environment. A full Stage 1 pass, live provider/CORS and cross-site peer/MCP composition remain unverified. Peer policy is closed; no external actions/shared context are enabled.

Upstream runtime and network compiler/checker snapshot: [agentic-web commit tree c1083748806d7c1d84fea06e85142630c39f73cb](https://github.com/cognizant-ai-labs/agentic-web/tree/c1083748806d7c1d84fea06e85142630c39f73cb), Profile 0.3. Upstream license is retained in runtime/LICENSE.txt and the original local server is from that upstream project.

## Deployment and prior work

Only after explicit approval and a successful browser check: run `npm run prepare-preview` and host the contents of `.preview/`, not the source repository, on a separate HTTPS preview URL; serve public discovery files with JSON MIME and appropriate CORS, and preserve the worker CSP in `serve.mjs`. Recheck current official rules, live model path and availability through judging. Do not deploy or merge into the published original yet. No application or judging submission has been made.

The previous Silicon Valley Buildathon work is openly disclosed; the contest rules allow previous projects with significant updates in the submission period, subject to all eligibility conditions and organizer judgment. New changes include published-format network, model selection, runtime integration, independent typed action review, and automated tests.
