# SPEC-0188: Welcome Sand Sculpture

## Metadata
- ID: `spec-0188`
- Status: `approved`
- Run: [run-20261130-266](../run/run-20261130-266-welcome-sand-sculpture.md)
- Attempt: 1
- Parent Feature: [FEAT-0188](../feature/feat-0188-welcome-sand-sculpture.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Implementation Goal
- Home (`/`) renders the calm entry screen and plays the big-dune LOCAL BRAIN sculpture once, with a final frame under reduced motion.

## In-Scope Behavior
- `home.rs` renders `home.html`; `home-sculpture.js` carries only the shared grid renderer and the big-dune model from the reviewed study, using the bundled font names.
- Mark, one purpose line, Terminal/Sessions/Local Contexts links, one quiet summary line; replay control; `#at=<s>` still frames for review.
- `/learning/today` keeps the learning dashboard (FEAT-0196).

## Acceptance Mapping
- Each FEAT-0188 Pass Or Fail Check maps to the rendered checks and tests recorded in the run.

## Open Blockers
- None.
