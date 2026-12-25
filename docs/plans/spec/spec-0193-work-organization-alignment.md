# SPEC-0193: Work Organization Alignment

## Metadata
- ID: `spec-0193`
- Status: `approved`
- Run: [run-20261201-271](../run/run-20261201-271-work-organization-alignment.md)
- Attempt: 1
- Parent Feature: [FEAT-0193](../feature/feat-0193-work-organization-alignment.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Implementation Goal
- Auto Work and the Affinity Map, Workstreams, the Run console and local resources follow the Phosphor Desk constitution in both themes and at narrow widths.

## In-Scope Behavior
- Affinity labels hover on a neutral surface; knot focus uses `--focus-ring` with `--focus-ring-soft` (R1).
- The narrow navigation reveal moved from Auto Work into the shared shell (R4).
- Shared refinements across families: Korean word-boundary wrapping (`word-break: keep-all`, R3) and the shell-owned narrow navigation reveal (R4); constitution, change history (v72) and owner docs updated in the same turn.
- Home stage geometry moved from raw values into `--home-stage-*` aliases.

## Out-Of-Scope Behavior
- Functions, routes, data, information structure and static UI language (unchanged until i18n is organized).

## Acceptance Mapping
- FEAT-0193 checks → rendered light/dark 1440 and 390px captures, six-width overflow measurement, raw-value search, focus check, design-deslop review, Rust/Node/Python suites.

## Open Blockers
- Owner review of the applied study composition (v74–v76).
