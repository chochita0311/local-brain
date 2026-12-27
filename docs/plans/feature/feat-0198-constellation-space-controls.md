# FEAT-0198: Constellation Space Controls

## Metadata
- ID: `feat-0198`
- Status: `passed`
- Type: `product`
- Surface: `frontend`
- Execution Profile: `frontend-product`
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Parent PRD: [PRD-0033](../prd/prd-0033-session-constellation.md)
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Approved scope

The owner asked to proceed after comparing the first draft with the
interactive Space reader. The [first increment](feat-0197-session-constellation.md)
supplies the inventory, project settings, evidence and reading path.
This follow-up has one web surface with its guide and verification.

1. Restore the bright core, colored halos, group light, perspective and
   reactive far light. Never invent stars or relationships.
2. Offer a visible Adjust panel with the four presets, graph forces, pull
   limits, grouping, placement depth, dot and name controls, arrows, lines,
   glow and input settings. Edits have a visible effect and a reset.
3. Pull points elastically through supported links, move groups, fix or
   release individual positions, and reset placements. Respect reduced
   motion, keyboard, pointer cancellation and touch.
4. Support Shift-drag and Orbit, Roll, 90° and reverse, Front, pan, fit,
   zoom and mouse/trackpad input. Keep projected points selectable.
5. Preserve reading scope, selection and camera on detail return. Keep
   project visibility and ordinary Session pins separate from display state.
   No inference, ingestion, organization, database or backend changes.

## Delivery

The builder owns the field, controls, scoped styles and guide updates.
Functional checks cover projection, physics and UI state. Design and
interaction checks cover rendered light, motion and recovery across sizes.
[Spec](../spec/spec-0198-constellation-space-controls.md) ·
[Run](../run/run-20261227-278-constellation-space-controls.md)

## Result

[Evaluation](../evaluation/eval-0194-constellation-space-controls.md) passed
the scoped web checks after the [repairs](../fix/fix-0146-constellation-space-controls.md).
The owner can now review the interaction on a familiar project without
changing Session records or accepting inferred links.
