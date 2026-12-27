# PRD-0033: Session Constellation

## Metadata

- ID: `prd-0033`
- Status: `passed`
- Owner role: `human`
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Request and intent

A developer returning to months of work needs to find the point where work
diverged across branches, inspect the reasons and continue reading the right
conversation. Keep the familiar Sessions list and replace its List/Chart menu
with one Constellation action. Open a large modal over that list.

## Source set

The owner's reviewed proposal and follow-up select the single inventory
explorer, regular Sessions only, Space appearance and project-local analysis.
Graph Atlas supplies the constellation, selection and Space references.
[Earlier Chart](prd-0019-observed-session-chart.md) records why an irregular
field lost orientation. [Session inventory](../../policies/project/sessions.md)
and the [Design Constitution](../../policies/design/design-constitution.md)
govern the host. The previous display switch and whole-history time axis
are intentionally replaced.

## Confirmed scope

- Keep Sessions/Projects, source and workspace, List order, paging, editing,
  pins, children and Sync intact. Include all eligible primary work Sessions
  across pages and ages. Unlinked and undated records remain reachable.
- Compare only within each recorded launch folder. Shared branch is useful
  evidence, subject to a relevance check. Time proximity alone cannot link
  records. Show computed associations and directed context flow, including
  diverging and converging work, with inspectable reasons.
- Keep project checkboxes and saved choices. Search by branch or title,
  inspect a path in time order and return from detail without losing position.
  Keep the canvas readable in Space and the surrounding app in its own theme.
- Reuse available compatible local search fragments and embeddings. Keep
  ordinary browsing useful without them. Bound discovery, comparison and
  rendering separately. Never require a second model or a confirmation inbox.

## Exclusions and uncertainty

No child or maintenance analysis, cross-project inference, Git history reads,
claims of actual ancestry, organization edits, model calls, external graph
service or dependency on experimental work surfaces. A computed arrow can be
wrong. Threshold quality and real-world improvement need owner use after the
technical checks. This increment does not retire other products.

## Acceptance envelope and chosen feature

[FEAT-0197](../feature/feat-0197-session-constellation.md) covers one complete
journey. From a filtered page, open the graph, find an old branch, follow a
divergence or convergence and its evidence to detail, then return and close.
Show the same underlying inventory if optional evidence is unavailable.
Admit the replacement after checking bounded processing, false links, narrow
and wide controls, recovery, legacy entry and existing inventory behavior.

## Continuity

- 2026-12-27 — After reviewing the scope, feature proposal and delivery order,
  the owner requested progression with the project and branch clarification.
  The owner reserved judgment on how well the reader would help in use.
- 2026-12-27 — The owner closed the six increments through FEAT-0202 and
  deferred automatic reconstruction of months of diverging work. The
  accepted journey is to find a possible split, inspect the evidence,
  open an original question when available and return to compare another
  route. [EVAL-0198](../evaluation/eval-0198-constellation-resumption.md)
  records where the graph lost the thread. The
  [handoff](../project/backlog.md#session-constellation-handoff) keeps
  full-path recovery and its real-world usefulness open.

## Interactive Space follow-up

The owner reviewed the first draft and requested the Graph Atlas reader's
Space illumination, control panel, physics, rotation and input behaviors.
[FEAT-0198](../feature/feat-0198-constellation-space-controls.md) completes
that interaction scope. The original relationship analysis and inventory
limits remain in force. Camera and placement state belong to the reader.
A fixed point on the figure never changes a saved Session pin.

## Reading a split

After reviewing the delivered graph the owner asked to apply the three
compared changes and improve matching. [FEAT-0199](../feature/feat-0199-constellation-continuations.md)
covers finding a continuation, keeping distant stars legible and recovering
the layout. Keep the same inventory and provenance limits. Routine request
language alone must not suggest that two conversations continue one another.

## Comparing continuations

The owner asked to proceed after reviewing the evidence for finding an
older split, reading its candidates and returning to a second route.
[FEAT-0200](../feature/feat-0200-constellation-branch-comparison.md)
covers that journey, recovery of an interrupted search preparation and
verification in the local launcher. Keep the same matching criteria.

## Checking the paths

The owner requested improving automatic path quality and correcting the
native dropdown after using Focus path.
[FEAT-0201](../feature/feat-0201-constellation-path-evidence.md)
revisits matching and menu behavior within the same inventory and
evidence boundaries. Test false paths and missed work separately.
Keep the controls for arranging the map independent of matching.

## Resuming inside a conversation

The owner asked to proceed with [finding context and resuming each
arm](../feature/feat-0202-constellation-resumption.md) after clarifying
that a derived link is an estimate based on existing conversations.
Use the original questions as the source of truth. Do not invent missing
messages, assert completion, require manual links or ask readers to tune
the inference rules.
