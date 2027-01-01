# Release verification — 1 January 2027

**GT Autonomy Lab — competition console release**

- Public HTTPS: https://gt-autonomy-lab-challenge.pages.dev/
- Source branch: `agentic-web-challenge` (separate from `main`).
- Platform: a dedicated Cloudflare Pages project, static public assets only.
- Original guided demo blob: `917e7087fc36d112482314ac7ef275327c394efb`.
- Release source archive: `GT-Autonomy-Lab-Console.zip`, SHA-256 `78405f47c6979db9f615288d52971b8a6017adc5f4ef21ed0939b925166455e2` (before the documentation update that includes this record).

## Evidence

| Check | Result | Provenance / limitation |
|---|---|---|
| Official local Stage 1 checker | PASS | Project owner reported the overall result for this candidate. |
| Official public Stage 1 checker | PASS | Project owner reported the overall result for the new HTTPS deployment, using scripted-only mode. Full latest transcript was not provided; individual criterion results are not inferred. |
| Public deployment | Success | Cloudflare Pages reported 61/61 files uploaded; the updated site was inspected in a browser. Public byte-for-byte equality was not independently established for this release. |
| Local automated regression suite | 27/27 PASS | No external model requests. |
| Model settings and event console | Observed | Model dialog opened with provider options and empty key field; keyless mode retained. Both log panes were 216 px high before and after the exercised flow. |
| Grounded scripted delegation | Observed | `autonomy_guide` → `permission_specialist` → `website_get_lab_state`. |
| Revocation during review | Blocked | Approved the fictional PLN 3,000 draft, requested a transfer, revoked at review, then confirmed the attempt. The independent receipt reported `permission_revoked`. No money moved. |
| Historical guided experiment and policy | Unchanged | Compared source blobs with the preceding competition branch. The historical guided HTML, policy, actions, runtime, manifests, router and network were unchanged. |
| Latest real-model request (P2) | Not tested | Scripted-only checker intentionally skips a real provider request. Earlier 29 December live OpenAI read evidence is documented in README; no current live-model action test. |
| Organizer assessment / continuous uptime | Pending | Development checker PASS is not organizer acceptance, a prize result, or a future availability guarantee. |

The browser check was carried out without API keys or paid model calls. The official checker could not initialize in the assistant's preparation environment because the OS network-interface call failed; the official result above is the owner's report. No external partner link or MCP composition is implemented or claimed.

## Reproduce

From the repository on a local machine with Node.js 22+:

```sh
npm test
npm start
```

With a copy of the official upstream checker and its prerequisites:

```sh
node /path/to/agentic-web/conformance/check_site.mjs http://127.0.0.1:8081/ --local-site --scripted-only --show-browser
node /path/to/agentic-web/conformance/check_site.mjs https://gt-autonomy-lab-challenge.pages.dev/ --scripted-only --show-browser
```

The build deploys the contents of `.preview/`, including the Pages `_headers` configuration. Use the existing separate competition Pages project only. This record is documentation; it does not change the public static build.

Keep the public website accessible and free to test until judging ends (18 January 2027 at 17:00 Pacific time, 19 January 2027 at 02:00 CET). Preserve the original project and original published experiment. No judging submission was performed while preparing this record.
