# SPEC-0190: Sessions And Reading Alignment

## Metadata
- ID: `spec-0190`
- Status: `approved`
- Run: [run-20261201-268](../run/run-20261201-268-sessions-and-reading-alignment.md)
- Attempt: 1
- Parent Feature: [FEAT-0190](../feature/feat-0190-sessions-and-reading-alignment.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-27`

## Implementation Goal

The Chart references below describe the 2026-12-01 screen. On 2026-12-27
[PRD-0033](../prd/prd-0033-session-constellation.md) replaced it. For a new
evaluation use the [Constellation selection and interaction rules](../../policies/design/surfaces/sessions-chart.md#layout-and-interaction)
in place of the held-node rule in R1. The other open decisions remain with
[FEAT-0190](../feature/feat-0190-sessions-and-reading-alignment.md).

- Sessions list, chart and Projects, Session reading, Subsession and Workflow Focus follow the Phosphor Desk constitution in both themes and at narrow widths.

## In-Scope Behavior
- Conversation cards: the gray input surface, green inset edge and bold `--text-strong` speaker name owned by the Session-reading companion; user dot `--signal`, assistant dot `--text-tertiary`, user card border `--border-subtle` (refinement R5).
- Sessions chart: node hover/focus keeps the companion's information surface and border; the held (pressed) node uses `--surface-brand-soft` with `--border-brand` (R1); event-marker hover uses `--focus-ring`.
- Workflow Focus and its unavailable state render with shared panels, the selected Episode brand border and the warning edge for the unavailable state.
- Shared refinements across families: Korean word-boundary wrapping (`word-break: keep-all`, R3) and the shell-owned narrow navigation reveal (R4); constitution, change history (v72) and owner docs updated in the same turn.
- Home stage geometry moved from raw values into `--home-stage-*` aliases.

- Study composition (owner clarification 2026-12-01): Sessions and Projects take the masthead readout, one toolbar row, flat zebra rows and flat side sections (applied as the pilot); the Session reader follows with the study's reader composition (article column with the existing related-material rail, back link and pin at the top, pixel location, inline mono meta, hairline info strip, speaker and time above each message instead of the timeline rail).

## Out-Of-Scope Behavior
- Functions, routes, data, information structure and static UI language (unchanged until i18n is organized). Amended by the owner's review decisions (2026-12-25 note in [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)): the Sessions screens are English, and the reader controls listed in the PRD's Excluded Scope are in.

## Acceptance Mapping
- FEAT-0190 checks → rendered light/dark 1440 and 390px captures, six-width overflow measurement, raw-value search, focus check, design-deslop review, Rust/Node/Python suites.

## Open Blockers
- Resolved: owner review of the applied study composition (v74–v76) took place in thirteen rounds (design v78–v90, 2026-12-01 to 2026-12-25).
- The owner's selection among the tenth-review Sessions list proposals (H, D or T, Q).
- The owner's decision on the deferred Workflow Focus rebuild and on the Session detail Workflow link.
- An evaluation of the applied state, including WebKit/macOS app and real-data checks.
