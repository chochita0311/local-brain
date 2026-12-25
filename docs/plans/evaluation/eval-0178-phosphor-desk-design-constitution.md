# EVAL-0178: Phosphor Desk Design Constitution

## Metadata
- ID: `eval-0178`
- Status: `complete`
- Evaluator Type: `contract`, `design`
- Result: `PASS WITH SUGGESTIONS`
- Run: [run-20261130-262](../run/run-20261130-262-phosphor-desk-design-constitution.md)
- Attempt: 2 (after one `FAIL` and a fix pass)
- Feature: [FEAT-0184](../feature/feat-0184-phosphor-desk-design-constitution.md)
- Spec: writing contract [FEAT-0184 Acceptance Contract](../feature/feat-0184-phosphor-desk-design-constitution.md#acceptance-contract)
- Execution Profile: docs-content
- Surface Lane: docs
- Evidence Coverage: `partial`
- Created: `2026-11-30`

## Scope
- Active feature: FEAT-0184
- Active spec: FEAT-0184 Acceptance Contract
- Evaluated build or commit: working tree over `c4c154a`

## Checks
- Mapped every PRD-0032 Confirmed Scope 2–3 decision to a constitution section.
- Searched the constitution, `DESIGN.md` and governance for history narration and transitional wording.
- Scripted token resolution: every `var(--x)` reference resolves to a defined token.
- Recomputed WCAG contrast for more than 30 foreground/background pairs.
- Searched sections 7–16 for rules that still assume the old system.

## Evidence
- Environment: source inspection by a fresh-context evaluator plus scripted checks.
- Decision map: all decisions present after the fix pass; English static UI is deliberately deferred and read-position markers deliberately absent.
- Contrast: all quoted values matched within rounding (for example light text 15.0/8.2/5.3, control boundary 3.19, dark text 13.8/8.3/5.4, stage ink 10.3, primary action 18.8/18.2).

## Evidence Gaps
- No rendered check; the product CSS adopts the tokens in FEAT-0185. Not blocking for a docs-content constitution.
- `design-evaluation.md` was not reviewed; font and license files are added in FEAT-0185.

## Findings
- Fixed in run: stage symbol roles, status-bar content, session-reading input surface, font license notice, replaced-rule list, header height, motion use sites, brand/success rule, System declaration rule, stage accent list, narrow header, wide breakpoint token, live-state signal rule, Overview row, light-only wording, `DESIGN.md` dates.
- Remaining (pre-existing, non-blocking): undefined `--settings-select-width`, `--settings-width`, `--settings-height`; missing spaces before numbers in older prose.

## Regression Notes
- Semantic role names are unchanged, so existing component CSS keeps resolving.

## Route
- Accept FEAT-0184. Continue with FEAT-0185.
