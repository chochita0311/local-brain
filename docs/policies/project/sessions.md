# Sessions

This contract owns Session identity, inventory, pins, Constellation data and conversation/reference reading. [Session Ingestion](session-ingestion.md) owns collection, and [Session Constellation Design](../design/surfaces/sessions-chart.md) owns field geometry and interaction.

## Session Identity And Hierarchy

- Original Claude and Codex metadata owns whether a Session is primary or a subsession and which source parent it reports.
- LocalBrain retains both the source parent identity and the resolved internal parent relation. An unresolved child remains a subsession and never falls back to a primary Session.
- A recognized Codex guardian Session is provider-internal approval activity rather than user work. LocalBrain retains its source identity, parent relation, and directly observed Usage Records as metadata-only maintenance activity, but does not expose its prompts, decisions, or counters as an ordinary Subsession.
- Current Session browsing exposes only direct children of a primary Session. Deeper hierarchy remains preserved but is not flattened into user-facing lists.
- Work Subsessions remain outside global Search, Session-derived statistics, Workstream organization candidates, and Workstream Claude maintenance evidence. Their stored source and events remain available through approved parent-owned browsing; provider-internal metadata-only children are excluded from that browsing surface.

## User-Owned Titles

`title` retains the normalized native title. A primary work Session may have a
nullable `display_title` override; Session lists, detail/parent labels, pins and
Constellation show the override when set, otherwise the source title. This does not
change source text, search indexing, timestamps, ordering or source provenance.
Subsession and maintenance titles have no user-edit action.

Click a list or primary-detail title to edit it in place. Pointer activation
places a collapsed caret at the clicked text position rather than selecting the
title. Keyboard activation starts at the end.
Pointing at the title shades it as an editable field, never with an outline;
editing shows a padded field on the plain surface with the input's soft focus
ring. Its hit area matches the visible field while preserving row geometry. The field
takes the title's full width: a list row's field is one line across the title
track, and Session detail's field wraps like the title and grows with its text,
so the whole title stays in view; a line break typed or pasted into it becomes a
space. Enter or
leaving the field saves; Escape cancels; IME composition Enter does not submit. Empty input
stores SQL NULL and restores the current source title. Overrides are trimmed,
single-line, and at most 500 characters. Pending saves prevent competing edits;
failed saves retain the draft with retry. Without JavaScript, the title disclosure
opens a local form with an explicit Save action. The editor remains separate
from card navigation, pin and Subsession controls and preserves inventory scope.

Synchronization, reappearance and forced reprocessing preserve this user-owned
field. Native originals cannot recreate it after a database loss. Existing DBs
are backed up as `localbrain.db-pre-session-display-title-v1.bak` before the
canonical table rebuild positions this nullable column immediately after
`title`; IDs, values, indexes and dependent references are retained. Unexpected
column contracts or triggers are refused. Repeated startup does not rebuild a
current table; migration-backup retention follows the existing storage policy.

## Retained History And Original Availability

Sessions retain collected conversations, Usage, pins and relationships when their
accepted native originals disappear. Stored detail and pin/unpin remain usable;
normal reads do not reopen files to determine presence. This preserves collected
content, not an uncollected raw transcript or information never stored in SQLite.

The existing linked file evidence owns independent `PRESENT/MISSING/UNKNOWN`
presence with check time/reason. List cards, pinned recall and child entries label
missing or unverified originals and name the subject (`Source missing`,
`Source unverified`); detail labels all three states under its **Source** label.
Any reason is the word's only hover help, and the last check time and reason are
text for assistive technology. The labels are English in every UI language. `Available` does not claim successful parsing. `Missing` requires
confirmed absence; inability to inspect displays `Unverified`. These states are
independent from the recorded working path's presence (`Path missing` in rows,
**Path** beside **Source** in detail, in the same `Available`/`Missing`
vocabulary); a row whose path and original are both missing says so in one phrase,
`Path, source missing` (`Path missing · source unverified` when the original cannot
be checked), which assistive technology reads as "Path missing, source missing". They do not disable
reading or pins. A Session with at least one confirmed linked representation is
present even if other inputs remain unavailable.

