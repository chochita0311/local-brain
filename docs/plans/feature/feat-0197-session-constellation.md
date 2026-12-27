# FEAT-0197: Session Constellation

## Metadata

- ID: `feat-0197`
- Status: `passed`
- Type: `product`
- Surface: `fullstack`
- Execution Profile: `fullstack-product`
- Required Evaluators: `contract`, `functional`, `design`, `ux-heuristic`
- Parent PRD: [PRD-0033](../prd/prd-0033-session-constellation.md)
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Owner boundary and acceptance

The owner chose the reviewed Sessions explorer and asked to proceed, with
project-local branch evidence. It replaces the inventory Chart only.

1. One List entry action opens and closes a Space constellation. The Projects
   tab, list interactions and existing filters retain their scope.
2. Every scoped primary work Session is reachable, regardless of age, page,
   missing time, pin, branch, search preparation or links. No hidden or
   ineligible Session can provide a shortcut.
3. Find a branch and follow supported earlier and later Sessions across a
   months-long gap. A named branch can strengthen a match. Arbitrary neighbors
   in time, a generic shared reference and unrelated work must stay separate.
   Offer actual reasons, temporal reading and a plain detail destination.
4. Independently limit candidate work, comparison work and overview clutter.
   Preserve exact access on a busy graph. Handle loading, no matches, all
   hidden, partial evidence, failed requests and restoration explicitly.
5. Retain project choices by scope, restore the selection and viewport on
   detail return, and preserve the original list page, position and focus on
   close. Support legacy Chart links, keyboard, touch and reduced motion.

## Delivery lanes and checks

| Order and owner | Scope and dependency | Exit evidence |
| --- | --- | --- |
| 1. Builder, contract/data | Existing Session and search contracts under crates/core. Scoped deterministic relationships and bounded inputs. | Contract and functional tests on synthetic histories including isolation, forks, joins and absent vectors |
| 2. Builder, backend | apps/api reads lane 1 and preserves existing preference and detail scope. | Contract evaluator checks JSON, desktop admission, URLs and missing/invalid state |
| 3. Builder, frontend and integration | apps/web consumes lane 2 in the inventory, dialog and detail round trip. | Design, functional and UX review through the launcher at wide, compact and narrow widths |
| 4. Builder, docs | Update the owning product, design and bilingual guide rules with verified behavior. | Contract and navigation checks for migrated consumers |

No ingestion, source, organizational or database schema changes are needed.
The UI may expose computed relationships only as a reading aid. The previous
Chart layout and the dropdown disappear together once the replacement is
verified. Keep ordinary links usable on enhancement failure.

## Harness trace

- Active spec: [SPEC-0197](../spec/spec-0197-session-constellation.md)
- Active run: [RUN-277](../run/run-20261227-277-session-constellation.md)
- 2026-12-27 — One project-scoped exploration feature selected in the reviewed plan.
- 2026-12-27 — [EVAL-0193](../evaluation/eval-0193-session-constellation.md)
  passed the scoped web checks after [FIX-0145](../fix/fix-0145-session-constellation.md).
  Real-world relevance remains for owner review.
