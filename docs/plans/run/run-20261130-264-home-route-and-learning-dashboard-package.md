# RUN-264: Home Route And Learning Dashboard Package

## Metadata

- ID: `run-20261130-264`
- Status: `passed`
- Feature: [FEAT-0196](../feature/feat-0196-home-route-and-learning-dashboard-package.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Active Spec: [SPEC-0196](../spec/spec-0196-home-route-and-learning-dashboard-package.md)
- Surface: fullstack
- Execution Profile: fullstack-product
- Required Evaluators: contract, functional
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Verification

- `localbrain-api` tests 55/55, including the updated root redirect assertion.
- Isolated server: `/` → 303 `/learning/today`; `/learning/today` → 200 with the Dashboard row current.

## Result

Passed with [Eval0180](../evaluation/eval-0180-home-route-and-learning-dashboard-package.md).
