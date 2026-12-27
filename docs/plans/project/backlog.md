# Project Backlog

This document tracks unresolved implementation work and decisions only. Completed history remains in its owning PRD, Feature, Spec, Run, Fix, or Evaluation artifact and in the [Artifact Catalog](../artifact-catalog.md). It intentionally excludes private source names, local absolute paths, ticket identifiers, copied conversations, and real session content.

Priority meaning:

- `P0`: required to protect private data or establish a safe source boundary
- `P1`: required for the intended Workstream workflow and reliable operation
- `P2`: important follow-up after the core workflow stabilizes

## Current Focus

- Suspended delivery: Context Search and Google Drive are excluded from default
  app/web assembly under [Feature Availability](feature-availability.md). Their
  return decision precedes further implementation or release evidence work.

- [ ] **Independent AI search indexing control (P2, deferred by owner 2026-10-24):**
  separate automatic index refresh from AI search availability; preserve complete
  index generations and reject deleted/changed evidence while paused. Define
  resume/manual refresh, queued changes and failure recovery before implementation.
  Source schedules proceed in [Run 190](../run/run-20261024-190-sync-settings-and-context-schedule.md);
  existing activated search refresh remains unchanged. Do not expose a nonfunctional
  settings control or download a model as part of this TODO.

The standalone foundation [PRD-0021](../prd/prd-0021-macos-standalone-test-app-and-local-settings.md)
has separately approved [Drive](../prd/prd-0025-google-drive-connection-and-incremental-sync.md)
and [Context Search](../prd/prd-0026-context-search-grounded-local-answers.md)
increments whose delivery is currently suspended. Their parked evidence and
resumption boundary are recorded in [Feature Availability](feature-availability.md).
Earlier Run226 and [the integration report](../evaluation/eval-0139-functional-standalone-test-app.md)
retain their bounded source/browser/bundled results, native and recipient gaps,
and then-observed learning inventory failures. The code/command learning
development below continues separately and is excluded from the app edition.

The prior implementation focus was the owner's approved code/command learning revision:
[PRD-0023](../prd/prd-0023-code-and-command-learning.md) and the
[screen/design plan](../design/code-and-command-learning-design-plan.md).

The evidence/selection contract is documented under FEAT-0126. The manually
reviewed reader, one-scene daily policy and concept depth are implemented under
[FEAT-0127 / RUN-165](../run/run-20261017-165-code-command-reader.md), with two
private scenes and six questions. Initial rendered screens provide partial evidence.

The approved [learning pilot](../prd/prd-0022-work-grounded-learning-dashboard.md)
is the reusable predecessor under [FEAT-0125](../feature/feat-0125-reviewed-learning-home.md).
Its functional/benefit gaps remain and carry into the current increment:

- [ ] Runtime/interaction coverage for import revisions, state transitions,
  date boundaries, depth/help rules, local mutations, draft recovery and
  narrow/keyboard/no-script reader behavior. [RUN-165](../run/run-20261017-165-code-command-reader.md)
  retains the unverified acceptance gap from the 2026-10-17 execution; its
  explicit user testing/verification-request condition remains in effect.
- [ ] About two weeks of owner use: delayed independent explanation, changed-case
  judgment, mistaken confidence and daily burden; not completion-count success.
- [ ] Bounded source candidate discovery and duplicate reduction over approved
  local context, with work provenance and no inferred mastery.
- [ ] Version-aware official-source retrieval/rechecking with retained snapshots.
- [ ] Public/synthetic local-generator admission before any private teaching flow;
  current embedding retrieval does not establish generation or grading quality.

