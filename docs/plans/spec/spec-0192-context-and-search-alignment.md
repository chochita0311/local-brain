# SPEC-0192: Context And Search Alignment

## Metadata
- ID: `spec-0192`
- Status: `approved`
- Run: [run-20261201-270](../run/run-20261201-270-context-and-search-alignment.md)
- Attempt: 1
- Parent Feature: [FEAT-0192](../feature/feat-0192-context-and-search-alignment.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Implementation Goal
- Local Contexts, document reading, Context Search, natural search with evidence and legacy search follow the Phosphor Desk constitution in both themes and at narrow widths.

## In-Scope Behavior
- The current document in the source tree uses `--surface-brand-soft` with the green start edge; tree hover is neutral (R1).
- The header Search control shows the current search page with `--text-brand`; hover is neutral (R1).
- Shared refinements across families: Korean word-boundary wrapping (`word-break: keep-all`, R3) and the shell-owned narrow navigation reveal (R4); constitution, change history (v72) and owner docs updated in the same turn.
- Home stage geometry moved from raw values into `--home-stage-*` aliases.

## Out-Of-Scope Behavior
- Functions, routes, data, information structure and static UI language (unchanged until i18n is organized).

## Acceptance Mapping
- FEAT-0192 checks → rendered light/dark 1440 and 390px captures, six-width overflow measurement, raw-value search, focus check, design-deslop review, Rust/Node/Python suites.

## Open Blockers
- Owner review of the applied study composition (v74–v76).
