# EVAL-0193: Session Constellation

## Metadata

- ID: `eval-0193`
- Status: `complete`
- Evaluator Type: `contract`, `functional`, `design`, `ux-heuristic`
- Result: `PASS`
- Run: [RUN-277](../run/run-20261227-277-session-constellation.md)
- Attempt: 1
- Feature: [FEAT-0197](../feature/feat-0197-session-constellation.md)
- Spec: [SPEC-0197](../spec/spec-0197-session-constellation.md)
- Execution Profile: fullstack-product
- Surface Lane: `core`, `api`, `web`, `docs`
- Evidence Coverage: `complete`
- Created: `2026-12-27`

## Scope and evidence

The primary evaluated the requested web journey using a development `lb`
server, isolated roots and synthetic histories. The automated suites and
manual inspection of rendered states address different questions.

| Feature criteria | Observed evidence |
| --- | --- |
| 1, 5. List, entry and return | The initial List issued no constellation request. At page 3 of source 1 the same document and history entry survived opening, searching and zooming. Detail carried the scope and page. Back restored the selected Session, query and 125% zoom. A separate breadcrumb round trip preserved 165px of underlying list scroll. Closing returned focus to the launcher. Projects and Sessions retained scope. |
| 2. Eligibility | Native projection tests cover primary work only, source and workspace filtering, no path, missing dates, pins, duplicate names in separate folders, and no intermediate child or maintenance link. The projection includes a Session beyond the first list page. Actual Claude ingestion covers the fallback title. |
| 3. Continuation | A dated synthetic split and join spans months. Earlier and Later expose both directions with reasons. The starting Session in the longer fixture leads to a release endpoint. Selecting one route does not trace sideways at the join. Overlap, vague shared references, neighboring timestamps and branch-only controls do not produce directed continuations. The same focused branch changes the verdict on a shared distinctive word. |
| 4. Bounds and recovery | The native 800-Session fixture suppresses common evidence while retaining a distant specific match. Node checks exercise stable placement and trace membership. A 270-stop synthetic browser response reaches both extremes and the final tip. The inspector restores later batches. A held first response showed loading. Aborting, failing and retrying the graph, preference and activity reads or writes exercised their separate recovery paths. Empty, all-hidden, disconnected, undated, no match, denied storage and unavailable canvas states retained the relevant exits or text path. |
| 1, 4, 5. Rendering and input | Chrome samples covered 1440px down to 320px, shallow landscape, high pixel density, both app themes and reduced motion. The Space field, legend and dated strip remained distinct from the inspector. A rendered cyan point exposed a preview and selected the corresponding Session. Tested keyboard search, pan, zoom, reset, two-finger zoom, Fit, path focus, Escape order and project checkboxes. Long titles and the open project menu stayed within 320px. |
| 5. Saved choices | Legacy Chart entry, database absence, authoritative empty selection, conditional migration, failed save and retry, hiding the selected project and restoring every project were checked. Setup retained priority even on a legacy deep link. |

## Contract and regression checks

- Core inventory → local evidence → `GET /api/sessions/constellation` → web
  inspector and ordinary Session links. HTTP tests check the allowlist,
  scoped read, invalid inputs, response caching and legacy detail links.
  Authenticated browser fixtures cover edition admission. Project writes and
  observed-activity reads retain their existing routes. No organization input, external write or schema addition.
- The native search worker publishes verified import identity. A synthetic
  encoder test exercised current, changed, cleared and disabled
  evidence without an extra encoding call. Source review covered profile
  compatibility. Reference checks reject stale and unsuccessful evidence.
  The ordinary search path shares vector validation.
- The locked Rust workspace passed 455 tests, with seven ignored by default.
  The ignored native desktop host readiness and lifetime check also passed
  separately. Core and API Clippy passed. Workspace formatting still reports
  35 existing differences in 14 files. Thirteen were unchanged and the
  original HTTP test file produced identical formatting diagnostics before
  and after its appended tests.
- Node passed all six constellation tests, 84 terminal tests, seven map
  regression tests and the terminal asset check. The navigation and trial
  delivery scripts passed 87 and 94 checks. Five additional isolated browser
  scenarios passed 59 assertions. These sample specific phases and injected
  failures. They do not establish continuous frame timing or physical touch
  performance. English and Korean in-app help rendered successfully.
