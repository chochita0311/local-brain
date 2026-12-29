# Session Constellation Design

The [Design Constitution](../design-constitution.md) owns the host UI and
the Space tokens. [Sessions](../../project/sessions.md#constellation-behavior)
owns the scope, evidence, timestamps, routes and saved Project choices.
This companion retains its historical path so earlier references still work.

## Layout And Interaction

Sessions opens on its paginated list with the recall rail. Keep the
Sessions/Projects switch, source filter and Sync. A single `Constellation`
action in the Sessions toolbar opens a large native modal dialog over the
list. Use the app theme for its frame, the visible counts, Project menu,
zoom controls, close action and inspector. Keep first-use setup and its
recovery page in sole control when setup is active.

- The field and date strip share a dark Space ground. Use the Graph Atlas
  constellation treatment for discrete data marks, thin links and labels on
  dotted leaders. Each star is one actual Session. No decoration can look
  like a Session or an edge. Tint each core toward white, surround it with
  near and shared colored light, and scale the halo with crowding and zoom.
  Keep a bright core at overview scale. Adjust the overlap of neighboring
  halos continuously in screen space. Bringing a distant star into view
  must not dim the rest of the field.
  Continuous distant light follows the camera more slowly than the stars.
  Depth cues modulate this light and the contrast of points and links,
  keeping labels readable. There is no idle animation.
- Partition the field by launch folder. Allocate more room to larger groups.
  Within a folder, use stable branch positions, local repulsion and short
  springs for supported links. Order deterministically. Focus, hover, search
  and camera movement preserve these positions. A changed set of visible
  projects, geometry settings or viewport can recompose the field. Free
  displacements follow the recomputed home. Fixed positions stay anchored
  relative to the field. The camera projects both.
- Use the same branch key and color in the field, inspector and date strip.
  The palette may repeat. Pair marks with branch names and folder paths so
  color alone never establishes identity. Exact `HEAD` and missing branches
  share the unassigned group within their folder. Proximity is only layout.
- Larger points have more connections. A thin ring and `Pinned` text mark a
  pinned Session. A diamond marks a pinned position in this view. Gold
  identifies selection. Other stars keep their branch colors along the
  cyan path. Default to arrows on inspection, with always and off choices.
  Show neutral, undirected associations on inspection. Match the legend
  to the available links and arrow setting. A faint surrounding field
  maintains orientation. Limit background links. At overview scale give
  priority to folder headings with enough visible parent names to distinguish
  duplicates. Abbreviate the parent and leaf separately. If several labels
  still coincide, keep the differing parts of those paths as space permits.
  For a single folder use branch headings. On selection prefer the inspected
  Session and direct neighbors. Keep exact access through the inspector at
  any zoom.
- The overview shows latest observations in date bins, bounded by the first
  and last dated Sessions. Selecting a branch or path offers a compact
  summary of its activity. Expand it to browse by last recorded activity,
  including undated entries last. Keep the field geometry and camera
  unchanged. Page long strips around the current stop. Parallel arms can
  interleave. Dates encode observations only. Use the configured local
  time zone.

## Finding A Continuation

The Explore inspector offers `Branches`, `Sessions` and `Splits`. The last is
a subset of Sessions with at least two direct outgoing flows. Count the
candidates on each such row, including same-branch continuations. Exclude
undirected associations. Search titles, branch names and project names or
display paths within the visible subset. Keep the tab counts, highlighted
starting points and activity bins consistent. Open the complete path from
a match even when some stops did not match the query. Group identical branch
names separately for each project. Show a distinguishing project name and
latest observation. Keep all members accessible in batches of 50. Enter
chooses the first match. Offer a way to clear a query or leave an empty
Splits view. Keep unconnected and undated records available under Sessions.

Select a project heading to focus its folder temporarily. Offer
`All visible projects` to leave that scope. Use branch headings inside
that folder. Selecting a branch heading opens its branch list. Neither
changes the visible projects or chooses a representative Session.

Selecting a point, Session label, stop or Session row opens the same inspector.
Show the title, branch, project, pin status and latest observation once. Keep
the full path, provider, profile and observation bounds under `Details`. `Observed activity`
requests individual times on demand. `Previous`, `Possible next` and
`Related` pair each neighbor with a short reason and expandable evidence.
Explain ordering separately from the evidence for similarity. Prefer
explicit handoffs, then more recent observations.
Where a request resolves a cut-off name, show `Same identifier` and the
visible prefix. Explain the check on expansion. Keep the omitted suffix
private and count the identifier once.

Keep the branch, date and collapsed Details together above the actions.
When a link identifies an original question, offer a direct reader link
in its evidence. Visiting a Session from a neighbor or a path step makes
`Open question` the first action if a local message is known. Keep
`Open session` and the existing map controls accessible. An unanchored
visit remains a way to inspect all the Session's questions and neighbors.
When opening a question in a conversation with several questions, match
the indicated message to the selected entry in Questions, including
after a paging retry. A lone question opens without a jump list. Keep the question
visible with a still outline when motion is reduced. Scrolling on
returns the selection to the reading position.

Offer `Compare` with the number of immediate candidates only at a split.
Keep the complete starting title, branch, date and next candidates together.
Set aside search, earlier and undirected neighbors and record details until
`Done`. In wide, shallow windows give the inspector more width. Keep
candidates in one column and hold the field width steady across modes.
On narrow screens use the available height for comparison. `Adjust`
brings the map back. Following a candidate or stop offers `Back to split`.
Restore the exact occurrence of a shared stop within its original route,
open disclosures and scroll position, including after a Session detail visit.
Preserve partially visible titles at the reading position. Following a date
from an arm keeps that arm as the return point. If a date was selected
directly from a split, return focus to its button on the strip.
When restoring the top of an arm, offer immediate keyboard access to
`Back to split` if focus is still on the dialog's default close control.
Respect a deeper reading position and any focus moved during loading.

Walk backward and forward separately. Never switch directions at a fork
or join. Under each immediate continuation show its reachable ends by
latest observation, three at a time. Omit a duplicate when that neighbor
is itself the end. Show a changed branch and how many further links it
takes to reach an end. Expand to inspect the intermediate Sessions and
select any stop. For a join, keep one shortest route per arm to each end.
Mark a shared destination on each arm as `Shared session`, including an
immediate terminal. A shared conversation can contain different work.
Expand the route for `Open matching question` where known. Distinguish
the arm in the accessible name. Preserve the chosen occurrence on return.

Follow the [compatible turns](../../project/sessions.md#matching-questions)
in both directions. Visit a Session once per arm unless the permitted
turns depend on the arrival, then visit each distinct arrival once.
Never cross back through the selected Session. A cycle alone has no
endpoint. Put incompatible neighbors and separate arrival questions
under `Other questions`. Keep them off the active path, including the
cyan arrows, dates, comparison count and Focus path. On a dated stop
keep a unique approach if one exists. Do not guess at a join.
When an arrival has no supported continuation, explain that the path
has no later match. The original conversation determines where to resume.

## Manipulating The Field

Hover previews a Session or names the group under a heading. A short click
or tap chooses a point, Session label or named group. Repeating the
selection or clicking empty space clears it.
A drag never activates the item under the release point. Keep the textual
route to every Session and relation usable independently of the canvas.
If the canvas is unavailable, keep comparison and its exit available and
preserve the last saved camera while reading.

- Drag empty space to pan. With the canvas focused, use arrows, plus,
  minus and zero. `Focus path`, `Focus branch` and `Locate` frame the
  selection. `Fit` frames the field at its current orientation.
- Keep `Reset layout` beside `Fit`. Restore original forces, grouping,
  depth, spread, positions including hidden and fixed ones, orientation
  and framing. Preserve appearance, device settings, search, Session
  selection, reading position, list pins and Project choices. Offer
  one `Undo reset` in the current view until a new layout or camera change,
  scope change, reload or close. A cancelled drag does not consume undo.
- Shift-drag or select `Orbit` to rotate in 3D. Choose `Roll` or use
  Shift + Alt on empty space to rotate in the viewing plane. Arrow keys
  on either rotation control turn 12 degrees. A quarter turn uses 90
  degrees clockwise, reversed with Shift. `Front` resets orientation and
  fits the field while retaining placements. Hit testing, labels, links,
  dragging and focus use the same projected centers.
- `Elastic` moves the grabbed point directly. Pull reaches at most three
  links, accounting for tension, slack, group, distance, mass, damping and
  a travel limit. Zero pull limit leaves neighbors still. `Move group` or
  Alt-drag on a star carries free group members together. Cross-group
  motion is transient. Fixed neighbors stay put. Groups derive from
  distinct linked neighbors per folder with adjustable resolution.
- `Pin` fixes a dragged position. A selected star can be fixed and moved
  with Shift + arrows on the canvas outside rotation mode. Shift + Delete,
  Shift + double-click or `Release position` clears an individual placement.
  `Release all` frees fixed positions. `Reset positions` clears all placements.
  These controls leave Session pins intact.
- A mouse wheel zooms around the pointer. A trackpad pans on two axes
  and pinches to zoom. Support explicit device choice, automatic burst
  detection, zoom sensitivity, Command or Control + wheel and touch pinch.
  A second finger abandons a pending pull. Interruptions cancel uncommitted
  drags. With reduced motion, apply the end state without spring frames
  and hold distant light still.
- Keep the direct controls above the figure. `Adjust` shares the inspector
  pane with `Explore`. Preserve the explorer position while adjusting.
  Balanced, Islands, Trace and Quiet change visual settings while keeping
  the input device, zoom speed and drag mode. Expose forces, grouping,
  shortest-link depth, arrows, stroke, light, names and dot sizes. Disable
  dependent controls when inapplicable. `Reset controls` restores defaults
  independently of placement. No control creates or removes evidence.
- Open the drag mode, depth axis, arrows and input choices below the
  triggering button. Inset the chevron from the edge. Keep the selected
  option checked and distinguish it from the highlighted option.
  Scroll the settings pane to make room. Scroll a short list internally
  when needed. Arrow keys, Home, End and typing move the highlight.
  Enter, Space, Tab or selecting an option commits it. Escape cancels
  the pending choice and keeps focus on its button.
- For linked groups, `Gather` and `Vertical` are endpoints of a continuous
  spread from the gathered layout to columns ordered by local link distance.
  `Preview` temporarily moves to the opposite arrangement and returns. Stop
  restores the chosen layout. Hide Preview under reduced motion. Keep other
  arrangements directly accessible. A group heading and an ordinary Session
  name use separate controls. Quiet keeps individual names available.
  Disable controls whose parent setting is off.

## Scope And Recovery Details

- In `Projects`, the `All projects` checkbox shows whether all, some or none
  of the projects are visible. Disable it when the scope has no projects.
  Search filters only the menu rows. `All projects` and each row's `Only`
  action apply across the current scope, including rows outside the search.
- Clicking a project's checkbox, path or Session count toggles that project
  once and keeps the menu open. Clicking outside the menu or tabbing to a
  control outside it closes the menu.
  Hiding the selected project clears its inspection.
  `Show all projects` recovers the fully hidden state. Distinguish it from
  an empty inventory, an empty search and a disconnected Session.
- Open the dialog with focus inside. Escape cancels a drag or dismisses an open menu first.
  In the comparison reader Escape returns to the selection. Otherwise
  Close, Escape and a backdrop press return to the list and focus the launcher.
  Detail and its return preserve orientation, expanded evidence, batches
  of paths and stops already requested, and the activity strip's window
  and scroll offset. Keep durable visibility separate
  from the tab's transient camera, controls, placements, selection, search and inspector state.
- Keep the selection usable on preference failures. Show a contextual retry.
  A failed graph load leaves close and retry available. A missing rendering
  context leaves the text route available. Indicate how many visible Sessions
  had indexed passages. A missing index is an ordinary supported condition.
- Stack the field above a scrolling inspector on narrow screens and use
  side-by-side panes in shallow landscape windows when space permits. Enlarge
  touch controls and keep the Project menu within the viewport. Avoid
  document overflow and preserve visible keyboard focus. Reduced motion
  needs no animated equivalent for any field operation.
