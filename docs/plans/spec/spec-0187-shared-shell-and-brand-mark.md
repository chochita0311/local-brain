# SPEC-0187: Shared Shell And Brand Mark

## Metadata
- ID: `spec-0187`
- Status: `approved`
- Run: [run-20261130-265](../run/run-20261130-265-shared-shell-and-brand-mark.md)
- Attempt: 1
- Parent Feature: [FEAT-0187](../feature/feat-0187-shared-shell-and-brand-mark.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Implementation Goal
- The shell uses the D2 inverted-B mark, pixel wordmark and group labels, the 9×9 pixel icon sprite and the tile favicon set in both themes.

## In-Scope Behavior
- `brand_mark` macro in `_shell-icons.html` replaces the LB letter box in the sidebar and settings dialog.
- Icon macro and Terminal icons use `icons/pixel-icons.svg`; the unused Material sprite, license and provenance JSON are removed.
- Favicon SVG, 16/32px PNG, ICO and touch icon; allowlisted binaries.
- Navigation policy names the pixel icon file.

## Acceptance Mapping
- Each FEAT-0187 Pass Or Fail Check maps to the rendered checks and tests recorded in the run.

## Open Blockers
- None.
