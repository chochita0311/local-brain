# FIX-0146: Constellation Space Controls

## Metadata

- ID: `fix-0146`
- Status: `complete`
- Run: [RUN-278](../run/run-20261227-278-constellation-space-controls.md)
- Attempt: 1
- Feature: [FEAT-0198](../feature/feat-0198-constellation-space-controls.md)
- Spec: [SPEC-0198](../spec/spec-0198-constellation-space-controls.md)
- Execution Profile: frontend-product
- Surface Lane: `web`, `docs`
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Findings and repairs

The owner identified missing light and manipulation in the first Session
reader. This follow-up restored the Graph Atlas Space reading controls.
The following supported findings were fixed during this run. See
[EVAL-0194](../evaluation/eval-0194-constellation-space-controls.md) for scope
and verification limits.

| Trigger and consequence | Change | Witness |
| --- | --- | --- |
| Rotating a crowded field into a narrow column saturated the additive halos. At 320px the angle also covered Close. | Scale the glow with projected density, blend translucently, reserve space for the legend and position the angle inside the figure. | Inspect a quarter turn at 320×640 and 720×390, and the large synthetic graph. |
| Similar long branch names and Korean titles hid their distinguishing suffix. | Fit the middle ellipsis to measured width and keep the full title on the stop. Reduce the background link budget at high density. | The label test preserves version and number endings. Inspect the large overview and selection. |
| Ordinary Atlas groups also support vertical spread. Excluding the event-only view had removed those controls too. | Give linked groups column targets within each project, offer Gather, Vertical, an intermediate slider and a reversible Preview. Keep placements separate. | The two-group test preserves membership and neighbors. Both completed and stopped previews restored the original pixels. Reduced motion hides Preview. |
| Quiet suppressed all overview labels. Some controls remained enabled with their parent off. | Give headings and ordinary names separate budgets. Disable dependent sliders. | At 100%, Quiet displayed names. Setting Maximum names to zero changed the drawing. At zero intensity the spread and softness inputs were disabled. |
| A large star could be drawn beyond the old 13px selection radius. Pressing its edge could pan instead. | Test the projected radius before applying the pointer tolerance. | At 170% dot size and enlarged zoom, hover, selection and pin drag all reached the same star 14.5px from its center. |
| A save timer or inventory refresh could capture a partial turn before cancellation. | Snapshot the pre-gesture view during drags. Cancel before collecting the refresh state. | Hold Shift-drag across a debounced save, Escape and an inventory refresh. The committed quaternion and visible angle are restored. |
| Reset controls restored the Elastic menu while leaving Orbit pressed. The next ordinary drag still turned the view. | End rotation on an explicit reset. Keep the active tool during a slider edit. | Compare Pin → Orbit → tension change → Reset controls → drag before and after the repair. The repaired drag kept the front pose and moved four stars. |
