# RUN-263: Theme, Type And Motion Tokens

## Metadata

- ID: `run-20261130-263`
- Status: `passed`
- Feature: [FEAT-0185](../feature/feat-0185-theme-type-and-motion-tokens.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Active Spec: [SPEC-0185](../spec/spec-0185-theme-type-and-motion-tokens.md)
- Surface: frontend with a settings-contract lane
- Execution Profile: foundation-contract
- Required Evaluators: contract, design, functional
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Attempts

1. Built the token layer from the constitution code blocks, the dark mapping and System media query, bundled fonts with OFL and provenance, the `theme` setting, server-rendered `data-theme`, the Settings selector and the pixel icon sprite.
2. Rendered check found light-theme navigation text invisible (navigation now follows the theme but used `--text-inverse`). Added the `--text-navigation` role to the constitution and CSS and moved navigation, tooltip and copy-feedback text to it.

## Verification

- Isolated task-owned server (`lb serve --port 8765`, empty synthetic data roots): light and dark renders of Sessions, Sessions Dashboard and Local Contexts; theme PATCH `dark` renders `data-theme="dark"` and `color-scheme: dark` on the next page; `sepia` is rejected with the settings message.
- Every `var()` across the CSS files resolves except ten names that were already undefined before this run (runtime-set or with fallbacks).
- Tests: Rust workspace 434 passed, 1 failed (`native_atlassian_catalog`, fixture freshness `due` vs `current`, date-dependent and unrelated to this change); preferences 13/13; Python 51/51 (Python 3.14; the system 3.9 lacks `hashlib.file_digest`); Node 85/85.

## Result

Passed with [Eval0179](../evaluation/eval-0179-theme-type-and-motion-tokens.md).
The brand mark is light-on-light in the light theme until FEAT-0187 replaces it.
The xterm canvas keeps its old default theme until FEAT-0189.