- The data-model check matched all 52 ordinary tables and 51 explicit indexes.
  [Sessions](../../policies/project/sessions.md#constellation-behavior),
  the [surface guide](../../policies/design/surfaces/sessions-chart.md),
  navigation, search, storage and both in-app languages describe the change.

## Packaged data follow-up

The first Python pass identified a stale schema presentation digest after
the two owner documents changed. The system Python lacked `file_digest` and
the sandbox prevented loopback tests. Using the available Python 3.14.6 and
permitted loopback isolated the remaining failure to that stale digest.

The primary rebuilt the package manifest and compared the complete JSON.
Only two owner digests and the purpose and consumer of
`session_chart_preferences` changed. The derived audit ledger also refreshed
its source references. All 759 object decisions were unchanged. All 12
Mermaid definitions parsed and all 51 Python tests passed. The Python test
tools emitted resource cleanup warnings. No test was suppressed.

After refreshing embedded data, the 23 HTTP and three native schema tests
passed again. The rebuilt launcher displayed the new preference consumer.
A fresh tab first showed 43 of 103 synthetic Sessions because the all-source
scope remembered three hidden folders. The response and stored setting
agreed. Restoring all projects showed 103, then following a path, reading a
Session and returning to the list completed six additional browser checks.
The plan catalog and repository privacy checks passed.

## Code review evidence

Replacing a view across multiple consumers and reusing indexed information
warranted independent omission discovery. The primary owns adjudication.
The authorized presentation change retires the Chart and its display menu.
The established visibility store and list interactions remain in scope.

| Frozen input, 2026-12-27 KST | SHA-256 of complete sorted Git tree manifest |
| --- | --- |
| Baseline `9ecc8b86f40ae19d0547aba3a69cf8e301f93483` | `132a5ca92946137ae273faddad299f19b88f63ade33e8d130bdd4df67a46e157` |
| Discovery, 01:02, 40 changed paths | `704898df447be9e5a6f4bf09b88581eb65d769fec0dbe1f11e1a43b4323e0274` |
| Informed repair, 01:23, 64 changed paths including owner guidance | `6644249b39ab63e037f31b731933a4e366d43de2ebf2e321c61d10080507519c` |
| Final confirmation, 01:29, four paths changed since repair | `0d9a290caeeb294da7c8dc430888e33de5b67bba7a85ae86b1634045b1db0a87` |
| Embedded resource follow-up, primary comparison only | `ca28a86d705da627adc6a485ea5453c2e512ecb42a553d092809885685caa8ca` |

Each snapshot contains surrounding sources, callers and tests. Current plan
edits were excluded to avoid passing author rationale. The first reviewer
received the owner constraints, baseline rules, code, lockfiles, synthetic
fixture and existing targeted results. Subsequent packets included changed
paths and relevant before/after logs. The supplied environment was Darwin
arm64, Rust 1.90.0, Node 24.15.0 and Python 3.9.6 with unchanged dependency
locks. The baseline and discovery packet share guidance fingerprint
`242508705beee4925611cfac37486627f9cc51194f3f887cc24e680a990ce24d`.
The repair, confirmation and follow-up snapshots share
`9d2465ff72026a8c06988ce91444fc2446dd1a6d49884a17f13570c797cdcad8`.
These hash newline-terminated `path SHA256` lines for AGENTS.md, execution
loop governance, delegation, change scope, Sessions, design constitution,
navigation, Cargo.lock and package-lock.json in that order. Only the three
product and design guides changed within that set. Original owner constraints
and the same review rules applied throughout. The embedded resource was the
only difference from the last reviewed product snapshot.

The named `review_challenger` started with no inherited conversation.
Initial discovery used static inspection of the frozen source and supplied
logs. The same actor then checked changed inputs twice with prior findings
visible. It shared the primary's machine, source lineage, tool environment
and validation data. Instructions restricted it to reading and reporting.
No independent test execution, separate OS sandbox or independent validation
dataset is claimed. Internal runtime scheduling and hidden quotas were
unobserved.

The initial return raised the first five defects in
[FIX-0145](../fix/fix-0145-session-constellation.md). The primary tested
them independently. The second review confirmed the exact repairs and
raised the deep-reopen and reversed-clause cases. The primary reproduced
both, renewed the witnesses and checked the full baseline delta. The final
review was confined to the evidence parser, inspector, dialog controller,
navigation test and their new witnesses. All seven claims were supported
with high confidence and fixed. No dispute or unresolved finding remained.

The runtime supplied seven simultaneous slots including the primary and a
deadline of 2026-12-27 15:14:44 UTC. The review plan reserved time for
reproduction, integration and closeout. Three earlier evidence assignments
and one reviewer with three completed review turns fit the unchanged
limits. Each follow-up had new repairs and a bounded question. No interrupted
or stale review, pending assignment, limit stop or extension occurred.
Closeout retained over 22 hours of headroom. Further review requires new
evidence, a changed input or a concrete objection.

## Evidence limits and route

`pass` for the approved checks. The following limits are non-blocking for
this web increment. Native WebKit rendering and real-model quality were
outside the feature criteria. Real-world relevance still requires owner use.
The graph can miss a continuation or join similar discussions in error.
No inferred link establishes Git ancestry. The active personal server was
left running, so adoption requires a launcher restart.