Available inputs continue to synchronize; missing inputs keep prior result
versions until reprocessing is possible. Reappearance updates the same source
and native identity, preserving pin edits during absence and frozen Usage facts.
The ingestion owner defines failure, partial-file, eligibility and repair rules.

## Session Detail And Related Evidence

- Primary and valid direct-child detail views are conversation-reading surfaces: they show source-ordered user and assistant messages through the shared safe Markdown presentation, omit visible tool-call rows, and preserve source JSONL and normalized tool events. Codex-expanded repository/environment instructions and `<skill>` bodies do not become visible user messages, titles, search text, or reference evidence; the original user-authored prompt, including its literal `$skill` invocation, remains visible. Session text has no owning Local Context source, so source-relative references remain visibly unresolved rather than using a global guess.
- A detail view renders its first 40 conversation messages and every user message
  for the question list; `GET /sessions/{id}/conversation?offset=N[&until=<event id>]`
  returns the next 40 messages as the same message HTML (extended through `until`
  when given) with a continuation marker while more remain. The reader requests the
  following pages right after the first render, up to 1,000 messages, and the rest as
  the reader nears the end. Nothing is stored for paging.
- A question link targets the existing `#event-<id>` in its own reader.
  A conversation with more than one question shows the Questions list.
  Keep the linked question selected there until the reader scrolls on or
  chooses another one, even if the last message is already visible.
  On a failed jump, pause background paging and retain the pending target
  for Retry. A newer jump supersedes the old one. Keep the reader's return
  link and stacked question list reachable below the sticky header.
