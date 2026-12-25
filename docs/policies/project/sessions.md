# Sessions

This contract owns Session identity, inventory, pins, Chart data and conversation/reference reading. [Session Ingestion](session-ingestion.md) owns collection, and [Sessions Chart Design](../design/surfaces/sessions-chart.md) owns Chart geometry and interaction presentation.

## Session Identity And Hierarchy

- Original Claude and Codex metadata owns whether a Session is primary or a subsession and which source parent it reports.
- LocalBrain retains both the source parent identity and the resolved internal parent relation. An unresolved child remains a subsession and never falls back to a primary Session.
- A recognized Codex guardian Session is provider-internal approval activity rather than user work. LocalBrain retains its source identity, parent relation, and directly observed Usage Records as metadata-only maintenance activity, but does not expose its prompts, decisions, or counters as an ordinary Subsession.
- Current Session browsing exposes only direct children of a primary Session. Deeper hierarchy remains preserved but is not flattened into user-facing lists.
- Work Subsessions remain outside global Search, Session-derived statistics, Workstream organization candidates, and Workstream Claude maintenance evidence. Their stored source and events remain available through approved parent-owned browsing; provider-internal metadata-only children are excluded from that browsing surface.

## User-Owned Titles

`title` retains the normalized native title. A primary work Session may have a
nullable `display_title` override; Session lists, detail/parent labels, pins and
Chart show the override when set, otherwise the source title. This does not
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

## Session Inventory And Chart

The application uses a persistent left navigation boundary. Dashboard, Sessions Dashboard, Workstreams, Sessions, Atlassian, Local Contexts, and Sources have distinct responsibilities so source inspection does not overload the Session timeline.

Sessions owns a local `Sessions | Projects` view switch: Sessions is the default individual history and Projects is its path-derived grouping, not a separate persistent destination or entity. Its peer source scopes derive from the ordered private registry: `All` combines every retained meaningful primary work Session, and each numeric source ID remains independently selectable, even when several profiles share one adapter. Meaningful requires at least one normalized Activity Event, direct Usage Record, or admitted skill observation; a metadata-only native stub owns no normalized Session projection. The selected source constrains the headline count, rows, pagination, and Project grouping through the same denominator without an inventory age cutoff. Every Session and Subsession icon uses the provider cue `CL` or `CX`, while configured profile names and numeric source IDs retain the distinction between separate registrations. Ordinary cards, Pinned cards, detail headings, and detail Subsession rows omit the repeated visible source name and retain it for assistive technology.

The shared inventory toolbar also owns a Session-only synchronization action for all registered local AI Session sources. The button keeps its label and shows state in its glyph: while any Session synchronization runs it is the working braille spinner, announced through a live region. When a synchronization this page requested finishes, the glyph becomes a check and the inventory body and readouts refresh in place with the existing URL scope and scroll position; Sessions new to the list are outlined briefly. A partial outcome refreshes and keeps its message in the result region; a failed one keeps the list and shows the message. An open title editor or menu, or a focused field, leaves the list for the next synchronization. Background collection shows the same busy glyph but does not refresh the list or reset focus, filters or reading position. Without script the form posts and the page returns with the same scope. Messages never expose a local source path or content. Its source-status summary shows only those Session sources and does not expose the database path. The Sources destination retains the wider scan that includes enabled Local Context sources.

The Sessions inventory uses its secondary recall region for owner-curated `Pinned Sessions`, never recent Documents, inferred importance, or generated Suggestions. The panel is global across active Session filters and exposes every current pin without a product cap. It groups current workspace identities with Git-backed Projects first and non-Git working paths second, orders each section alphabetically by the displayed home-abbreviated workspace path (falling back to the workspace label only when no path exists), and orders Sessions inside one Project by displayed activity date (`last_event_at`, otherwise `started_at`) descending with `pinned_at DESC, session_id DESC` tie-breaks. The Project/path appears once as the group heading; each Session row shows its compact accessible source cue, title, optional Session-owned Git branch, and activity date without repeating the Project or configured source name. Each group heading is a disclosure that folds its rows; folded groups are remembered per browser (local storage) and stay folded when a pin change or Sync replaces the panel. Only wide-layout height is bounded with an internal scroller. Its offscreen accessibility labels stay within that scroller and must not extend the document below the visible content; narrow layouts retain normal document flow.

Persisted primary work Sessions can be pinned or unpinned from inventory and detail; Maintenance Sessions and Subsessions remain ineligible.

Every inventory row reserves one utility layer at the end of its title line: desktop and laptop place the optional Subsession menu (an empty slot without one), then `questions → events → date → pin` (English counts such as `58 questions` and `1 event`) in fixed tracks aligned across rows, and give the second line (path, branch, presence) the row's full width; narrow layouts keep the pin upper trailing and place the Subsession action and counts below the title. Pin and Subsession controls remain outside the Session destination link.

The fixed pin hit area has no visible outline border and no background of its own in idle or pinned state, so it follows the owning row or detail surface; pinning never changes that surface. The filled glyph, accessible name, and `aria-pressed` expose state while keyboard focus retains its separate focus ring. The [Design Constitution](../design/design-constitution.md) owns the pin's colors and its hover emphasis.

