# RUN-282: Resume a Session path at the relevant question

## Metadata
- ID: `run-20261227-282`
- Status: `passed`
- Feature: [FEAT-0202](../feature/feat-0202-constellation-resumption.md)
- Active Spec: [SPEC-0202](../spec/spec-0202-constellation-resumption.md)
- Attempt: 1
- Parent PRD: [PRD-0033](../prd/prd-0033-session-constellation.md)
- Surface: `fullstack`
- Execution Profile: `fullstack-product`
- Surface Lanes: `contract`, `backend`, `frontend`, `integration`, `docs`
- Required Evaluators: `contract`, `design`, `functional`, `ux-heuristic`
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Execution prompt

Compare the delivered graph with bounded user-question evidence on the
same histories. Hold ordinary scope, IDs and time order fixed. Check
unrelated examples on the same branch, a clue moved into the interior,
a renamed follow-up, a switch of work and a genuine merge. Count misses
and wrong turns separately. In the browser follow each arm to the relevant
question and return. Keep the reader usable when evidence is unavailable.
The primary owns all delivery lanes. The owner authorized restarting the
existing foreground launcher in its terminal with unchanged options after
verification.

## Baseline and decision

On the 22 existing histories, the unindexed replay starts at 26 direct
hits, 27 extra links, four supported destinations, two early stops and
nine unsupported ends. The 26 browser logic tests
pass at entry. Preserve earlier execution evidence. Evaluate new rules
against controlled cases first and freeze before opening fresh histories.
Compare correctly supported ends and wrong ends as well as individual
links. A gain in links alone cannot support a general accuracy claim.
Reject broader inference that trades useful ends for more wrong ends.
Separate this decision from whether the original evidence is reachable.

## Delivery

The reader compares bounded samples of original user questions. At a
shared Session the incoming question can rule out an unrelated next
step. A link can open the relevant message and return to the same
branch comparison. [FIX-0150](../fix/fix-0150-constellation-resumption.md)
records the reproduced problems and checks.

The primary kept the more conservative reader after the last candidate
added a wrong end on separate histories. [EVAL-0198](../evaluation/eval-0198-constellation-resumption.md)
separates direct matches, supported routes, shortcut choices and index
availability. Complete recovery of long splits remains unreliable.

The checkout launcher passed isolated replay and browser checks. After
the authorized foreground restart, the primary verified the executable,
assets and local read. Further reader fixes were served from the same
checkout. The final browser check followed a split to a question and
back with the existing project selection.

## Session closeout — 2026-12-27

The owner closed [PRD-0033](../prd/prd-0033-session-constellation.md#continuity)
through this Run. [The six increments](../project/roadmap.md#session-constellation--2026-12-27)
cover the inventory, Space controls, split comparison, link evidence and
return to an original question. A suggested route can still end too early
or follow the wrong task. The owner deferred
[reconstructing complete paths](../project/backlog.md#session-constellation-handoff).

The owner found that switching scenes, crops and combinations together
made it hard to judge a change. Review one change at a time in matching
before and after states. Review files are temporary and stay outside
application data and settings.

Two independent reviewers traced the documentation routes and both
guides through the source and supplied test evidence. The guides now distinguish
returning directly to Compare from returning via a selected stop. They
also explain when a question link and a jump list are available. The
current design review points to Constellation. Earlier Chart evidence
and the other pending design decisions retain their original scope.

### Verification on macOS arm64

The checkout included all six increments over `9ecc8b8`. The 10:52 UTC
unindexed replay reproduced the selected results on the 22 existing and
16 final histories in [EVAL-0198](../evaluation/eval-0198-constellation-resumption.md#how-the-paths-were-checked).
The indexed comparisons and agent judgments there came from the earlier
evaluation. Neither test measures a person's ability to resume work.

- After the guide corrections, the 11:02–11:04 UTC runs passed 485 Rust
  tests with seven ignored, 51 Python tests and 38 Node tests. Python
  reported HTTP and SQLite resource warnings. The locked Rust 1.90.0
  workspace and the core and API Clippy checks passed. Rustfmt reported
  four differences in `http_core.rs`. All four matched the parent revision
  apart from shifted line numbers. No new differences appeared.
- Headless Chrome passed 170 navigation and 94 trial delivery checks on
  isolated fixtures. The temporary arm64 web bundle built with Rust 1.99.1
  contained all 141 web files, byte-checked against the checkout. At
  11:05 UTC the development launcher and that bundle each passed 22
  additional browser checks including both guide languages, keyboard
  navigation, Settings and legacy entry. The first automation attempt
  omitted the Enter character and timed out. Both runs passed after the
  input correction. This did not rebuild or verify a distributed macOS ZIP.
- After verification the foreground launcher restarted in the same
  terminal with unchanged options. At 11:08 UTC the running executable
  matched the tested development build. Both guides, the Settings hint,
  three Sessions entry forms and 16 served assets matched the checkout.
  A local read confirmed folder isolation, saved visibility availability,
  indexed evidence and question links.