The approved standalone Mac test app and local settings boundary is
[PRD-0021](../prd/prd-0021-macos-standalone-test-app-and-local-settings.md).
The owner authorized implementation and tests/browser/app verification; its
13-Feature/21-commit estimate is a plan, not a count of created commits. Existing
completed work and the stopped workflow track keep their current status.
The owner's `2026-10-18` installed-edition scope retains Sessions Dashboard and
excludes the top-level Dashboard/learning, Workstreams, Auto Work, Atlassian,
Insights and Session workflow. The [decision status](../prd/prd-0021-macos-standalone-test-app-and-local-settings.md#decision-status--2026-10-18)
records selected Tauri/Apple Silicon, generalized agent/project/document paths,
legacy keyword-search reuse and accepted settings/runtime/lifecycle directions.
Existing authorized communication and local storage remain; additional network
controls and app encryption are excluded. The test-stage delivery decision uses a `.app`
inside a ZIP for quick testing, with ad-hoc signing and app-specific first-launch
guidance. Developer ID, notarization and DMG production are deferred; contracts
are implemented and actual teammate execution remains pending. The later public-app goal requires normal macOS security without company prerequisites; paid signing/notarization and recipient acceptance remain release follow-up. These choices do not change the separate
learning development's approval or evaluation state.
The owner also selected periodic Session synchronization every 10 minutes in
both local browser use and the packaged app, with the existing manual action.
The common backend owns scheduling while running, independently of browser
tabs, and local settings persist across restarts. The [current synchronization contract](../../policies/project/desktop-app-and-settings.md#synchronization-presentation)
owns the implemented lifecycle, settings and view-preservation details. The PRD
retains the [approved sync scope](../prd/prd-0021-macos-standalone-test-app-and-local-settings.md#periodic-session-synchronization);
this is local Session collection and does not restore the excluded Auto Work product.

[Session Constellation](../prd/prd-0033-session-constellation.md) supersedes
the Chart presentation under [RUN-277](../run/run-20261227-277-session-constellation.md).
The reader can open a matching question and return to the same split.
The owner paused [reconstruction of long paths](#session-constellation-handoff).

The historical scope below applies to the earlier phase only.
The separately approved [Observed Session Chart](../prd/prd-0019-observed-session-chart.md)
increment is tracked by [FEAT-0114](../feature/feat-0114-observed-session-chart.md).
The owner treats the delivered Chart as the phase-one wrap-up point on 2026-10-12
and requested review of portable UI/UX evaluation criteria. The subsequent owner-approved
seven criteria are adopted and published in ai-assets
[commit 3dfcc36](https://github.com/chochita0311/ai-assets/commit/3dfcc36bd91e6f2c2461fe91d8f387dfca2ca17b);
LocalBrain documentation and verification closeout is complete. The completed continuous hover region is tracked by
[RUN-151](../run/run-20261009-151-session-chart-hover-region.md), retaining held descriptions in
[RUN-150](../run/run-20261008-150-session-chart-hover-preview.md) and scaled labels in
[RUN-149](../run/run-20261007-149-session-chart-scaled-branch-labels.md), HEAD handling in
[RUN-148](../run/run-20261007-148-session-chart-head-reference-tracks.md), wheel controls in
[RUN-147](../run/run-20261007-147-session-chart-wheel-controls.md) and the local-DB/end-space
[RUN-146](../run/run-20261007-146-local-chart-preferences-and-pan-space.md), extending
[RUN-145](../run/run-20261007-145-session-chart-controls-and-pins.md) and the
filter/overview RUN-144 and the
Project/branch screen in RUN-143 that replaced RUN-142's irregular field. Recorded launch folders define name-sorted
rows; stored branch names and first Session observations define layout guides.
Exact HEAD remains original metadata but is excluded from named branches:
HEAD/missing-only folders use one line without an empty baseline, and mixed
named-branch folders keep those records on one unassigned track.
Project/branch names stay present and shrink with their rows, with no zoom cutoff
hiding branches; existing focus restores reading scale. Project checkboxes hide
chosen rows locally; compact spacing, whole-chart zoom
and resisted date ends improve browsing without footer annotations. Project choices
persist per scope in the private LocalBrain DB across browsers using it, with
create-if-absent migration from browser choices. Visible endpoints contract on
filter changes; centered targets retain balanced adaptive insets and blank panning
has more resisted travel. The filter replaces date navigation and existing pins
retain static native cues and exact-member status. Node hover/focus reveals a
temporary description with stronger native feedback; activation holds it and
same-node/blank/close/Escape releases it. Another hover preserves the held card
and activity without changing projection or persistence. Narrow temporary cards
overlay without reflow, and stationary-pointer reprojection does not reopen a
dismissed description. Node/card/facing-edge passage retain hover,
with native exit grace and pointer/focus reading or local scrolling; card input
does not hold selection or intercept blank canvas gestures. R7 physical Shift-wheel and Cmd+Shift
evidence remains unverified. Actual Git ancestry and work relationship
inference remain outside the approved boundary. Existing List, Session Workflow
Focus and the stopped Auto Work track retain their current scope.

The owner stopped further implementation and calculations on the workflow-map
track after inspecting the continuous map. The
[design-plan handoff](../design/workflow-map-design-plan.md#handoff-to-next-track)
owns resumption of that track; the open items below are not active jobs or newly
approved work. Separately approved Sessions Dashboard → Insights work is tracked
under [PRD-0018](../prd/prd-0018-personal-ai-use-improvement-insights.md): its
first increment now has owner-started no-finding and finding reports in addition
to its foundation and bounded guide checks. The
[closeout review](../feature/feat-0110-executable-personal-insight-runs.md#first-increment-closeout-review)
records the initial usable behavior and defects. The owner-approved [closeout corrections](../run/run-20261002-137-insight-closeout-corrections.md) resolve cost visibility, narrow-screen containment, stale regression expectations and missing GPT-6.1 Sol pricing. The next owner-use step is a
bounded application trial; [Insights follow-ups](#personal-improvement-insights)
remain separate from actual benefit or approval of another product increment.

Inspection target: the
[relation-first inspection track](../design/workflow-map-design-plan.md#relation-first-inspection-track).
FEAT-0101's whole-history reader and FEAT-0102's map passed after real replay
verification, under the owner's continuous UI-delivery approval. The working
screen's freeform geometry was returned to planning in owner review. The current
[FEAT-0104](../feature/feat-0104-temporal-affinity-flow.md) correction now passes and makes actual
time the left-to-right axis with curved similarity strands and period inspection.
RUN-117 separates the continuous scrollable canvas from text-list pagination;
changing a list page no longer hides connections or resets the view.
FEAT-0103 remains an independent
draft relation trial, not a map prerequisite or an active job. The checkboxes
below own remaining work, not a routine classification queue.

Retained quality blocker:
[FEAT-0100's bounded extraction/binding trial](../feature/feat-0100-source-claim-extraction-and-binding-trial.md),
completed under RUN-112 with contract/replay PASS and semantic Functional FAIL.
All 28 extractions are protocol-rejected, conditioned binding fully passes 3/28,
and every end-to-end call is prerequisite-skipped. The output/evidence-interface
review produced the split above without repairing or relabeling these failures.
Original holdout stays unconsumed. Private relationship inference and replacement
still need quality evidence; affinity inspection needs its own data contract,
not a complete claim/state extractor.

Preceding foundation:
[FEAT-0099's source-claim/state-projection foundation](../feature/feat-0099-source-claims-and-work-state-projection.md)
passed under RUN-111. The owner approved its pure synthetic implementation; 50
tests and full 900-test regression pass (one optional skip). This establishes
state calculation given supplied claims/links, not the ability to extract them.
No new model trial or private processing is authorized by this PASS.

Admission boundary: [local work-context inference](../feature/feat-0098-local-work-context-inference.md),
approved on 2026-09-23 after distinguishing semantic affinity from workflow
continuity. Installation and runtime checks passed; the development quality gate
failed on goal omission and incomplete grounding. The owner approved the
same-model reasoning/staged comparison in RUN-105; it is now complete and both
candidates fail admission (3/4 and 2/4 automated cases, plus field-level semantic
errors). Holdout remains untouched and private whole-history execution is blocked.
The approved Qwen3-8B comparison in RUN-106 is now complete and admission-blocked:
thinking passes 1/4 cases and staging 2/4, with time/shape/grounding and abstention
failures. The owner approved the extraction/protocol redesign in RUN-107, retaining
the same synthetic expectations and separate semantic review. No additional model,
embedding recomputation or private job belongs to this continuation.
RUN-107 is complete and blocked on semantic extraction: its bounded variants
pass 3/4, 2/4 and 3/4 content cases, with omissions or fragmented/misassigned work.
That comparison ended without an admitted candidate or ongoing computation.
Retain the existing full-population vectors and the earlier sampled comparator;
model trial, actual corpus reconstruction and time-oriented UI are distinct gates.
The owner-requested [method review](../research/workflow-reconstruction-method-review.md)
is complete. The owner then approved its fixed-model diagnostic under
[RUN-108](../run/run-20260923-108-work-context-protocol-diagnostic.md), now passed
for diagnostic completeness only: 288 conditions plus zero-generation replay.
Order/code sensitivity and unsupported continuity both remain; switching answer
format alone does not admit an extractor. The owner-approved evidence-first
follow-up in [RUN-109](../run/run-20260923-109-evidence-first-work-context.md) is
now complete: original development passes 3/4, new composition 4/12. Field-role
confusion and false continuation survive same-model audits. Both gates fail;
failure-preserving replay passes. The next proposed decision was a matched
direct-role versus independent-property comparison on new frozen controls,
not more self-approval layers, training or another model. The owner has now
approved that diagnostic under
[RUN-110](../run/run-20260923-110-work-role-formulation-comparison.md), now complete.
Direct roles pass 15/32 order conditions versus 8/32, but only 6/16 contexts in both
orders; omissions, stale pending state and false continuity prevent admission.
Stop prompt/choice variants. The subsequent approved contract review separates
source claims from current-state reconciliation of a supported target; FEAT-0099
above owns the resulting passed pure foundation.
Production work-area grouping remains downstream. Full-history affinity
inspection has now been delivered independently through the passed boundaries above.
FEAT-0098's model admission is still blocked; RUN-112 above owns the completed
failed candidate, not an automatic private job or another trial.

This section is a priority projection only. Completion state is owned by the
single linked checkbox in the detailed backlog below.

- [Resolve the remaining work-identity and relation-quality gaps](#automatic-work-reconstruction)
  only after resumption; the full-history reader and temporal map are delivered.
  Preserve the delivered
  [Auto Work inspection UI](../feature/feat-0096-auto-work-inspection.md) as a
  labeled earlier sampled comparator. Keep the passed
  [Session Workflow Focus](#workflow-focus-real-use-review) as supporting evidence.
- [Reconcile historical paths and repository identity](#path-and-repository-identity).
- Improve [source-aware matching](#source-aware-matching) and
  [batch Suggestion review](#batch-suggestion-review) as connected source use
  expands.

## Session Constellation handoff

- [ ] **Deferred by the owner on 2026-12-27.** When the owner reopens this
  work, check whether someone returning after several months can find where
  to resume **each** branch, even when the wording has changed or two tasks
  share a conversation.

Start with the [delivered reader](../../../apps/web/content/docs/sessions.md#follow-work-across-branches).
Choose **Splits**, then **Compare**. Expand a route and open the matching
question if available. Return to the same split and try the other route.
Check whether the branch list and original conversation still let the
reader recover when the graph stops early or suggests a wrong turn.

Use [the RUN-282 comparison](../evaluation/eval-0198-constellation-resumption.md#how-the-paths-were-checked)
as a regression baseline. Its final panel already informed the choice of
matcher. Use fresh histories with and without indexed passages for a new
comparison.
Score first steps, supported destinations, complete arms and whole splits
separately. Count wrong turns at the start, unsupported ends, early stops
and missed links. Check actual resumption separately from agreement on a
question. Preserve the [evidence boundary](../../policies/project/sessions.md#constellation-evidence)
and [question rules](../../policies/project/sessions.md#matching-questions).
Compare regular Sessions within one recorded launch folder. Corroborate
shared branches and never link on time alone. Keep inference local and
automatic, with no saved relationships, new messages or manual tuning.
Auto Work, Workstreams and Workflow remain outside this handoff.

## P0 - Privacy And Repository Boundary

- [ ] Run the repository privacy scanner in CI before connecting or publishing to an external remote.
- [ ] Define an export workflow with destination confirmation, content preview, and redaction options.
- [ ] Add per-source delete, purge, and re-index operations that distinguish index removal from original-source deletion.
- [ ] Decide whether database encryption at rest is required and, if so, keep keys in macOS Keychain.
- [ ] Complete general export and database-corruption recovery procedures beyond
  the implemented same-installation, same-Mac backup/restore flow. Independent
  macOS installation, LocalBrain-owned optional model setup and bounded seven-day
  migration-copy retirement follow [Installation And Local Storage](../../policies/project/installation-and-storage.md).
  The [local recovery contract](../../policies/project/desktop-app-and-settings.md#local-recovery)
  owns backup, restart-only restore and bounded cache cleanup; the
  [Settings guide](../../../apps/web/content/docs/settings.md#storage) owns their user procedures.
  Local Tauri/Apple Silicon packaging is implemented. Direct native interactions
  and teammate download/run acceptance remain open under
  [PRD-0021](../prd/prd-0021-macos-standalone-test-app-and-local-settings.md).
- [ ] Ensure logs and error pages omit note bodies, Session excerpts, credentials, and full prompts by default.
- [ ] Replace private data in tracked test fixtures and screenshots with generated examples.

## P0 - Source Safety And Consent

- [ ] Make every source opt-in and show exactly which paths, note accounts, or external scopes are indexed.
- [ ] Add source-level exclusions for directories, file patterns, note folders, and individual documents.
- [ ] Surface macOS Automation permission state for Apple Notes and explain how to revoke it.
- [ ] Define retention and freshness rules independently for source metadata, extracted text, matches, and Run evidence.
- [ ] Record field-level provenance where needed so summaries and relationships can be traced to source evidence.

## P1 - Information Model

- [ ] Validate the replacement's outcome-level flow and subordinate activity
  against source roles and optional user corrections; do not require the owner
  to maintain Workstream/Thread containers before value.
- [ ] Define safe treatment of existing Workstream/Thread merge, split, archive,
  move, and restore needs in the controlled transition; do not independently
  build more manual organization UI from this legacy backlog item.
- [ ] Complete [time-bounded legacy retention and retirement](../prd/prd-0017-source-backed-workflow-map-and-workstream-lenses.md#legacy-transition-boundary)
  during replacement development: fix retention/expiry and cleanup scope,
  transfer still-needed data, verify ownership and consumers, then retire
  eligible unused/orphaned data, obsolete tables, and expired backups. Verify
  integrity and reclaimed storage; keep a minimal cleanup record, not permanent
  full copies. This is a transition-level decision, not per-record confirmation.
<a id="workflow-focus-real-use-review"></a>

- [ ] Exercise the passed
  deterministic Session Workflow Focus and boundary corrections across
  multiple real efforts and repeated context switches; record where the
  reconstructed story or correction choices are insufficient.

<a id="workstream-candidate-next-boundary"></a>
<a id="automatic-work-reconstruction"></a>

- [ ] Decide the independent [FEAT-0103 direct-context relation trial](../feature/feat-0103-direct-context-work-relation-trial.md)
  boundary: one frozen candidate with semantic gates and a stop rule. Preserve
  FEAT-0098/0100 failures and their original holdout. A PASS permits proposing
  real-context retrieval/relation validation, not automatic corpus or UI work.
- [ ] Establish full-history work-area/effort identity and supported temporal
  relationships after the relevant quality evidence, without a 60-Session cap.
  This includes recognizable purpose-based names, compatible work across long
  gaps, and justified separation or integration beyond nested similarity groups.
  Detailed lifecycle reconstruction remains deferred; a failed model gate never
  becomes a request to approve every classification. Pure supplied-input state
  projection and synthetic pair success do not establish end-to-end identity.
- [ ] Define and implement incremental product updates for newly imported or
  changed Sessions after identity/quality admission. Explicit replay and vector
  reuse already exist; automatic scheduling, stable identity reconciliation and
  product refresh do not. Browsing must remain passive and require no routine
  membership confirmation.
- [ ] Complete scoped local validation of [FEAT-0095's approved reconstruction experiment](../feature/feat-0095-bounded-work-reconstruction-experiment.md).
  The extractor/comparator, independent scorer, and read-only command have
  synthetic technical evidence in RUN-20260915-101. The owner selected current
  data through now; bounded preparation and unassessed private execution passed.
  Independent expectations/quality remain missing, so Feature/Run stay blocked.
  Prepare assessment without predicting the answer key or requiring whole-sample
  manual organization, then measure local quality under the frozen caps.
  FEAT-0091–0094 remain superseded; unrun/partial evidence is not viability or
  production/UI authority. No legacy cleanup belongs to this experiment.
- [ ] Track Resource freshness, last verification time, evidence, confidence, and review state separately.
<a id="path-and-repository-identity"></a>

- [ ] Add historical path aliases and
  repository identity reconciliation so moved folders and renamed repositories
  retain mappings; canonicalize and deduplicate current file paths and
  repository remotes alongside tickets, wiki pages, and conversation messages.
- [ ] Preserve many-to-many Session and Document mappings with relationship-specific evidence.
- [ ] Preserve shared versus activity-specific Resource meaning in the
  replacement and legacy mapping without making manual Thread ownership a
  prerequisite.
- [ ] Define checkpoint supersession and comparison semantics.
- <a id="schema-audit-timestamp-contract"></a>[ ] Define one canonical UTC timestamp storage, parsing, precision, comparison, and legacy-preservation contract before normalizing mixed source, Python ISO, and SQLite timestamp text identified by FEAT-0029.
- <a id="schema-audit-closed-vocabularies"></a>[ ] Decide and stage migration-safe physical `CHECK` constraints for the remaining bounded schema vocabularies. Preserve the passed PRD-0009 and FEAT-0057/FEAT-0061 executable value-registry contract; this item owns only the deferred physical schema changes.

## P1 - Local Contexts

- [ ] Add lazy directory expansion, pagination, and incremental scanning for large source trees.
- [ ] Show source health, last scan, changed files, extraction failures, and re-scan controls per source.
- [ ] Improve PDF extraction beyond Spotlight and support common readable document formats and attachments.
- [ ] Handle Apple Notes nested folders, duplicate titles, account changes, protected notes, attachments, and deletions.
- [ ] Add text search and filters within a selected source while preserving its tree.
- [ ] Decide how removed sources retain historical relationships while appearing unavailable.

## P1 - Sessions And Retrieval

- [ ] Review provenance and literal-input safeguards for existing body-text
  heuristics before broadening recognition. An authored standalone generated
  wrapper can be filtered; a valid maintenance header at the start of any user
  message can classify the entire Session as metadata-only, even with explanatory
  text or no registered Run. [RUN-227](../run/run-20261029-227-codex-empty-page-control.md#existing-text-heuristic-boundary)
  records the observed boundaries and why old/new equality does not validate
  shared heuristics. No broader parser rewrite was performed. Separately verify
  CRLF variants of existing skill/recovery/abort wrappers, which can remain
  visible although their LF forms are filtered. Non-null page payloads require
  native evidence before any recognition expansion.
- [ ] **P3 follow-up: long literal XML titles at narrow widths.** A retained
  code-example title can overflow the Session detail at 320 CSS pixels. The
  unchanged renderer also overflows with the prior control-derived title;
  [RUN-227's bounded browser evaluation](../evaluation/eval-0015-r2-codex-empty-page-control.md)
  records the comparison and its limits. Improve title containment without
  discarding authored XML or expanding the completed empty-page parser correction.
- [x] Approve and implement [PRD-0020: Local Natural Language Search](../prd/prd-0020-local-natural-language-search.md)
  with whole eligible Session/Local Context coverage, private derived storage
  and automatic refresh. Initial contracts/engine/parallel UI passed; the
  owner-approved follow-up uses one header input and deprecates keyword-search
  navigation under [RUN-161](../run/run-20261016-161-session-parsing-and-search-closeout.md).
- [x] Complete [FEAT-0121](../feature/feat-0121-natural-search-local-comparison.md)
  actual-model comparison, full private-index measurements and final regression.
- [x] Compare concrete natural-search noise and adopt the measured query-time
  ordering improvement in [FEAT-0122](../feature/feat-0122-natural-search-ranking-precision.md).
- [x] Improve general work search across multiple domains in
  [FEAT-0123](../feature/feat-0123-general-work-search.md), comparing original/focused
  query representations, preserving source contracts and measuring real query cost.
- [ ] Optional follow-up: reopen ranking/model work only when repeated real use
  shows difficulty finding useful sources, broad-topic gaps, ambiguous meanings
  dominating top results, individual regressions or disruptive latency;
  preserve the observed holdouts and private query boundary.
  [PRD-0020](../prd/prd-0020-local-natural-language-search.md#decisions-and-remaining-review)
  owns this follow-up. This is not unfinished acceptance work for the current
  baseline. No automatic query collection or settings UI is added.
- [ ] Validate Claude and Codex parsers against format changes and malformed or partially written JSONL.
- [ ] Decide which additional subagent metadata is useful without importing nested events.
- [ ] Decide which tool-result fields are valuable enough to index without adding opaque payload noise or excessive volume.
<a id="source-aware-matching"></a>

- [ ] Improve source-aware matching and
  explain why each Session or Document was suggested.

<a id="batch-suggestion-review"></a>

- [ ] Add batch review, filters, sorting,
  and clear pending, accepted, rejected, restored, and superseded states.
- [ ] Measure retrieval precision and missed-resource rates with synthetic local fixtures before changing ranking rules.
- [ ] **Stable conversation paging (from the 2026-12-25 session closeout code
  review).** The reader loads a long conversation by positional offset
  ([FIX-0135](../fix/fix-0135-session-conversation-paging.md)). A Sync that inserts,
  removes or reorders a Session's messages between page loads, such as a contract
  repair reparse, can repeat or skip messages in an open reader. Page by a stable
  cursor (the last loaded event's sequence and id) instead.

## P1 - External Sources

- [ ] Add conversation message and thread references with permalink, participants, location, timestamp, and bounded excerpts.
- [ ] Add Git commits, branches, pull requests, changed files, and repository identity as first-class Resources.
- [ ] Define remaining connector-specific refresh, authentication failure, caching, and content deletion behavior beyond the passed Atlassian contract.
- [ ] Add hard MCP call-count enforcement for legacy Workstream gap filling; its prompt budget remains advisory and is audited after calls occur.

## P1 - Task Runner

- [ ] Add a durable Run queue with concurrency limits, restart recovery, timeouts, and orphan-process detection.
- [ ] Make the exact prompt, manifest fingerprint, MCP budget, model, cwd, and tool policy inspectable before execution.
- [ ] Separate local retrieval, external gap filling, synthesis, and review into visible Run stages.
- [ ] Add cancellation and shutdown tests proving child processes do not survive unexpectedly.

## P2 - Reading And Context Polish

- <a id="markdown-image-and-attachment-rendering"></a>[ ] Add safe Markdown image and attachment rendering after PRD-0006's core text and Obsidian-syntax reader stabilizes, covering source-contained relative assets, missing files, root-escape rejection, remote-loading policy, responsive containment, and safe fallbacks for unsupported embeds.

## P2 - Dashboard And Workflow

### Personal Improvement Insights

- [ ] Evaluate one report's bounded intervention in ordinary work and retain the owner's judgment before proposing persistent adoption. More findings or repeated analysis alone do not establish benefit; the [current product boundary](../prd/prd-0018-personal-ai-use-improvement-insights.md#first-increment-and-next-use) owns the approved next-use scope.
- [ ] Select a later bounded analyzer increment from the [remaining PRD decisions](../prd/prd-0018-personal-ai-use-improvement-insights.md#uncertainty-and-decisions-needed-before-dependent-features): review/adoption history, model/reasoning controls, project/source/date selection, targeted evidence expansion, explicit work-location save or proactive discovery. None is an active implementation job.

### Other Dashboard Work

- [ ] Replace generic counts with a current-work view of Thread state, recent changes, blockers, next actions, and stale checkpoints.
- [ ] Show cross-source evidence and freshness without copying full sensitive content into overview screens.
- [ ] Add editable priorities, due signals, archive state, and a daily review flow.
- [ ] Visualize how Sessions and Resources contributed to each Thread over time.
- [ ] Add a structuring inbox for unassigned Sessions, documents, and external Resources.
- [ ] Define Session-derived workflow and skill metrics that are useful without incentivizing raw activity volume.

## P2 - Quality And Distribution

The approved first test-app increment is owned by
[PRD-0021](../prd/prd-0021-macos-standalone-test-app-and-local-settings.md).
Implementation is tracked by FEAT-0128–0140 and RUN-166–204. External receipt of
and execution from the shared ZIP remain distinct from local verification.

- [x] Lock and implement the shared settings, path/source, recovery and product
  admission contracts. Additional network controls and app/backup encryption
  remain outside the approved scope.
- [x] Add common completion-based Session synchronization to web and app, default
  10 minutes, with persisted 10/20/30/60/off settings, shared writer ownership,
  retained manual action and refresh that preserves the reading/view state.
  A separate Context schedule defaults to 30 minutes and uses the same choices;
  each domain owns its completion clock. Neither schedule adds Git/external sync
  or agent calls. AI indexing independent control remains deferred.

- [ ] Close FEAT-0019's direct rendered evidence gap at `1440`, `700`, and `320`, including selector geometry, same-row containment, and the Session-only source summary.
- [ ] Capture the Sessions **Sync** working, success, failure, focus, and scope-preservation states from a browser after a warm-cache revisit; versioned assets, local HTTP synchronization, and human PRD-0002 acceptance are complete, so this is non-blocking regression evidence.
- [ ] Decide whether packaged development reload is needed. The native web bundle
  supports `localbrain serve` with loopback host and port options. Source changes
  use the explicit rebuild and restart in the [Developer Guide](../../policies/project/developer-guide.md).
- [ ] Add browser-level tests for Workstream, Thread, source browsing, Suggestion review, and Run workflows.
- [ ] Build a synthetic graphical regression matrix for the current screen
  families at `1440`, `920`, `700` and `320`. Cover long content, empty,
  unavailable, error and active states without tracking private runtime
  content. The [audit plan](../design/initial-state-and-transition-audit-plan.md)
  and [results](../design/initial-state-and-transition-audit-results.md)
  record 240 original route/width observations, F1–F6 corrections and a
  reusable browser regression command. Positive and active cases remain
  open. Record Chromium, isolated WKWebView and packaged Tauri coverage
  separately. Physical input requires separate scope. These checks do
  not update the packaged app. For Sessions, apply the current
  [loading and recovery rules](../../policies/design/surfaces/sessions-chart.md#scope-and-recovery-details).
  The previous Chart fallback belongs to the retired screen.
- [ ] Observe the initial UTC display and its switch to local time on
  ordinary cold starts. Decide who formats the initial value and how to
  keep its width and presentation stable. Check the final time separately.
  The [delayed-script observation](../design/initial-state-and-transition-audit-results.md)
  leaves this presentation decision open.
- [ ] Add performance tests using large synthetic Session and document sets.
- [ ] Audit keyboard navigation, focus, contrast, empty states, long text, and narrow viewports.
- [ ] Add a default `<meta name="description">` to the shared server-rendered shell and recheck Lighthouse SEO.
- [ ] Stabilize two timing-sensitive Rust tests. In full parallel workspace runs,
  `native_cli_entrypoints_doctor_and_passive_status_need_no_python_or_database`
  (2026-12-07: `lb terminal list --json` reported the background service
  unavailable) and `native_service_reuses_workers_switches_model_and_cancels_disconnected_job`
  (2026-12-25: no worker event within its 3-second wait) each failed once and passed
  when rerun alone; the 2026-12-25 closeout runs passed in full.
- [ ] A terminal started by a build before [FIX-0132](../fix/fix-0132-zsh-shim-history-file.md)
  keeps the earlier six-file zsh shim launcher as its shell. Splitting that pane
  after an update fails with the shim check message, because the check now accepts
  only the three-file shim. The documented update stops the Terminal service first;
  if a running service across an update must be supported, start an earlier
  launcher's zsh through the current shim instead (closeout code review, 2026-12-25).
- [ ] Agent state ([FEAT-0183](../feature/feat-0183-agent-state-signals.md)): a second
  `done` or `error` report that follows an already seen one without a `working`
  report in between keeps the earlier change number, so the Agents rail can show it
  as already seen (closeout code review, 2026-12-25; minor).
- [ ] Add structured migrations and release compatibility checks before distributing builds.
- [x] Build and locally exercise the original Tauri/Apple Silicon app with its
  bundled Python runtime. The later [native cutover](../evaluation/eval-0177-python-free-backend.md)
  supersedes that packaging. Both sets of observations retain their tested host
  and OS/memory bounds.
- [ ] Prepare a ZIP containing the standalone test `.app`, ad-hoc signing,
  first-launch guidance, local packaged-app evidence and a teammate's execution
  of the same ZIP downloaded from internal Drive. Share the program only and
  keep personal data on each Mac. Developer ID,
  notarization and DMG production are deferred beyond this testing increment.
- [x] Add controlled startup, single-instance reactivation and owned backend shutdown.
- [ ] Revisit data/settings transfer after the initial installable app. The owner
  deferred it on `2026-10-16`; [PRD-0021's follow-up boundary](../prd/prd-0021-macos-standalone-test-app-and-local-settings.md#deferred-data-and-settings-transfer)
  owns the distinction from same-Mac backup/recovery and settings-format compatibility.

## Open Decisions

- <a id="project-root-and-path-display-settings"></a>[x] The owner removed Project
  display settings and registered display roots on 2026-10-19. Paths use one fixed
  current-home abbreviation (`~` / `~/…`); outside-home paths retain their form.
  Existing root aliases/display preferences are inactive and preserved in the local
  file. Source registration, original paths and frozen Usage attribution remain.
  [C07](../feature/feat-0134-general-and-project-settings.md) owns the correction and evidence.
- [ ] Whether full source text stays in SQLite, is stored only as searchable excerpts, or is read from the original source on demand.
- [ ] Which external metadata may be persisted under applicable policy and which must remain ephemeral.
- [ ] Whether AI summaries are local-only, use an approved model path, or require per-Run confirmation.
- [ ] Whether LocalBrain remains single-user local software or eventually supports encrypted sync or team sharing.
- [ ] What evidence threshold permits an automatic Suggestion instead of requiring manual search.
- [ ] Whether initial topic analysis should use deterministic rules, a local model, or an approved model.
- [ ] Which minimum checkpoint fields provide enough resume value without becoming a documentation burden.
- [ ] The language of the remaining Korean product copy and whether to add an i18n
  mechanism. Under [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
  the owner made the Sessions screens (2026-12-06) and the shared chrome (navigation,
  header search, skip link and breadcrumb landmark; 2026-12-25) English. The Auto Work
  page, the Settings dialog, the first-run setup notice, other screens and the macOS
  app menu keep their copy; the in-app Docs stay bilingual.
