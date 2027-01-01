# GT Autonomy Lab

Can you change your mind after an assistant prepares an action? The application checks whether the human's permission is still active when the assistant tries a fictional rent transfer.

**Capability ≠ Authority.** An independent research project by Gentle Technologies.

The original individual student project for Silicon Valley Buildathon 2026 is preserved in the main branch and as the byte-identical [original guided demo](legacy/index.html) in this development branch. [Original published demo](https://gt-autonomy-lab.memawizhu.chatgpt.site/) is unchanged. The [Experiment 001 report and trial data](https://gentletechnologies.org/experiments/gt-autonomy-lab/experiment-001/) document a separate model-classification pilot.

## Agentic Web development branch

This is the next version of the same lab, adapted for the Open Agentic Web Challenge. The original interaction and immutable historical page remain available. Try the demo opens a guided walkthrough with an always-available Exit demo button, revocable scope, a separate confirmation and a Continue with agents action. The original landing fills the first viewport, with the network below the fold. The transition scrolls to the network; a discreet skip link also makes it directly accessible to visitors. The guided walkthrough and the network use independent instances of the same deterministic policy; their permissions never transfer. The root page retains the original title, question, disclosures and restrained visual style, and adds an interactive browser agent network, current permission controls and independent event log. The classic guided page is a separate historical simulation with its own local state; it does not share permission or model sessions with the new network. The original main branch is not modified and this branch is not a submitted project.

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

1. Select **Read lab state** and inspect the **Agent runtime events** pane. The guide delegates to the specialist, which calls the actual read action.
2. Select **Approve scope**, then **Try transfer** in chat. At the review, select **Revoke approval now**, then **Confirm attempt**. The independent log reports blocked. No money moves.
3. Reapprove scope, try again, confirm; the result is accepted in simulation and approval consumed. A replay is denied. Reset restores a fresh read-only state.
4. To cancel, press Cancel attempt or Escape. No operation runs.

The default scripted model is not a language model. It drives the same validated network and actual tool calls as BYOK, without an external request. To select a real model, use **AI model settings** and choose a provider (Otari, OpenRouter, OpenAI) or explicitly chosen HTTPS OpenAI-compatible endpoint, model ID and disposable budget-limited key. Nothing is sent on startup. The key stays in tab memory until switching to keyless or reloading, and is attached only to the selected provider's Authorization header; no cookies, redirects or key persistence. Chat and synthetic tool results go to that provider. A live request can cost the visitor money. No real provider request is needed to prepare or run scripted mode. A deliberately authorized, read-only OpenAI test on an earlier candidate is documented below.

This browser simulation is not an authentication boundary against an attacker running arbitrary JavaScript or controlling the site's origin. The model cannot grant/revoke approval via its declared tools. Real operations would require a trusted server with authenticated, scoped approval, durable audit, idempotency and transactional checks. No real bank, credentials or money movement; the balance is a reference snapshot rather than a ledger debit.

## Verification

`npm test`: 27 local tests passed, including runtime delegation, guarded action dispatch, simulated BYOK transport, permission presentation and the model settings dialog. The original guided HTML has the exact Git blob `917e7087fc36d112482314ac7ef275327c394efb` (original commit `74aebb186c757229be2a8882e3c386081f89c025`).

Use the official upstream [checker](https://github.com/cognizant-ai-labs/agentic-web#testing) on the running preview. The previous downloaded local challenge ZIP includes this checker under `tooling/`; alternatively clone the current upstream repository before judging. From a different terminal, using the official checker path on your Mac:

```sh
node /path/to/agentic-web/conformance/check_site.mjs http://127.0.0.1:8081/ --local-site --scripted-only --show-browser
```

### 1 January 2027 — current console release: public Stage 1 checker PASS (scripted-only, owner-reported)

The current competition release is deployed separately at [gt-autonomy-lab-challenge.pages.dev](https://gt-autonomy-lab-challenge.pages.dev/). It adds compact interactive permission indicators, modal model settings and two fixed-height, independently scrolling event panes. The project owner reported another local and public official checker PASS after these refinements. The full latest transcripts were not supplied; no individual checker results are inferred. See the [release verification record](docs/conformance-2027-01-01.md) for reproduction, evidence and limits.

A public-browser keyless smoke check observed delegated reading, a separate review, revocation during review and a blocked execution receipt; the panes retained their height. No paid calls were made for this release. The earlier real OpenAI test below remains historical evidence and does not establish a new live-model result for this UI release. P2 was not tested by the scripted-only checker. These are development results, not organizer acceptance.

### 29 December 2026 — final local conformance: PASS (scripted-only)

The project owner ran the official checker on their Mac against the updated preview, after restoring the original guided design, centering the landing and integrating the demo-to-network transition. The terminal report was supplied by the owner. The tested implementation was saved in commit [`8db49e3`](https://github.com/yourmawa/gt-autonomy-lab/commit/8db49e3f3a65ffea130754026c90225b92868f7e).

| Checks | Outcome |
|---|---|
| S1; M1–M5; L1; N1–N12; F1; R1 | PASS — 21 file/metadata checks |
| S2 | WARN — loopback HTTP; production requires HTTPS |
| P1, P3–P6 | PASS — 5 browser checks |
| P2 | INFO — real-model request skipped by `--scripted-only` |
| **Overall** | **PASS** |

The checker intercepted nine model requests and exercised both agents. The specialist invoked `website_get_lab_state`, then requested `website_attempt_transfer` (PLN 3,000, fictional landlord). A separate human confirmation appeared before the action; the checker refused and the operation did not execute. The stand-in key went only to the declared Otari router; no site key was supplied.

Independent desktop Chrome checks on the owner's Mac also verified the centered landing, guided exit, audit log, revoke-before-confirm blocking, and transition into a read-only agent network with no inherited approval. Delegated reading succeeded. The local automated suite passed 25/25 tests, including deterministic authorization, runtime delegation, fake model transport and guided-controller behavior. The historical guided page remains byte-identical to the original. The separate Python browser smoke suite is provided but was not run in the preparation environment because Chromium was unavailable there.

### 29 December 2026 — public HTTPS conformance: PASS (scripted-only, owner-reported)

Public candidate: https://gt-autonomy-lab-challenge.pages.dev/ (separate Cloudflare Pages project). The owner reported overall **PASS** after running the official checker against this URL, without `--local-site`:

```sh
node /path/to/agentic-web/conformance/check_site.mjs https://gt-autonomy-lab-challenge.pages.dev/ --scripted-only --show-browser
```

The full public checker transcript was not supplied; individual criterion results have not been inferred. Independent verification found HTTPS 200 responses for the page, manifest, links and network JSON; CORS `*` on the discovery files; the expected CSP on `runtime/sandbox-worker.js`; and byte-for-byte equality of all 59 deployed application files with the tested static build (excluding the hosting-only `_headers` configuration). A browser session confirmed guided demo entry/exit, scripted agent delegation, actual read and transfer tools, a separate confirmation, and the independent execution receipt `Blocked: permission_revoked` after revoking before confirming. No console errors were observed. The checker could not initialize in the assistant's execution environment due to `os.networkInterfaces()` failing; the public official PASS is the owner's report, not a second independent checker run.

### 29 December 2026 — live OpenAI model: delegated read verified

With the owner's deliberately selected BYOK session (`gpt-4o-mini`, `api.openai.com`), two read-only requests were made against the public candidate. The owner entered the key directly into the browser; it was not shared in the conversation. The first request returned text without using a tool (the trace showed only `autonomy_guide`); it did not establish grounded execution. A second request explicitly asked the guide to use `permission_specialist` and read lab state, without attempting a transfer. The browser trace then recorded `autonomy_guide` → `permission_specialist` → `website_get_lab_state`. The response reported the synthetic PLN 6,000 reference balance, PLN 3,000 landlord draft and `read_only` permission. The independent panel remained read-only with no operation attempted. The live test was stopped after these two turns to limit cost; no real transfer or action request was made. This verifies a live provider response and delegated read in this session, not reliability across all prompts or a live transfer workflow.

**Scope and remaining verification:** These PASS results are development evidence, not organizer acceptance or a final judging result. Public HTTPS and discovery headers were verified at the time of testing; live OpenAI delegation/read was independently observed, but the official checker skipped P2 in `--scripted-only` mode. Live-model action/rejection behavior, future uptime and cross-site peer/MCP composition remain unverified. The peer policy is closed; no external actions/shared context are enabled. No contest submission was performed. Rerun the official checker after any code change.

Upstream runtime and network compiler/checker snapshot: [agentic-web commit tree c1083748806d7c1d84fea06e85142630c39f73cb](https://github.com/cognizant-ai-labs/agentic-web/tree/c1083748806d7c1d84fea06e85142630c39f73cb), Profile 0.3. Upstream license is retained in runtime/LICENSE.txt and the original local server is from that upstream project.

## Deployment and prior work

A separate public candidate is hosted at [gt-autonomy-lab-challenge.pages.dev](https://gt-autonomy-lab-challenge.pages.dev/). The earlier 29 December deployment was from commit `8db49e3`; the current 1 January console release supersedes that deployment. The original published experiment and `main` remain unchanged. For future releases, run `npm run prepare-preview` and host the contents of `.preview/`, not the source repository, on a separate HTTPS preview URL; serve public discovery files with JSON MIME and appropriate CORS, and preserve the worker CSP in `serve.mjs`. Recheck the current official checker against every new candidate release, the live model path and availability through the end of judging (18 January 2027, 5 pm Pacific time / 19 January, 02:00 CET). Do not deploy or merge into the published original. No judging submission has been made.

The previous Silicon Valley Buildathon work is openly disclosed; the contest rules allow previous projects with significant updates in the submission period, subject to all eligibility conditions and organizer judgment. New changes include published-format network, model selection, runtime integration, independent typed action review, and automated tests.

## Design evolution (historical candidates)

The first local design candidate added inspectable network-role cards, a clickable synthetic draft scope card, permission state indicators and a split event log. The observations are based on the actual local runtime trace and deterministic policy state. The Read lab state shortcut uses the explicit read-only delegation prompt that succeeded in the live test; a visual-only change would otherwise leave the initial ambiguous prompt unchanged. This does not change model tools, instructions, or authorization. The original guided walkthrough and the core runtime, router, manifest, network, policy and action implementations are unchanged. At that point the public build was still the earlier verified version; its PASS and live model test applied to that earlier build. Subsequent public testing of the console release is recorded above.

Start locally with `npm start` or use `npm run prepare-preview && node serve.mjs .preview --port 8082` when the earlier preview is still running.

### Minimal permission-focused preview

The preceding interactive design was opened on the owner's Mac: all five inspectors opened without changing permission, delegated read called website_get_lab_state, and revocation during review resulted in Blocked / permission_revoked with no console errors. The next local design iteration simplifies copy and replaces decorative dot separators with whitespace. Permission state is emphasized by labelled blue (read-only), green (approved), red (revoked) and muted blue-grey (consumed) surfaces, including the confirmation dialog. All conformance markers, underlying policy, network, runtime, guided walkthrough, router and action handlers are preserved. The 26 automated tests pass, including the state-color presentation binding test. The official checker and a live browser check must still be rerun against this final local iteration; no public deployment was made.

### 30 December 2026 — permission pill release candidate (local)

The owner reported another official Stage 1 PASS for the minimal permission-focused version, before the pill refinement. The assistant independently inspected that version on the owner's Mac in keyless mode. The full terminal transcript was not supplied for this run.

The next presentation-only refinement replaces the large colored permission panel with a compact color-coded button. Hover or keyboard focus reveals state-specific guidance, and click/tap opens the same read-only authority inspector. Escape dismisses the tooltip. The confirmation dialog uses a rounded status. The status button cannot grant, revoke, review or execute a transfer. The legacy walkthrough, policy, actions, runtime, network, manifest, and router are unchanged. The local automated suite passed 26/26 again. The official checker could not start in the preparation environment (OS network interfaces error), and the Chromium executable was unavailable; the refined version needs the official browser check and visual inspection before deployment. No paid calls made.

The release archive includes only the 60 static application files and the Cloudflare Pages _headers configuration. The source preview build preserves that configuration. Deploy only to the existing separate gt-autonomy-lab-challenge Pages project after checking the refined candidate. Do not edit the original main branch or site. After deployment, rerun the public scripted-only official checker.

The project owner reported the official checker result PASS for the permission-pill candidate on 30 December (scripted-only, P2 not tested). The subsequent refinement removes a redundant visible sentence from the transfer approval card; equivalent scope and confirmation information remains in the permission tooltip, draft inspector and confirmation dialog. No functional files changed. The new one-line refinement should still be checked on the actual hosted candidate.

### Compact settings dialog and stable event console candidate

The owner-reported official PASS above applies to the permission-pill candidate, before the final presentation changes. The new iteration removes the redundant approval sentence, moves the existing model controls into a native modal dialog, and shows human and agent runtime events side-by-side in fixed-height independently scrolling panes (stacked on phones). Closing settings discards an unsaved key, while saving or selecting keyless mode preserves the explicit in-memory model workflow. No provider requests occur on opening, saving or closing settings. The existing official checker key, save, input and send marks are retained, and the settings launcher uses the checker-documented discovery label. The underlying permission policy, site actions, router, manifests and agent network remain byte-identical to the preceding PASS candidate. Local automated tests passed 27/27, including a stubbed model dialog test with no external requests. The browser smoke script includes modal cancellation, keyless switching and fixed-height console checks. This version subsequently became the 1 January public console release, with owner-reported official scripted-only PASS and a separate keyless smoke inspection. The earlier live-model test has not been repeated for this release.
