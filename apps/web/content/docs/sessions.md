Sessions lets you revisit imported Codex and Claude Code conversations. Use the list for reading and the chart for a view of recorded activity over time.

## Edit a title

Click a word to place the caret there without selecting the whole title. Pointing at a title shades it to show it can be edited; keyboard activation starts at the end of the title.

Click a title in List or primary Session detail to edit it in place. In Session detail a long title shows two lines (point at it for the whole title), and while you edit it the field wraps so the whole title stays in view. Press Enter or move focus away to save; Escape cancels. Clear the field to restore the original title. A title can have up to 500 characters on one line. A failed save keeps your draft and shows a Save button for retry. Without JavaScript, open the title and use Save explicitly.

The override appears in the list, detail, pins and Chart and survives Sync. The original conversation and its source title remain intact. Subsession titles are read-only. Overrides are stored locally in the database; keep a database backup to preserve them.

## Find and read a conversation

1. Open [Sessions](/sessions). **List** ▾ switches to **Chart**; the source menu at the right end of the list's toolbar (**All** ▾) chooses all sources or one source profile; narrow the working path if needed. Times read as `2026-11-17 15:19` in your time zone.
2. Keep **List** selected to browse conversations. Use **Projects** for the Session-derived working-path grouping.
3. Open a Session to read its conversation. The line above its title shows the source (`CL` or `CX`), the recorded path and, after the branch mark, the recorded branch. The strip under the title shows **Session ID**, **Last activity**, **Questions**, **Events**, **Source** and **Path**.
4. Each row counts questions and events in words such as `58 questions` and `1 event`. A row with child conversations shows their count with a caret (▾) before its question count; choose it to list them, or open the Session and follow a **Subsessions** entry; a long **Subsessions** list shows its first three entries (two in a short window) and scrolls within itself, so the conversation below stays close. Use the parent or inventory return link to go back.
5. A message shows its date with the first message of each day and only the time after that; point at a time for the full date. Consecutive messages one speaker sent within the same minute share one header, with no divider between them. Long conversations show their first messages at once and load the rest right after, so you can scroll to the end without the page growing under you; past about 1,000 messages, the rest loads as you scroll. In a conversation with several questions, **Questions** beside it lists each question with its time, including ones not loaded yet. Choose one to jump to it; it stays marked until you scroll on, and while you scroll, the question you are reading stays marked. Each list scrolls inside the rail, so the latest question and the last related material are reachable without scrolling the page. Deep in a long Session (longer than four screens), **Top** at the lower right returns to the start. When the Session also has references, **Questions** and **References** are two tabs in the same rail, and every Session opens on **Questions**. The app header shows where you are, such as `Sessions / <title>`.

The conversation view shows messages. Event counts also include tool activity that the reading view hides, so they need not match the message count. A missing current working folder does not by itself erase an imported conversation.

Recognized Claude Code slash commands show the command and user-entered arguments. Automatic compaction summaries, local command output, background task notices and messages from other sessions are available in the original Claude Code record while it can be read; they are not shown as your messages. A message you typed while the agent was working appears in order. A Codex subagent shows its own work, not the parent conversation it was given. For an existing conversation with a readable original, use **Sync** after starting the updated backend to apply the current display rules; conversations whose original is gone are shown with the same rules without changing what was stored. Web addresses in messages are links.

Projects shows only paths with a primary work Session in the selected source scope. Working-folder availability is checked during synchronization. If you delete and restore a folder at the same path, synchronize and reload to update its status; the existing conversations and pins remain attached to the same workspace.

Collected conversations also remain available when their native Session files disappear. You can keep reading, pin or unpin them, and view their recorded usage. Original availability is shown separately from the working folder, in English in both languages. In Session detail, **Source** shows the original file as **Available**, **Missing**, or **Unverified**, and **Path** beside it shows the recorded working folder as **Available** or **Missing**. List and Pinned rows show only a state that needs attention and name what it is about: **Path missing**, **Source missing** or **Source unverified**; when both the folder and the original are gone, one phrase says so (**Path, source missing**). In List, each row's second line keeps the path, the branch and this state in columns, so branches start at the same place on every row. Unverified means inspection could not establish presence or absence; a present file can still have a separate collection error. When LocalBrain has a reason for the state, such as an original that could not be read, point at the word to see it; screen readers also read when LocalBrain last looked for the original file. Claude Code itself deletes local transcripts older than 30 days by default (its `cleanupPeriodDays` setting), so older Claude Code Sessions often show **Missing** while their collected conversation stays readable.

