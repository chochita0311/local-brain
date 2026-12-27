# SPEC-0198: Constellation Space Controls

## Metadata
- ID: `spec-0198`
- Status: `approved`
- Run: [RUN-278](../run/run-20261227-278-constellation-space-controls.md)
- Attempt: 1
- Parent Feature: [FEAT-0198](../feature/feat-0198-constellation-space-controls.md)
- Parent PRD: [PRD-0033](../prd/prd-0033-session-constellation.md)
- Surface: frontend
- Execution Profile: frontend-product
- Surface Lane: `web`, `docs`
- Required Evaluators: design, functional, ux-heuristic
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Baseline and design plan

The first local draft uses a flat canvas, fixed spring values and conditional
gradients. Every drag pans. The earlier Chart let a point move temporarily.
The owner selected the interactive Graph Atlas Constellation. Use its
Space reader, controls, motion and tuning as the comparison, including
non-default poses. Preserve LocalBrain's modal, branch colors, underlying list
and inspection path. The API and its evidence remain authoritative.

1. Model the same rotation, projection and inverse movement as the reader.
   Restore a front view without moving a user's placements. Compute groups
   within a project using distinct linked neighbors. Distinguish group
   attraction, branch color and evidence. Test long rotations and splitting.
2. Use the reader's settings, presets and interaction rules for regular
   Sessions. Save tab-local presentation separately from durable selections.
   A drag propagates up to three hops with mass, tension, slack, travel
   limits and damping. Move group carries free members. Pin affects one
   position. Verify release, cancellation, reset and zero pull.
3. Keep the direct controls beside the figure and Adjust beside the
   inspector. Layer colored light under bright points, attenuate crowded
   paths, and project labels, hit targets and focus through the same camera.
   Handle keyboard, pointer, mode and wheel input explicitly. Respect
   reduced motion. Inspect initial, rotated and adjusted views in both app
   themes and at narrow widths.
4. Exercise detail return, reopening, filters, failure and the original
   navigation checks. Update the owning guides and review against the source
   independently. No point motion, lighting or grouping can infer a new edge.

Scope remains the Session reader. Graph Atlas's unrelated diagram formats and
special event-only projections do not apply to this inventory.
