# FIX-0148: Constellation Branch Comparison

## Metadata

- ID: `fix-0148`
- Status: `complete`
- Run: [RUN-280](../run/run-20261227-280-constellation-branch-comparison.md)
- Attempt: 1
- Feature: [FEAT-0200](../feature/feat-0200-constellation-branch-comparison.md)
- Spec: [SPEC-0200](../spec/spec-0200-constellation-branch-comparison.md)
- Execution Profile: fullstack-product
- Surface Lane: `contract`, `backend`, `frontend`, `integration`, `docs`
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Findings and repairs

These findings were supported in the observed cases. Their fixes were
re-evaluated in [EVAL-0196](../evaluation/eval-0196-constellation-branch-comparison.md).

| Trigger and effect | Correction | Evidence |
| --- | --- | --- |
| An interrupted status write left the old fixed scratch name occupied. The next locked preparation failed with `UNOWNED_OUTPUT`. | Give each JSON write a unique sibling. Keep the writer and settings locks, exclusive creation, private modes, ownership and inode checks, and atomic publication. Leave foreign scratch alone. | The native regression failed before the change. It now reuses the committed generation and preserves the old file. A symlink at the destination still fails. Interrupted settings writes preserve revision checks and unrelated fields. |
| A user who forgot a title had to inspect individual Sessions to find a split. Selecting a folder or branch caption could open its representative star. | Derive Splits from outgoing flow counts in the visible catalog. Route caption hits to the named group and point hits to the Session. Keep temporary scope separate from project preferences. | The browser opened painted project and branch labels with no preference write. Filtering the starting points kept nonmatching paths reachable. |
| A shared destination looked like separate work. Returning from the original could lose which occurrence the reader had followed. | Mark ends reached through distinct first steps. Key each stop by arm, end and Session. Remember the split, comparison, disclosures and position during a visit. Invalidate hidden selections. | Reading the second occurrence of the shared end and returning restored both expanded routes, the evidence, scroll position and focus on that occurrence. Hiding the active project cleared the return point. |
| A narrow reader ran out of room before the second candidate. | Offer comparison at a split. Keep the full title and next steps together. On small screens give the reader the map area and compact the header until the reader leaves comparison or opens Adjust. | With the same synthetic titles at 320×568 the initial comparison showed one full candidate title. Both fit after compacting the header. Long titles still wrap and can require scrolling. |
| A restored comparison lost Done and reset zoom when the browser could not initialize the canvas. | Hide only the unavailable field controls and retain the saved camera while the text reader operates. | Forcing a null context reproduced missing Done and 100% zoom. The reader can now exit, open the original and restore 125% when drawing returns. |
| A visit through the date strip skipped or cleared the return to the split. | Pass the date button to the same navigation action as an arm. Remember which button was selected directly. Preserve an existing arm through a detour. | Both 2 → date 5 and Compare 2 → 4 → date 5 originally returned to the results list. After visiting detail, both now return to 2 with its disclosure and the original date or arm focused. |
| The selected row could start above the viewport. Restoring it with a nonnegative offset jumped to its top. | Keep the saved offset while the row intersects the viewport. Reposition a fully offscreen row on resize. | At 320×568 after a 500-character shared stop and a detail visit, scroll 1043 previously became 1034. Both measurements are now 1043 with the second occurrence focused. |
| Reimporting an anchor on a new branch moved the reader to an unrelated group. | Resolve temporary scope by launch folder and grouping by folder and branch. Validate keys after refresh. Older tab records can only resolve a numeric representative against the current catalog. | The importer updates the existing Session on conflict. With the same ID moved to `feature/later`, the old reader switched there. The corrected projection kept the remaining `main` members. A separate catalog test moves a member between folders. |
| Narrowing the window while reading left the chosen date focused outside the visible strip. | Let browser focus reveal the date after restoring the saved strip. Keep automatic scrolling suppressed for the inspector row whose offset was already restored. | On a 1440 to 390 pixel change the fourth button began 553 pixels into a 390-pixel strip. After the fix it began at 195 and its center was reachable. The reverse change and both same-size controls also passed. |
| Returning to the top of a candidate after reading the original left keyboard focus on Close. | Focus Back to split when the reader returns to the top and focus is still on the default close control. Preserve a deeper scroll position or a newer focus choice. | The same keyboard route needed 11 Tab presses to reach Back to split before the change and none after it at three sizes. The short phone case retained a scrolled candidate. |
| A wide, shallow window left long branch names and reasons below the first screen. | Give the single-column inspector more width at an aspect ratio of at least 2 to 1 from 1100 CSS pixels wide. Hold that width across view changes. | In the synthetic 1715×638 case the complete starting point and two candidate summaries fit for 51 of 64 splits, up from 40. Two columns fit 52 but wrapped long names and fit fewer pairs of titles. The native example retained the field width when leaving comparison. |