Synchronization continues for available inputs. Missing originals keep their collected data and prior processing versions, including during forced synchronization or upgrades. If an original returns, LocalBrain updates the same Session while keeping pins and frozen usage attribution. Information that was never collected cannot be reconstructed without its original; database-supported reads and calculations continue while originals are unavailable.

The Session ID display is shortened for reading; use its copy control when you need the full native identifier.

A Session's recorded path is the folder it started in; if the conversation later worked in a subfolder or another added folder, it stays under that starting folder in List, Projects and **Pinned Sessions**. Path labels use `~` for the home directory and `~/…` for folders within it; paths elsewhere are shown in full. Saved locations and historical Project attribution remain unchanged. For example, `~/Projects/app`, `~/Project1`, and `~/Project2` all follow the same home-directory rule.

## Read a Session's references

The **References** rail on a primary Session shows Markdown and URLs mentioned in that conversation, plus recorded resource-read outcomes. Each entry starts with a link or document icon and its recognizable name: a Jira issue key, a Confluence page title (or page number), a web host or a file name. The line below shows where it lives and who mentioned it: `You` for your messages, `Agent` for answers, `Tool` for tool results and `MCP` for resource reads, with a count when there are several. Point at an entry to see its full address. With more than ten references, type in **Find in references** above the list to keep only the entries whose name, place or address contains every word you type; the line under the field says how many match, and Escape clears it. Markdown links open an indexed Local Context document when the recorded path resolves to one eligible document. The rail does not list other material just because it shares a Workstream, Thread, or working folder. If no direct references were found, it shows an empty state; Subsession detail has no rail.

## Keep a Session handy

Use a pin control in List, or the pin at the top right of Session detail, to add a primary work Session to **Pinned Sessions**. Each pinned row's second line shows its branch and when it was last active, aligned at the right edge: the time for today, the month and day within this year, and the full date before that; point at the date for the exact time. Choose a project heading in **Pinned Sessions** to fold or unfold its pins; this browser remembers folded projects. In **Pinned Sessions**, point at a row (or move focus to it) and choose **×** to unpin it there; **Undo** in the message that follows (**Session unpinned**) restores it where it was, without leaving the list page you are on. The message leaves after about 8 seconds, and waits while the pointer rests on it or focus is inside it; you can also pin the Session again from its row. Unpinning removes that shortcut, not the original conversation. Subsessions are reached through their parent rather than pinned independently.

## Explore Chart

Switch **List → Chart** while retaining the source and working-path scope. The chart uses recorded times, launch folders, and branch metadata.

- Use the Project selector to show or hide folders. Choices are saved for the current scope; they do not delete Sessions.
- Use **− / +** to change scale and **Fit all** to see the whole chart.
- Hover or focus a node to inspect its preview; selecting it keeps the preview open. Use the preview's **Open Session** action to read it, or **Show activity** to inspect its recorded events.
- Use **Go to selection** when you want to return to a selected Session at a readable scale. Use **Shift + wheel** to move horizontally; **⌘/Ctrl + Shift + wheel** adjusts time spacing.

This is an observation chart, not a Git ancestry graph or an inferred work plan. Recorded branch labels do not prove that two Sessions are causally related. If Chart cannot load, use its List fallback.

## Keep the inventory current

The **Sync** button requests collection of registered Session sources. While sources sync, its icon becomes a small spinner; when they finish, it shows a check and the list refreshes where you are, outlining Sessions that are new. If a source could not be read, the message under the toolbar says so. If you are editing a title or have a menu open, the list waits for the next sync. Automatic collection also runs on the interval in [Settings](/help/settings); it shows the same spinner but does not change the list you are reading, so reload for its new records.

Before collecting a source, confirm its registration, record-folder location, and read access in Settings. Selecting a folder or a detected candidate is not registration. If records have moved, reconnect the same profile rather than adding an overlapping copy. Check source and working-path filters when locating an imported Session.

For a remembered phrase, try [Search](/help/search). For usage totals rather than conversation browsing, see [Sessions Dashboard](/help/sessions-dashboard).