- Recognized Claude slash command envelopes show the command and the user's
  arguments. Generated compaction summaries, recognized local command outputs,
  harness-written records (background task notices, other-session messages) and
  synthetic runtime responses remain in the provider original while it is
  available and are omitted from the conversation projection. A prompt queued
  while the agent works appears as a user message. A Codex subagent's copied
  parent context stays with the parent. See
  [Adapter-specific Rules](session-ingestion.md#adapter-specific-rules).
- A primary detail keeps a Subsessions section for its direct children. Detail
  headings and direct-child rows use the provider cue `CL` or `CX`; numeric
  Source IDs distinguish separate registrations, and the configured source label
  stays in accessible text instead of repeating that label
  visibly. Each direct-child row shows its source-native external ID and aligns
  question, event, and date metadata in the Sessions inventory reading order. A
  child detail keeps explicit orientation back to its eligible primary parent.
- A persisted primary Session detail projects a bounded `References` rail from
  existing local data. `References in this Session` uses source-neutral Session reference
  evidence and Session-observed identity for explicit Markdown/URL mentions and
  approved MCP read outcomes. Successful reads take precedence over failure-only
  attempts. Session detail does not query or display Thread/Workstream memberships,
  their indirect materials, or organization badges on direct references. Existing
  user-managed relationships remain owned by Workstreams and Threads.
- Links and local paths have shared resource identities; each Session keeps its own discovery/read evidence pointing to them. Jira and Confluence URL families are recognized by URL grammar even without an Atlassian tab registration, and open their safe external destination in both web and Desktop editions. Equal item IDs on different domains are not merged; no redirect lookup is performed. Bare IDs require one unambiguous already-known URL.
- Local Context remains the indexed document owner. A local path bookmark does not import a Markdown file, and its title/notes remain separate from Document content even when both share one resource. Removing a Document index or optional Atlassian registration preserves Session evidence; unavailable Documents are inactive, and same-path reindexing restores their links. Workstream/Thread mappings remain optional consumers of those resources.
- The direct-reference group owns its total and shows up to 100 retained rows
  initially. Material kinds appear once as
  alphabetically ordered sections, while direct references within each kind
  follow their oldest source occurrence so the rail progresses with the
  conversation.
- URL token boundaries exclude prose after an unmatched closing delimiter
  without removing valid non-ASCII URL paths. Retained overflow remains
  available through a reversible native disclosure whose collapse control
  follows the expanded rows in DOM, visual, and keyboard-focus order. Direct
  evidence retains the 100-target safety boundary with observed-versus-retained
  partial copy.
- With script and more than ten rendered references, one `Find in references`
  field heads the list, outside its scroll. It narrows the rendered rows by
  name, place and address (every word must match), hides kind sections and
  groups left empty, keeps the overflow disclosure open while a query is active
  and restores it afterwards, and reports `N of M` or `No references match` in
  a polite status. Escape clears a non-empty query. It reads no other data and
  changes no stored state.
- Same workspace, directory, repository, path, and global recency never
  generate a candidate or fallback. Retained direct references whose targets
  are unavailable and unsafe external destinations remain visible but inactive.
  Loading the projection reads only bounded
  SQLite identity/evidence metadata, copies no content body, writes no
  relationship, and starts no source parse, model, embedding, remote,
  capability, scan, or maintenance work. A projection error never blocks the
  conversation.
- At widths through `920px`, the rail follows Session identity and orientation
  in document order and precedes the conversation. Subsession detail has no rail
  and its evidence is not rolled up.

<a id="session-inventory-and-chart"></a>

## Session Inventory And Constellation

The application uses a persistent left navigation boundary. Dashboard, Sessions Dashboard, Workstreams, Sessions, Atlassian, Local Contexts, and Sources have distinct responsibilities so source inspection does not overload the Session timeline.

Sessions owns a local `Sessions | Projects` view switch: Sessions is the default individual history and Projects is its path-derived grouping, not a separate persistent destination or entity. Its peer source scopes derive from the ordered private registry: `All` combines every retained meaningful primary work Session, and each numeric source ID remains independently selectable, even when several profiles share one adapter. Meaningful requires at least one normalized Activity Event, direct Usage Record, or admitted skill observation; a metadata-only native stub owns no normalized Session projection. The selected source constrains the headline count, rows, pagination, and Project grouping through the same denominator without an inventory age cutoff. Every Session and Subsession icon uses the provider cue `CL` or `CX`, while configured profile names and numeric source IDs retain the distinction between separate registrations. Ordinary cards, Pinned cards, detail headings, and detail Subsession rows omit the repeated visible source name and retain it for assistive technology.

The shared inventory toolbar also owns a Session-only synchronization action for all registered local AI Session sources. The button keeps its label and shows state in its glyph: while any Session synchronization runs it is the working braille spinner, announced through a live region. When a synchronization this page requested finishes, the glyph becomes a check and the inventory body and readouts refresh in place with the existing URL scope and scroll position; Sessions new to the list are outlined briefly. A partial outcome refreshes and keeps its message in the result region; a failed one keeps the list and shows the message. An open title editor or menu, or a focused field, leaves the list for the next synchronization. Background collection shows the same busy glyph but does not refresh the list or reset focus, filters or reading position. Without script the form posts and the page returns with the same scope. Messages never expose a local source path or content. Its source-status summary shows only those Session sources and does not expose the database path. The Sources destination retains the wider scan that includes enabled Local Context sources.

The Sessions inventory uses its secondary recall region for owner-curated `Pinned Sessions`, never recent Documents, inferred importance, or generated Suggestions. The panel is global across active Session filters and exposes every current pin without a product cap. It groups current workspace identities with Git-backed Projects first and non-Git working paths second, orders each section alphabetically by the displayed home-abbreviated workspace path (falling back to the workspace label only when no path exists), and orders Sessions inside one Project by displayed activity date (`last_event_at`, otherwise `started_at`) descending with `pinned_at DESC, session_id DESC` tie-breaks. The Project/path appears once as the group heading; each Session row shows its compact accessible source cue, title, optional Session-owned Git branch, and activity date without repeating the Project or configured source name. Each group heading is a disclosure that folds its rows; folded groups are remembered per browser (local storage) and stay folded when a pin change or Sync replaces the panel. Only wide-layout height is bounded with an internal scroller. Its offscreen accessibility labels stay within that scroller and must not extend the document below the visible content; narrow layouts retain normal document flow.

Persisted primary work Sessions can be pinned or unpinned from inventory and detail; Maintenance Sessions and Subsessions remain ineligible.

Every inventory row reserves one utility layer at the end of its title line: desktop and laptop place the optional Subsession menu (an empty slot without one), then `questions → events → date → pin` (English counts such as `58 questions` and `1 event`) in fixed tracks aligned across rows, and give the second line (path, branch, presence) the row's full width; narrow layouts keep the pin upper trailing and place the Subsession action and counts below the title. Pin and Subsession controls remain outside the Session destination link.

The fixed pin hit area has no visible outline border and no background of its own in idle or pinned state, so it follows the owning row or detail surface; pinning never changes that surface. The filled glyph, accessible name, and `aria-pressed` expose state while keyboard focus retains its separate focus ring. The [Design Constitution](../design/design-constitution.md) owns the pin's colors and its hover emphasis.

Enhanced pin mutations update the Pinned Sessions panel and every pin control of that Session in place, preserve document and panel scroll positions, keep the current inventory query state, and return focus to the changed control. The request is form-encoded, so the server's response is the same inventory page (`return_to`); when a response still lacks the changed row's control, the client refetches the current page before adopting it. Each Pinned Sessions row also carries an unpin control outside its Session link; unpinning there moves focus to the row that took its place and offers Undo in a notice ("Session unpinned") that pins the Session again. Pin mutations remain local POST actions; they never write source files or imply native Claude/Codex process resume.

### Constellation Behavior

Sessions opens as a list. Its Constellation action opens a modal over the
same page. The selected source and workspace bound both surfaces. The graph
includes every eligible primary work Session across pages and ages, including
disconnected and undated records. Pinning never expands its scope. Subsessions,
including forks classified as children, and maintenance Sessions cannot supply
points or intermediate links. The Project checkboxes affect the graph alone.

Layout groups use distinct linked neighbors within a launch folder. Their
resolution, forces, perspective and light are presentation choices. Dragging
a group, pinning a star or releasing a position changes only the tab's view.
These actions leave Session pins, source records, branch keys, links and
saved Project visibility intact.

Use the [Constellation design](../design/surfaces/sessions-chart.md) for
interaction and [navigation contract](navigation-and-history.md) for return
state. A Session can have several earlier or later neighbors. Every link is
an inference, with a plain description of the supporting evidence. Branch
groups remain available even where evidence is sparse. The graph does not
inspect Git history, claim ancestry, infer task completion, call an external
service or save suggested relationships. It has no dependency on work
organization, analysis or workflow assignments.

## Synchronization And Session Inventory Read Models

[Session Synchronization](session-ingestion.md#session-synchronization) owns collection, repair,
source transactions and scheduling. This section owns the inventory and
Constellation read projections that consume those normalized records.

Projects includes only working paths with at least one primary work Session in
the selected source scope. A retained Git root, Local Context document, maintenance
Session or child Session alone does not make a path eligible. Exclusion from this
view does not delete the workspace or its historical references. The missing-path
headline count uses the same primary-work Session eligibility and source scope.

Sessions browsing derives its ordered peer source controls from the same registry
and uses the numeric source ID, never provider kind, as GET and query identity.
`all` plus each source-specific view share one primary-work/primary-role
denominator across headline count, inventory, pagination, and Project grouping;
the inventory adds no timestamp cutoff. Unknown source IDs and missing workspace
IDs normalize to a valid URL while preserving the other valid scope. Ordinary
inventory and Pinned cards expose provider `CL` or `CX` cues with
the configured display label in accessible text instead of repeating it visibly.
Detail headings and normalized or lazy Subsession projections derive the same
provider cue and the registered profile’s accessible name; numeric source IDs
continue to identify filters and data. Their configured source display label remains in accessible cue text rather
than being repeated visibly in detail headings or parent-detail Subsession rows.
The child projection carries the existing `user_message_count` beside
`event_count`; a lazy Claude child derives the same question count from its
source events. The detail row renders question, event, then activity date.
Detail links retain the selected source/workspace only as return orientation.

### Constellation Read Contract

`/sessions?display=constellation` and legacy `display=chart` open the same
modal when enhancement is available. All entries render the list. Scope and
page repair retain a requested graph entry. Opening and closing update the
current history entry and preserve the underlying list. Links to Session detail
carry source, workspace and page for a return through `display=constellation`.
First-use setup takes precedence, including recovery when its script fails.

`GET /api/sessions/constellation` is a lazy, local, no-store read. Unknown
source or workspace returns 400. Unparseable or out-of-range workspace
values return 422. A read transaction supplies the Session inventory,
relationship evidence and scoped preference. It returns these fields.

- `sessions` contains each local ID, display title, source ID, provider and
  profile name, recorded branch, normalized folder key, name and display
  path, first and latest observed times and their source, pin timestamp,
  event count and `has_passages`.
- `links` contains the `from` and `to` local IDs, `kind` (`flow` or `related`)
  and `reasons`. Reasons include a direct handoff flag, shared branch flag,
  up to three shared title terms, shared context and reference counts and a
  semantic match flag. A symmetric link's stored order has no direction.
  Optional `reasons.question` identifies the kind of question match.
  Optional `questions` contains `from` and `to` local Event IDs. Omit the
  object if neither side has a usable anchor. Either side can be null.
  Emit only the importer's 64-hexadecimal-character IDs for sampled user
  messages. On a flow B → C, an optional `separate_from` array lists the
  local IDs A for which A → B and B → C refer to separate work in B.
  Both links remain inspectable. Without these fields, ordinary navigation
  and Session access still work.
- `indexed_sessions` counts rows with usable sampled passages. Recompute
  visible coverage after filtering. `preference` distinguishes a successful
  read of `hidden_projects`, including a missing row or saved empty list,
  from a failed read with `available=false`. No raw prompts, vectors,
  native IDs, reference addresses or source-file paths are projected as
  evidence. This is a display preference. Hiding a project removes its
  nodes and links in the browser without changing inventory admission.

Normalize the recorded launch folder lexically, expanding `~` using the
configured home. Never resolve symlinks or merge separate worktrees by Git
root. Missing folders without a recorded path have no shared project identity.
Take the UTC minimum and maximum of valid `started_at` and `last_event_at`.
Only when both are unusable, read Event times for groups of up to 500 Session
IDs and use the same parser for their UTC bounds. Keep rows without usable
times. No activity segments or elapsed-work estimates are needed.

`GET /sessions/{id}/chart-activity` admits only an existing primary work Session
and returns ordered timestamp occurrences, total/undated Event counts and labeled
valid metadata times with `Cache-Control: no-store`. It selects no Event body,
tool argument or opaque source identity and performs no database mutation.
An explicit activity action presents retained Event-time occurrences, undated
counts and a separately labeled metadata-only time fallback. Points indicate
observations, never continuous duration, inactivity or completion.

### Constellation Evidence

Each nonempty launch-folder key forms an independent comparison set. Require
at least two Sessions. A missing branch or exact `HEAD` supplies no named
branch evidence. A branch alone or proximity in time cannot create a link.

1. Read meaningful terms from the displayed and original titles. Ignore
   folder and filename fallback titles. For `full` Sessions use up to
   12 sampled user messages in source order for matching. A first query
   fetches up to 13 rows to detect longer conversations. For those, keep the
   first and last two, plus the first user message in each of eight
   nonoverlapping intervals of intervening Event sequence numbers.
   An empty interval contributes nothing. Use at most 1,200 characters
   per sampled message for matching, checking one more for truncation
   and dropping the trailing partial word. Apply the reader's legacy Claude cleanup and
   ignore recognized setup envelopes, quoted blocks, fenced examples
   and excluded alternatives. These filters can miss natural phrasing.
   The first and last two requests feed the original context count.
   Retain up to 32 distinct terms after filtering scaffolding, routine
   date and request language, and common words. Apply the same filter
   to public title evidence and private context before nomination and
   scoring. Recognize common Korean request endings on known generic
   stems before removing particles. Ignore recognized path and URL
   scaffolding, including host and query text. Keep a ticket key in an HTTP
   path or a conventional branch name. Treat a compound branch such as
   `fix/receipt_queue` as one name. Its prefix supplies no independent vote.
   These vocabulary and address filters are heuristic.

   A cut-off identifier cannot nominate a match. Count a match against
   a complete name in the other displayed title only when the original
   sampled request starts with the truncated title and completes the same
   identifier there. This contributes one context term. The explanation
   can quote only the visible prefix with an ellipsis. Other private
   matches contribute counts only. Prefer names and less common terms
   within the three displayed clues. Use at most 100 distinct
   recorded reference targets from a current scan. Only user mentions
   and successful resource reads qualify.
   Exclude common project files. Ignore terms present in more than one fifth
   of the folder's Sessions (threshold clamped to 5–96) and targets present
   in more than one tenth (threshold clamped to 4–32).
2. A request to resume a unique full Session UUID in this folder can
   establish an explicit handoff. Inspect up to four IDs per affirmative
   sentence and eight distinct IDs per Session. Reject known negative
   formulations and excluded alternatives. Natural-language recognition
   is heuristic and can miss intent.
3. Optionally sample the [current local search publication](natural-language-search.md#optional-session-evidence).
   Inspect the first and last 12 fragments, taking at most two distinct
   message blocks at each end. With more than four sampled requests and
   spare capacity, inspect the central 12 ordinals for up to two additional
   blocks corresponding to sampled interior user messages. Reserve these
   for question matching. Limit the per-folder sample count to a
   shared budget of 32,768 vectors. Compare normalized vectors from
   different body hashes at cosine similarity of at least 0.82. Missing
   or unusable evidence leaves the remaining signals available.
4. Use an inverted index of branch, term, target, question term and vector sign buckets
   to nominate candidates. Bound each Session to 2,048 posting visits and
   32 ordinary nominations. Compare the deduplicated union plus explicit
   handoffs. Other Sessions can nominate the same Session, so it can
   participate in more than 32 comparisons. Give a term its higher title
   weight only when present in both displayed titles. Count a word already present in both title and
   context inventories only once per nomination. Strong evidence ranks
   first. Distance in observation order breaks ties.
5. Count two points per shared title term and one per other shared term,
   capped at three points from other terms. An ordinary match requires
   four points, two shared targets, one target plus two points, or passage
   similarity plus two points or one target. A shared ticket or compound
   branch name in both titles, including a verified cut-off name, qualifies
   with a matching branch or more than two total topic points.
   If each title names a single unambiguous ticket, a shared uncommon
   key also works across branches. Recognize uppercase keys such as
   `SHOP-421` and explicitly labeled numbers such as `PR #34`. When
   these keys differ, repeated wording alone is insufficient. Preserve
   ordinary comparison when either names the other's ticket, a specific
   target or another named item is shared, or a direct handoff applies.
   Do not use this shortcut or conflict check for a list of tickets,
   a cut-off identifier or a title that fills the term budget.
   A shared focused branch lowers the requirement to two points, one
   target or a passage match. Treat `main`, `master`, `develop`,
   `development`, `trunk`, `dev` and `release` as common branch names.
   For remaining pairs, one shared context term and a qualifying passage
   match or a [corroborated question](#matching-questions) can use spare
   capacity. Rank these after all ordinary and explicit matches.
   A bucket collision alone supplies no evidence.
6. Direct a supported flow from the earlier observed interval to the
   later one only when they are strictly disjoint. An explicit handoff
   points from the referenced Session to the requester unless timing
   contradicts it or both refer back to one another. Otherwise keep
   ambiguous links symmetric. Allow two incoming, three outgoing and two
   undirected links per Session for ordinary evidence. Retain explicit
   handoffs even above these limits. Skip ordinary shortcuts already
   covered by a stronger or equally ranked two-step path before consuming
   endpoint capacity. An incompatible turn through a multi-topic Session
   cannot replace a direct link. The display is a bounded selection of
   candidates.

Cache derived links and coverage for the last scope in memory, partitioned
by project. Recheck reference validity, Session metadata and import identity,
index generation and current eligibility on each read. A changed signature
recomputes the group. Evidence processing reads normalized local data only.
No source file is opened by the graph.

### Matching questions

Track up to 32 informative terms per sampled message and their positions
separately from the Session context count. Apply the same per-folder
frequency limit in a separate table. A matching pair of questions can
locate the actual text behind an independently supported link (`terms`).
For an explicit handoff, locate the request in the receiving Session.
The identifier alone cannot locate a question in the earlier one.

Use the following cues to admit an additional candidate. Compare individual
questions or a question and a displayed title. A title supplies a position
only when its terms occur together in a sampled question. Repeating a
ticketed request in a generic title cannot bypass conflicting ticket keys.
Separate title tickets can still lead to the same specific interior ticket.

- `ticket` matches one unambiguous ticket on each side. `identifier`
  matches a compound name with another term. `branch` requires two
  co-occurring terms and the same focused branch. `title` requires every
  informative title term together and at least two terms found only in
  this pair of Sessions.
- `repeated` requires two pairs of distinct requests, at least two
  common terms per pair, a different clue contributed by each pair and a
  term linking the two requests on at least one side.
- `passage` requires an interior block, a term found only in these two
  Sessions and similarity of at least 0.82 between those two questions.
  `closest` also requires such a term and strictly ordered observations.
  Rank existing user passages against nominated earlier and later
  candidates separately. Both questions must favor the opposite Session,
  with a competing Session in at least one direction and no tie.
  The exact question pair must be best in at least one direction with
  similarity of at least 0.60. This is a relative comparison within
  the sampled candidates. It supplies no probability of continuity.

When both Sessions have sampled questions, ordinary context alone on a
focused branch needs at least two shared informative terms. If all
overlapping question pairs have competing evidence favoring other
Sessions, omit a weak, ordered focused-branch match below four points
without named work, a shared target, passage support or a matching ticket
or compound identifier.

Keep the turn through a Session when evidence overlaps in a question,
including another request that brings the two clues together. When both
sides have disjoint positions, separate the paths unless the two matched
questions in that Session have compatible indexed passages at similarity
of at least 0.60. Two disjoint keyed questions stay separate even then.
An unknown position alone cannot prove a switch. All these checks are
estimates. A missing link does not mean the task ended.

### Project Visibility And Return State

The entry and the scoped `localbrain:session-constellation:1:<source>:<workspace>`
tab fallback store transient navigation, including temporary project focus,
the Splits filter, expanded evidence, visible path batches and position
within the activity strip. A split has at least two outgoing flows in the
visible catalog. Search filters starting points only. A question link
opened directly in Compare returns there. Selecting a candidate or a later
stop first creates a Back to split action. Keep one return to the split
with its comparison state, reading position and route-specific
stop, even when the reader follows a date along the way. Retain the
neighbor used to approach the selected Session and the split. Resolve
the actual question against current links each time the view opens.
Clear an absent arrival and drop comparison when fewer than two
compatible exits remain. Keep project focus
by launch folder and branch focus by folder and recorded branch. A reimport
can change the Session that represents either group. Recheck those keys,
saved Session IDs and split eligibility when the catalog changes.
Scope navigation never writes a relationship or checkbox preference. Undo for a
layout reset stays in memory for the open graph only. The legacy time-axis
camera does not transfer to the new coordinate system. The
`session_chart_preferences` table owns durable visibility per logical source and
workspace scope; empty workspace scope means all workspaces. It has no cascading
FK and stores only sorted hidden-folder keys and update time. DB state, including
an empty all-selected list, overrides browser state. Only known keys affect the
screen; absent hidden keys remain available when their folders return. An absent
DB row permits migration from valid
`localbrain:session-chart-projects:1:<source>:<workspace>` localStorage, then
`localbrain:session-chart:4:<source>:<workspace>` tab visibility, through
create-if-absent. Clear the old browser key only after DB
confirmation. Server load failure never triggers automatic migration.

`PUT /sessions/chart/project-visibility` validates local same-origin access,
source/workspace query scopes and a JSON body of at most 65,536 bytes. The payload
admits only `hidden_projects` and optional Boolean `only_if_missing`; hidden keys
must be a list of at most 2,000 strings, each at most 4,096 characters, with at most
60,000 encoded UTF-8 bytes after deduplication. Empty keys represent missing cwd.
A transaction replaces one current preference or preserves an existing migration
row, and commits before acknowledgment. Invalid inputs/scopes return 400, invalid
workspace query types or values outside SQLite signed-integer range 422, non-JSON 415, oversized bodies 413 and unavailable DB
writes 503. DB work runs in the thread pool. These writes never alter Sessions,
pins, membership or source files. Browser writes are serialized and retain the
newest pending choice; bounded keepalive requests support navigation, while load/save
failure exposes a native contextual retry and preserves in-memory use. Only confirmed
writes are durable; abrupt closure with unconfirmed queued work is not a save receipt.
Preference writes occur on filter changes rather than camera rendering. Browser
storage denial keeps filtering and navigation usable in memory. The
[Constellation design](../design/surfaces/sessions-chart.md) owns geometry,
selection, focus and retry behavior.

## Session Conversation And Identity Reading

Session detail exposes `sessions.external_id` as **Session ID**. Abbreviation
starts at eight characters and extends on collisions with different stored IDs
across sources; identical native IDs retain the same abbreviation. The full ID
remains available for explicit copy. [Session Reading Design](../design/surfaces/session-reading.md)
owns exact clipboard feedback, timing, focus/recovery and metadata geometry.

Session detail presentation selects normalized `message` events in source sequence for primary Sessions and eligible direct children.
The [Session normalization contract](data-model/workspace-and-session-activity.md#conversation-normalization-and-empty-sources) owns authored-message preservation, generated-context and reply-envelope handling, native counterpart precedence and parsed-empty ownership checks. The [Activity Event phase contract](data-model/workspace-and-session-activity.md#assistant-response-phase-provenance) owns completion evidence for both providers.

Conversation cards use this phase only for a stronger neutral result frame, with a very light blue surface and a left accent for user inputs, no added phase text and no task-success claim.
Ordinary commentary and unmarked assistant cards keep their existing treatment.

A copied presentation view renders only user and assistant text through the shared Markdown contract without an owning Local Context source; raw source JSONL, source-relative unresolved references, `tool_call` rows, tool names, and the Session's complete retained event count remain unchanged.
Parent details list same-source direct children as Subsessions; child details resolve only to a same-source primary parent.
`/sessions/{id}/subsessions/{file}` is the canonical lazy compatibility route.
Existing Claude `/subagents/` links redirect to that route, which still reads the source-native `subagents/` directory and uses the same message-only Markdown presentation.

## Implementation Ownership

- `crates/core/src/backend/sessions/subagents.rs`: lazy Claude Subsession compatibility discovery over the source-native `subagents/` directory

- `crates/core/src/backend/sessions/metadata.rs` owns bounded Project visibility in the private primary DB.
- `crates/core/src/backend/sessions/constellation/` owns project-local evidence and inferred links.
- `apps/api/src/routes/sessions.rs` serves scoped inventory and detail return links.
- `apps/web/static/session-constellation.js` coordinates the modal, field, project filter and inspector.
