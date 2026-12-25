# SPEC-0194: Sources And Connectors Alignment

## Metadata
- ID: `spec-0194`
- Status: `approved`
- Run: [run-20261201-272](../run/run-20261201-272-sources-and-connectors-alignment.md)
- Attempt: 1
- Parent Feature: [FEAT-0194](../feature/feat-0194-sources-and-connectors-alignment.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Implementation Goal
- Sources, the Atlassian screens, the Google Drive settings tab and Schema follow the Phosphor Desk constitution in both themes and at narrow widths.

## In-Scope Behavior
- The Atlassian hierarchy current scope and selected explorer rows use `--surface-brand-soft` with a green edge and primary text (R1).
- Schema area and table lists mark the current item with `--surface-brand-soft` and the filter edge (R1); Mermaid diagrams take `base` theme variables from the semantic tokens at first render (R7), recorded in the developer guide.
- Shared refinements across families: Korean word-boundary wrapping (`word-break: keep-all`, R3) and the shell-owned narrow navigation reveal (R4); constitution, change history (v72) and owner docs updated in the same turn.
- Home stage geometry moved from raw values into `--home-stage-*` aliases.

## Out-Of-Scope Behavior
- Functions, routes, data, information structure and static UI language (unchanged until i18n is organized).

## Acceptance Mapping
- FEAT-0194 checks → rendered light/dark 1440 and 390px captures, six-width overflow measurement, raw-value search, focus check, design-deslop review, Rust/Node/Python suites.

## Open Blockers
- Owner review of the applied study composition (v74–v76).
