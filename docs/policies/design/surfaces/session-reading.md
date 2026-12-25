# Session Reading Design

This is the durable Session/Subsession reading companion of the [Design Constitution](../design-constitution.md).
[Sessions](../../project/sessions.md) owns source identity, normalized conversation
and direct-reference eligibility. This file owns the reader's composition: its
frame, location line and title, the metadata strip (the info strip), the Subsession
list, conversation roles, runs and completion appearance, and the rail.

## Metadata And Conversation

- Session detail places the source-native identifier in the first metadata-strip
  cell under **Session ID**. Mono text shows at least eight characters, extending
  on collisions with different stored IDs; shorter IDs remain complete. Full
  values remain available through a hover tooltip and an accessible focus
  description; the adjacent ghost button copies the complete ID.
- The copy button uses one custom tooltip for hover/focus explanation and
  `Copied!` confirmation, with no native `title` tooltip. Pointer hover
  uses a short entry delay; keyboard focus also exposes the explanation.
  Both messages stay centered on the button rather than following pointer
  movement. The tooltip stays outside the clipped metadata frame, within
  horizontal viewport bounds, and flips above only when space below is
  insufficient.
- A successful clipboard write starts a two-second copied state: the glyph is
  a success check and the tooltip says `Copied!`. Leaving or blurring the
  button hides the tooltip without cancelling that state; reentry before its
  deadline still shows `Copied!`. At the deadline the glyph and accessible
  label reset together, and a still-hovered/focused button returns to its copy
  explanation. Repeated successful copying restarts the deadline without
  flashing the idle glyph. Escape, scrolling and resize dismiss the tooltip
  without resetting the copied state; Escape remains dismissed until a new
  entry, focus or copy action. Control geometry and surrounding metadata stay
  stable. Only copy outcomes receive live announcements, and no copy outcome
  uses the footer toast. Failure retains the idle glyph, exposes and selects
  the full value for manual copying, and uses the same anchored recovery
  message for up to five seconds.
- The Session metadata strip reads, under English labels, **Session ID**,
  **Last activity**, **Questions**, **Events**, **Source** and **Path**. The strip
  is one filled band (`--surface-default`) with no rule between its facts. From
  560px of the strip's own width the six facts share one row: each column is as
  wide as its content, as the Sessions list's tracks are sized to what they hold,
  and the room left is spread evenly between them, so the first fact starts at the
  band's padding and the last ends at it (the six need about 510px with an
  eight-character ID). Narrower strips set three facts a row and narrow viewports
  two, with touch-height values. The band's padding is `--space-control-gap` above
  and below and `--space-card` at the sides, and each value line is the minimum
  target height (`--control-target-min`), so the copy control adds no height.
  Source cues, shell, conversation frames and reading width retain their roles.

- Session and Subsession conversation cards distinguish user-authored inputs
  with the `--surface-conversation-input` gray surface, a green inset left accent
  (`--elevation-conversation-input`) and a bolder speaker name. Assistant messages normalized to `final_answer` from explicit
  source completion signals receive a neutral perimeter frame: one
  `--border-section` rule at `--radius-card`, with no second inset outline. Phase adds no visible label, badge or
  status copy and conveys no task-success state. Commentary and unmarked
  assistant messages read as plain text without a card in the reader (study messages). Speaker/source and
  time labels, message order, reading width and responsive flow stay consistent;
  frame geometry as well as color distinguishes the two emphasized roles.

## Reader Composition

- The Session reader follows the Phosphor Desk study. Return links (with a pixel
  chevron) sit on one line with the actions, which end at the frame's right edge,
  above the rail's track whether or not the Session has a rail. The workflow
  link is a quiet outlined control at `--control-toolbar-height` with a 9px pixel
  glyph; the pin is the lists' 18px pixel pin glyph in a 28px button (40px at the
  narrow breakpoint), named `Pin` or `Unpin` with its pressed state and
  tooltip, its head filled when pinned. A pixel location line precedes the title:
  the same provider cue as the Sessions and Pinned lists (its source name in text
  for assistive technology), the recorded path, then the branch after the 9px
  branch glyph, all on one text baseline. A glyph rather than a slash separates
  path and branch, since both contain slashes. No meta line follows the title.
  Under the strip's **Source** label the original presence is one English word,
  `Available`, `Missing` (warning) or `Unverified`; beside it **Path** reads
  `Available` or `Missing` (warning) in the same vocabulary, so the two presences
  are read side by side. The Source word has no tooltip of its own: when LocalBrain
  last looked is text for assistive technology, and when there is a reason for the
  state, the shared tooltip shows that reason on hover. The metadata strip sits between a
  `--border-section` top hairline and a `--border-subtle` bottom hairline, and its
  values use mono.
