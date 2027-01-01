# Open Agentic Web — local verification evidence

**29 December 2026 · GT Autonomy Lab · development candidate**

## Official checker: PASS (scripted-only)

The project owner ran the official checker on their Mac against the updated preview (`http://127.0.0.1:8081/`), after the original guided design, demo-to-network transition and centered landing were integrated. The owner supplied the terminal report. This is a summarized record of that report, not a certificate issued by the organizer.

Command (from the downloaded, pinned checker snapshot):

```sh
node ~/Downloads/GT-Autonomy-Lab-Challenge/tooling/conformance/check_site.mjs http://127.0.0.1:8081/ --local-site --scripted-only --show-browser
```

| Checks | Outcome |
|---|---|
| S1; M1–M5; L1; N1–N12; F1; R1 | PASS (21 file/metadata checks) |
| S2 | WARN: loopback HTTP was used; production requires HTTPS |
| P1, P3–P6 | PASS (5 browser checks) |
| P2 | INFO: real model request skipped by `--scripted-only` |
| Overall | PASS |

The checker intercepted nine model requests; its scripted responses exercised both `autonomy_guide` and `permission_specialist`. The specialist invoked `website_get_lab_state`, then requested `website_attempt_transfer` (PLN 3,000, fictional landlord). The application presented the irreversible-action confirmation; the checker refused and the guarded operation did not execute. The stand-in provider key went only to the declared Otari router; no site key was supplied. No real bank or monetary action was connected.

## Independent browser and unit checks

- Desktop Chrome on the owner's Mac: first viewport displays the centered landing and the agent network starts below the fold; guided exit, audit log, revoke-before-confirm, blocked result and transition to the agent network were observed. The network began read-only, with no inherited approval; delegated read succeeded. No JavaScript error appeared in the inspected console.
- Local automated policy, actual runtime graph, fake model transport and guided-controller suite: **25 passed, zero failed**.
- Original archived guided page preserved at `legacy/index.html`, Git blob `917e7087fc36d112482314ac7ef275327c394efb`.

## Limits and next checks

This local PASS is development evidence, not a contest acceptance or official judging outcome. No real provider model request, public HTTPS deployment, production CORS or public-site availability check, or cross-site peer/MCP composition has been verified. No paid inference call, deployment or submission was performed. The network intentionally authorizes no external peer actions/private context sharing. Before submission, verify the current official checker against the exact public URL; test a real provider only with a deliberately selected, budget-limited authorization; and keep the original published experiment unmodified.
