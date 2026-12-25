# SPEC-0196: Home Route And Learning Dashboard Package

## Metadata
- ID: `spec-0196`
- Status: `approved`
- Run: [run-20261130-264](../run/run-20261130-264-home-route-and-learning-dashboard-package.md)
- Attempt: 1
- Parent Feature: [FEAT-0196](../feature/feat-0196-home-route-and-learning-dashboard-package.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: fullstack
- Execution Profile: fullstack-product
- Surface Lane: `api`, `web`
- Required Evaluators: contract, functional
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Implementation Goal
- `/` belongs to a Home module; today's learning dashboard is `/learning/today` inside the learning module; screen content and behavior are unchanged.

## In-Scope Behavior
- New `apps/api/src/routes/home.rs` owns `GET /`: desktop edition redirects to the saved startup screen or onboarding (the previous `/` behavior); web edition redirects (303) to `/learning/today`.
- `learning.rs` serves the former `/` dashboard as `today` at `/learning/today`; the read-from-home redirect targets `/learning/today#today-title`.
- `settings.rs` no longer owns `/`.
- Sidebar Dashboard and learning back links point to `/learning/today`; the brand mark keeps `/` (Home).
- `/desktop/start` keeps owning the app-launch startup screen.

## Out-Of-Scope Behavior
- The Home screen itself (FEAT-0188), visual changes.

## Contract Surfaces
- Routes `/` and `/learning/today`; desktop startup is unchanged.

## Acceptance Mapping
- FEAT-0196 checks → HTTP test (303 to `/learning/today`, 200 for the dashboard), browser check of the active Dashboard row, workspace tests.

## Open Blockers
- None.
