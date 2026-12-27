# EVAL-0194: Constellation Space Controls

## Metadata

- ID: `eval-0194`
- Status: `complete`
- Evaluator Type: `functional`, `design`, `ux-heuristic`
- Result: `PASS`
- Run: [RUN-278](../run/run-20261227-278-constellation-space-controls.md)
- Attempt: 1
- Feature: [FEAT-0198](../feature/feat-0198-constellation-space-controls.md)
- Spec: [SPEC-0198](../spec/spec-0198-constellation-space-controls.md)
- Execution Profile: frontend-product
- Surface Lane: `web`, `docs`
- Evidence Coverage: `complete`
- Created: `2026-12-27`

## Scope and result

The primary verified the regular Session web reader and its guides. The
comparison was the interactive Graph Atlas Space constellation. The launch
folder partition, branch colors, project and branch headings, evidence
inspector and time strip belong to LocalBrain. A computed movement group
can span branches within one project. No point represents an event or a
subsession. The specialized event-only projections and other Atlas diagram
types are outside this feature.

| Criterion | Observed behavior |
| --- | --- |
| 1. Light and depth | Compared rendered reference and app overviews, selected paths, tilted and planar views, different light levels and the two host themes. Bright tinted cores, overlapping light and the continuous distant field remain distinct from the marks. Selected paths retain cyan, the selection retains gold and its text route stays accessible. Inspected 5, 84 and 3,400 synthetic Sessions. |
| 2. Adjust | Compared the endpoints and midpoint of the vertical spread. Finished and stopped previews returned the initial canvas pixels. Checked all four presets, independent name and glow controls, device choice, keyboard slider steps and reset. The default branch and project overview now also includes individual Session titles. |
| 3. Elastic placement | On an 84-point four-project fixture, pulling the same star moved four points at the default limit and one at zero. Alt-drag displaced the free members equally. A pinned position survived retuning. Shift + double-click, Shift + Delete, Release position, Release all and Reset positions operated only on the display. Esc, blur, touch cancellation and a second finger discarded pending pulls. |
| 4. Camera and input | Checked Shift-drag orbit and picking on the rotated drawing, Roll, Shift + Alt on empty space, a 12-degree step, 90 degrees, reverse, Front, zoom, Fit, a mouse wheel, two-axis scroll, modified wheel, pinch and touch Orbit. A deliberately enlarged point remained interactive near its rim. A drag on a star with Alt takes priority over plane rotation. |
| 5. Navigation | A selected Session with a pin, changed forces and light, a rotated camera and 125% zoom returned with the same saved view after detail Back and reopening. Hiding and restoring a project retained placements. Interrupting a turn with an inventory refresh retained only the committed pose. Earlier branch, join, search, page, checkbox, error and keyboard checks still passed. |

## Verification

- Ran the checkout `lb` web launcher with isolated data and browser profiles.
  The navigation suite passed 104 checks. The trial delivery suite passed
  94 including initial setup and background synchronization. The native HTTP
  suite passed 23 and all 51 repository Python tests passed. Both localized
  Session help routes rendered the new guidance.
- All 16 Constellation Node tests passed. The comparison against the
  installed reference matched 21 common numeric control definitions,
  96 preset values, 140 each of rotation, projection, inverse displacement
  and distance-ink calculations, 756 pull target cases and 144 each of
  wheel intent and sensitivity. These are numerical witnesses for shared
  behavior. The app uses a separate canvas and project-specific layout.
- Additional isolated browser checks exercised specific pointer sequences
  and recovery. Inspected the narrow and landscape states at 320×568,
  320×640, 390×844, 568×320 and 720×390 and a 1440×900 desktop. A sweep of
  15 viewport sizes found no horizontal overflow in the modal, controls
  or panel. With reduced motion, the first settled frame and the later
  frame matched. Preview was hidden and direct turning remained available.
  The [repair record](../fix/fix-0146-constellation-space-controls.md)
  describes the failed intermediate observations and their recovery.

## Review and boundaries

The size of the gesture and drawing replacement, its multiple browser
consumers and the original omission warranted a fresh independent challenge.
The primary retained authority and integration. An evidence scout read
the original interaction tests. A separate `review_challenger` received
no conversation history, author rationale or favored findings. It read
frozen trees, manifests, reference reader assets, code, consumers, contracts,
tests and applicable validation results. The initial static review raised
four candidates, documented in the repair record from ordinary group
formation through interrupted orbit. The primary confirmed and fixed all
four. The second pass confirmed those source changes and found the reset
interaction. The primary reproduced it in a browser and tested the actual
post-reset drag. The last pass covered the three changed files and confirmed
that reset and ordinary sliders now take different paths. All five findings
were supported and fixed. Keeping project and branch headings is intentional.

All source trees used the same parent revision
`9ecc8b86f40ae19d0547aba3a69cf8e301f93483` with local edits. Full path and
content manifests included application, test and policy files. Planning
history stayed at the baseline in these inputs. The four manifest SHA-256
identities follow in comparison order.

1. `1588675408825ab3aaa67ca48945c1f67021b87b70b974e60e10ba325bfbdf4e`
2. `d9f128b421fea6ed14ffc43a24e6e88ce920123edf269d1f22684c9f0a4cc17b`
3. `8d4927bffe6ca25936e86f63d0ad907e5e508113f50bf7e1052f615394af3386`
4. `3448592ca016a87d60ec955f4d06e3cf31c2a77a9ab584052ae8f9614683bdb1`

The challenger was restricted to read-only inspection by instruction and
used the same machine, lineage and validation data as the primary. No
separate OS sandbox or independent runtime dataset is claimed. One scout
turn and three static review turns fit the runtime's seven concurrent slots
including the primary and its 2026-12-27 16:49:07 UTC deadline. Each
follow-up had changed evidence. No interrupted or outstanding review,
limit stop or extension occurred. More than 22 hours remained for closeout.
Internal scheduling and hidden quotas were unobserved.

The web checks support the approved scope. Chrome emulation exercised touch,
wheel and reduced motion. Physical trackpads, iOS and native WebKit were not
tested. This run made no changes to inference or backend data. Relevance to
real work remains a separate owner judgment. The interactive personal server
was left running on its prior build.
