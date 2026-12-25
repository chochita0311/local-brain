# SPEC-0191: Dashboards Alignment

## Metadata
- ID: `spec-0191`
- Status: `approved`
- Run: [run-20261201-269](../run/run-20261201-269-dashboards-alignment.md)
- Attempt: 1
- Parent Feature: [FEAT-0191](../feature/feat-0191-dashboards-alignment.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Implementation Goal
- Sessions Dashboard, Insights and the learning Dashboard follow the Phosphor Desk constitution in both themes and at narrow widths.

## In-Scope Behavior
- Cost history uses thin `--chart-mark` bars capped by `--chart-bar-max-width` (24px), centered in each slot on one `--border-subtle` baseline, with the data end rounded by `--radius-control` (R2); the constitution Data marks rule and roles exist.
- Insights and the learning Dashboard keep their panels and actions on shared roles.
- Shared refinements across families: Korean word-boundary wrapping (`word-break: keep-all`, R3) and the shell-owned narrow navigation reveal (R4); constitution, change history (v72) and owner docs updated in the same turn.
- Home stage geometry moved from raw values into `--home-stage-*` aliases.

## Out-Of-Scope Behavior
- Functions, routes, data, information structure and static UI language (unchanged until i18n is organized).

## Acceptance Mapping
- FEAT-0191 checks → rendered light/dark 1440 and 390px captures, six-width overflow measurement, raw-value search, focus check, design-deslop review, Rust/Node/Python suites.

## Open Blockers
- Owner review of the applied study composition (v74–v76).
