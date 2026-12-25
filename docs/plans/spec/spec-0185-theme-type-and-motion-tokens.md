# SPEC-0185: Theme, Type And Motion Tokens

## Metadata
- ID: `spec-0185`
- Status: `approved`
- Run: [run-20261130-263](../run/run-20261130-263-theme-type-and-motion-tokens.md)
- Attempt: 1
- Parent Feature: [FEAT-0185](../feature/feat-0185-theme-type-and-motion-tokens.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend with a settings-contract lane
- Execution Profile: foundation-contract
- Surface Lane: `tokens` (web CSS/templates/assets), `settings` (preferences contract)
- Required Evaluators: contract, design, functional
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Source Set
- [Design Constitution](../../policies/design/design-constitution.md) Sections 5–6 and 12 (token values, dark mapping, theme rule).
- [Common Settings Contract](../../policies/project/desktop-app-and-settings.md#common-settings-contract).

## Implementation Goal
- The CSS token layer carries the constitution's primitive and semantic tokens with a light default, a dark mapping and the System media query, bundled fonts, motion tokens and a prepared pixel icon sprite, and the saved theme reaches the page before first paint.

## In-Scope Behavior
- `apps/web/static/styles.css` token layer generated from the constitution code blocks; component-geometry aliases not in the constitution are kept with their values; retired primitives (`--color-neutral-*`, brand, old green, SF Pro families, radii 12/16/20) are removed.
- `:root[data-theme="dark"]` and `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }` declare the same dark mapping; each sets `color-scheme`.
- `@font-face` for `LB Noto Sans KR`, `LB Neo Dunggeunmo` and `LB D2Coding` from local vendor files, with OFL text and `provenance.json` beside the new font files; `.privacy-allowlist` lists the reviewed binaries and the Neo Dunggeunmo license (contains the author's public contact).
- Settings key `theme` (`system` default, `light`, `dark`), validated; `base.html` renders `data-theme` and `<meta name="color-scheme">` from the saved value; the General settings pane offers System/Light/Dark and applies a saved choice to the open page immediately.
- Navigation text uses a new `--text-navigation` role because navigation now follows the page theme; `--text-inverse` stays for always-dark surfaces.
- `apps/web/static/icons/pixel-icons.svg` provides the 29 shell ids on the 9×9 grid; switching the macro to it belongs to FEAT-0187.

## Out-Of-Scope Behavior
- Screen layout and component shape changes (FEAT-0187 onward), the xterm canvas theme in `crates/runtime/engine/colors.cjs` (FEAT-0189), static UI language.

## Affected Surfaces
- `apps/web/static/styles.css`, `apps/web/templates/base.html`, `apps/web/templates/_settings.html`, `apps/web/static/settings.js`, `apps/web/static/vendor/fonts/`, `apps/web/static/icons/pixel-icons.svg`, `crates/core/src/preferences/mod.rs`, `crates/core/tests/native_preferences.rs`, `.privacy-allowlist`, settings contract doc.

## State And Interaction Contract
- No saved theme or `system`: no `data-theme`; the OS appearance decides. `light`/`dark`: the attribute is rendered server-side, so there is no flash. Saving in Settings updates the attribute in place; a failed save restores the saved value through the existing settings flow.

## Data And Contract Assumptions
- Missing keys in an existing `settings.toml` fall back to defaults, so older files read as `system` without migration.

## Contract Surfaces
- `settings.toml` key `theme`; `/api/settings/preferences` PATCH accepts it; template context `local_preferences().theme`.

## Required Evaluators
- contract (settings key and token layer), design (light/dark rendering), functional (save and apply).

## Acceptance Mapping
- FEAT-0185 token layer → styles.css generation and resolution check; theme selection → preferences + base.html + settings; fonts → vendor files and allowlist; motion tokens → constitution primitives in CSS; pixel sprite → icons file; old screens not broken → rendered light/dark screens.

## Evaluation Focus
- Every `var()` resolves; light and dark renders keep text readable; theme survives reload; existing tests pass.

## Open Blockers
- None.

## Continuity Notes
- `2026-11-30`: created by the primary agent acting as Spec Agent under the owner's instruction to continue the workflow.