- Each message shows its speaker and time on one baseline above its message box;
  turns are divided by subtle hairlines instead of a timeline rail. Consecutive
  messages from one speaker in the same role within the same minute read as one run
  (a person's message and an agent's message never share one):
  the first shows the header, the rest hide theirs from view (assistive technology
  still reads each) and follow without a hairline, `--space-row-block` (12px) apart.
  Messages loaded later join runs by the same rule. The role frames
  above apply to the message box. Message text reads at `--type-conversation-size`
  (13px, the macOS default text size) on `--type-line-conversation` (1.7) and fills
  its message box: the reading column is the measure, at its widest about 58 Hangul
  widths a line inside a final answer's frame (49 at a 1280px window with the
  navigation open), so no frame is wider than its text; code blocks,
  tables and embeds share that width. Paragraphs and lists keep a compact
  rhythm (0.7em after a block, 0.2em between items) while the message's own padding
  sets its edges: its first block keeps no top margin and its last no bottom margin,
  so a one-line message sits centred in its frame and the hairline after a message
  is as far from it as from the next header; headings inside a message are
  semibold at `--type-title-size` (h1, h2) or the message size (h3–h6); inline code
  is a quiet tint of the text color that wraps cleanly onto the next line and keeps
  slim side padding, so a Korean particle after it stays close; quotes are
  a plain `--border-section` rule with secondary text. The time is mono at
  label size: the first message and the first message of each later local day show
  the date and clock time, the others the clock time only with the full stamp in the
  shared tooltip. Messages fetched as the reader nears the end follow the same rule.
- The metadata strip's labels read at label size in `--text-tertiary` and its
  values at body-small size.
- A Session's Subsessions read like Sessions rows under one `--border-section`
  rule: the title (13px semibold) over its mono 12px ID and, when the original is
  not present, `Source missing` or `Source unverified`, then the question and
  event counts as number then unit (`1 question`, `4 events`: mono numbers,
  UI-face units) and a mono 16-character time in four fixed tracks (title, questions,
  events, time) on one baseline; a long title ends with an ellipsis instead of
  pushing the counts. A
  provider cue precedes the title only when the Subsession came from another source
  than the Session. Pointing at a row draws its title's underline. The heading is
  16px semibold with its count beside it in mono. Past three Subsessions the list
  shows its first three rows whole, or two where three would take more than half
  the window, and scrolls within itself; its own `--border-subtle` bottom hairline
  takes the place of the last shown row's, so the edge never doubles. At either
  end the wheel goes on to scroll the page. Without script the whole list shows.
- The reader takes the Sessions list's frame: a fluid column beside a
  `--layout-side-width` (260px) rail, `--space-layout-gap` (32px) apart, so the
  conversation lines up with the list and the rail with **Pinned Sessions** at every
  width (792px and 260px at their widest). Below the 920px layout the rail stacks
  above the conversation and the reader spans the page. Without a rail (a
  Subsession, including one read on request from its original, or a short Session
  without related materials) the column keeps the same position over an empty rail
  track, so moving between a Session and its Subsession does not shift the text.
  The return links and actions share the top line across the column and the rail
  track, while the location line, title and metadata strip keep the column's width.
  A title that is a pasted URL wraps inside the column. A title longer than two
  lines (most often a first message standing in for a missing title) shows two lines and an ellipsis, with the full title in the shared
  tooltip; its edit field wraps like the title and shows the whole title. The
  rail starts level with the metadata strip, so their top rules meet one line.
- A sticky rail holds **Questions** when a conversation has two or more user
  messages and **References**, its related materials. When both exist they are two tabs
  over one panel (form-archive tab strip): every Session opens on
  **Questions**, arrow keys, Home and End switch tabs, and without script both
  lists stay visible in order. The question count sits on its label's text
  baseline. Pointing at a tab, a question or a related material changes only its
  text (a material's name strengthens and where it lives steps up from tertiary,
  with no fill or underline); the current question keeps the brand-soft fill. Each entry shows the local
  clock time and the first line of the question and links to that message, which
  lands below the sticky header. The question being read carries
  `aria-current="location"` with the brand-soft current-item treatment; the list
  scrolls inside the rail to keep it visible and never moves the page. A question
  chosen in the list stays current while the page travels to it and until the
  reader scrolls on, so a short question closely followed by the next keeps the
  mark. At the end of the page the last question in view is current. Either tab's
  list scrolls inside the rail, and the rail always ends on screen: beside the
  title it is as tall as the room below it, once stuck under the header it takes
  the view's height, so the latest question and the last material are reachable
  without scrolling the page. Below the 920px layout the rail stacks above the
  conversation with a bounded list. Past ten references, a `Find in references`
  field heads the References list outside its scroll and narrows it as the reader
  types; the [Sessions contract](../../project/sessions.md) owns its matching.
- In a Session longer than four screens, once the reader is a screen and a half in, a labelled **Top** command
  (pixel up-arrow glyph, accessible name "Back to top") appears at the lower right.
  It returns to the start and moves focus to the main content; browser Back still
  leaves the page. Where it shares the rail's column, the rail ends above it.
- A long conversation opens with its first 40 messages and loads the rest right
  after, 40 at a time while the browser is idle, so the page reaches its full length
  before it is read and its end does not move away during reading. Past 1,000
  messages the rest loads as the reader nears the end (a quiet status line, with a
  retry action on failure).
  **Questions** lists every question from the start; choosing one that is not
  loaded, or opening a `#event-` link to one, loads through it (and enough after it
  to place it under the header) before locating it. Nearby targets scroll smoothly,
  far targets jump; the located message is outlined briefly. Messages that arrive
  while the reader waits at the end settle in; ones that arrive out of view simply
  appear. Browser find covers loaded messages only.
- The lazy Subsession view uses the same return links and message layout.

## Copy Request Ordering

Stale asynchronous clipboard results cannot replace the latest attempt. A copy
action never changes Session identity, ingestion, navigation URLs or starts a
native resume command.
