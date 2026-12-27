# SPEC-0197: Session Constellation

## Metadata

- ID: `spec-0197`
- Status: `approved`
- Run: [RUN-277](../run/run-20261227-277-session-constellation.md)
- Attempt: 1
- Parent Feature: [FEAT-0197](../feature/feat-0197-session-constellation.md)
- Parent PRD: [PRD-0033](../prd/prd-0033-session-constellation.md)
- Surface: fullstack
- Execution Profile: fullstack-product
- Surface Lane: `core`, `api`, `web`, `docs`
- Required Evaluators: contract, functional, design, ux-heuristic
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Implementation goal and design plan

The Chart menu currently exchanges a paged list for a separate time axis.
Branch continuations disappear among long idle gaps. The older free-form
graph also lost orientation. Preserve the list as the reading anchor, give
the field a stable arrangement and pair it with searchable dated context
and inspectable evidence. Judge success by finding a continuation.

1. **Scope and evidence.** Reuse the complete primary work inventory under
   source and workspace filters. Partition by normalized recorded launch
   folder. Missing paths may be inspected but confer no shared project.
   Match bounded distinctive context, explicit handoffs and usable local
   index evidence. Same named branch promotes candidates and lowers the
   corroboration needed for a topical match. Treat shared default branches,
   common files and vague terms cautiously. Branch alone, time alone and
   missing branches cannot create edges. Use order only with supporting
   evidence. Keep ambiguous associations symmetric. Allow multiple inputs
   and outputs without indiscriminately wiring every possible pair.
2. **Read contract.** Lazily GET `/api/sessions/constellation` for the
   inventory scope. Return display metadata, directed or symmetric links
   with reasons, evidence availability and the existing preference state.
   Never send transcript bodies, raw vectors or hidden intermediate nodes
   as reasons. Reuse derived evidence on warm reads and bound discovery
   separately from comparison. A missing index must leave the graph usable.
3. **Entry and field.** Retain both inventory tabs, source, pin and Sync.
   Replace the display switch with one Constellation action. Use a large
   dismissible modal, host chrome and a dark Space canvas with real data
   marks, subdued lines and bright focus. Distinguish projects and branch
   labels from inferred edges. Keep positions stable on selection, limit
   clutter and allow pan, zoom and reset. Expose a text route to every dot.
4. **Trace and recovery.** Search branch or title. Inspect chronology,
   earlier, later and related Sessions with reasons. Keep project checkboxes
   scoped to the modal, including saved empty lists and legacy import.
   Preserve viewport, selection, query and list location through detail and
   return. Accept old Chart entry links. Handle empty, hidden, no-results,
   disconnected, undated, loading and failed states. Adapt the inspector to
   small touch targets and keep keyboard focus inside the open dialog.

## Scope exclusions and risks

No child, maintenance or organizational inputs, Git ancestry claim,
auto-acceptance, model run, new schema, remote integration or graph editor.
Sparse evidence can leave a real continuation unlinked. The branch and text
routes must remain useful when confidence or optional evidence is low.

## Acceptance mapping

- FEAT-0197 2–4 → core scope and relation tests with a months-long split and
  join, overlapping work, common references, branch discrimination, missing
  optional data and dense histories. Contract review precedes browser work.
- FEAT-0197 1, 4–5 → HTTP shape and links, project preference persistence,
  keyboard and touch operation, visual hierarchy and layout checks, real
  back/close/refresh and failure paths, list regressions and bilingual help.
- Final evaluation records measured scope separately from the owner's
  future judgment of which inferred connections are actually useful.

## Open blockers

None for this implementation. The owner requested progression after review.