Enhanced pin mutations update the Pinned Sessions panel and every pin control of that Session in place, preserve document and panel scroll positions, keep the current inventory query state, and return focus to the changed control. The request is form-encoded, so the server's response is the same inventory page (`return_to`); when a response still lacks the changed row's control, the client refetches the current page before adopting it. Each Pinned Sessions row also carries an unpin control outside its Session link; unpinning there moves focus to the row that took its place and offers Undo in a notice ("Session unpinned") that pins the Session again. Pin mutations remain local POST actions; they never write source files or imply native Claude/Codex process resume.

### Chart Behavior

List is the default; Chart retains the same complete source/workspace scope
independently of List pages and age. It represents retained timestamp, launch
folder and branch observations, not Git ancestry, duration or inferred work
identity. The complete [Chart presentation contract](../design/surfaces/sessions-chart.md)
owns Project visibility controls, overlap selectors, hover/held previews, pin
cues, zoom/pan, labels, reduced motion and recovery. The read and preference
contracts below define the data and persistence behind those interactions.
List retains its ordering, pagination, source filters, pins and child disclosures.
Chart controls do not change Session Workflow Focus or Auto Work.

## Synchronization And Session Inventory Read Models

[Session Synchronization](session-ingestion.md#session-synchronization) owns collection, repair,
source transactions and scheduling. This section owns the inventory and
Chart read projections that consume those normalized records.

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

The additive Sessions Chart uses `display=chart`; `display=list` or an absent or
unrecognized display value selects the existing paginated List. Scope repair and
the Session-only sync redirect retain Chart state. The full Chart projection
selects primary work metadata without pagination, age cutoff or body/source-file
reads. `parse_timestamp` normalizes valid `started_at`/`last_event_at` to UTC;
the latest valid value anchors the point. Only metadata-undated rows need an
Event-time fallback. Those Session IDs are read in bounded batches of 500;
timestamps retain the retained source-compatible parsing and UTC min/max rules, without body
reads or a lexicographic SQL minimum. The Chart never calls activity-segment construction.

`GET /sessions/{id}/chart-activity` admits only an existing primary work Session
and returns ordered timestamp occurrences, total/undated Event counts and labeled
valid metadata times with `Cache-Control: no-store`. It selects no Event body,
tool argument or opaque source identity and performs no database mutation.
An explicit activity action presents retained Event-time occurrences, undated
counts and a separately labeled metadata-only time fallback. Points indicate
observations, never continuous duration, inactivity or completion.
Initial Chart metadata carries only ID, title, source cue fields, recorded
execution path/branch, lexically normalized folder key/name/display path,
earliest/latest valid observed time and provenance. `~` uses the local home;
normalization never reads Git history, resolves symlinks or groups by Git root.
Timestamp fallback continues to read only Event times when metadata is unusable.
The template additionally projects IDs from the already-loaded complete eligible
pin inventory; no new SQL, limit or mutation is introduced. Chart intersects these
identities with scoped records. A static pin cue reflects any pinned member of a
pixel aggregate; the selector and preview use the exact original member's status.
The browser builds case-insensitive folder-name/full-path ordered bands, missing
folder last, and stored-branch membership once per scope. Observed master/main owns
the baseline; feature-only data has a neutral structural guide. Missing branch
data never acquires a branch identity. Guide joins terminate at the first retained
observation, without asserting a Git fork, merge or Session relationship.
Guides begin at the first retained metadata observation, with Event timestamp
fallback only when metadata is unusable.

The browser constructs folder/branch membership once per scope, renders only
viewport points and exposes all original identities in same-track pixel
aggregates. Current observations and exact counts remain inspectable through
the [Chart presentation contract](../design/surfaces/sessions-chart.md).

Camera, selection ID,
vertical scale and List page use scope-specific version-four sessionStorage, which
also carries visibility as a navigation fallback. Per-entry camera/selection
restoration must not replace this scope-owned visibility fallback. The dedicated
`session_chart_preferences` table owns durable visibility per logical source and
workspace scope; empty workspace scope means all workspaces. It has no cascading
FK and stores only sorted hidden-folder keys and update time. DB state, including
an empty all-selected list, overrides browser state. Only known keys affect the
screen; absent hidden keys remain available when their folders return. An absent
DB row permits migration from valid
`localbrain:session-chart-projects:1:<source>:<workspace>` localStorage, then legacy
tab visibility, through create-if-absent. Clear the old browser key only after DB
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
storage denial keeps filtering/navigation usable in memory. Earlier valid camera time/scale/selection migrates; old-spacing Y is discarded.
The [Chart design](../design/surfaces/sessions-chart.md) owns toolbar, scaled
geometry, fit/endpoint behavior and bounded transient panning. Ordinary detail's
Chart backlink adds return state only; Workflow projection/correction is unchanged.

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

- `crates/core/src/backend/sessions/mod.rs`: scoped, bounded user-selected Chart visibility in the private primary DB, independent of observations and browser camera state
