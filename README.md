# LocalBrain

Keep your AI coding conversations and project documents together on your Mac.
LocalBrain helps you find and revisit past work through Session history, local
documents, search, and usage history.

## What you can do

- **Revisit conversations.** Browse Codex and Claude Code Sessions, pin useful
  conversations, and use Constellation to follow related Sessions across branches.
- **Connect documents.** Read folders, individual files, and Apple Notes in
  Local Contexts while keeping the originals in place.
- **Search past work.** Find Sessions and documents with keywords, or enable
  optional local AI search to search by meaning. Installed, enabled AI search is
  used automatically; its minimum relevance is adjustable in Settings.
- **Understand usage.** Compare tokens, estimated costs, and activity by source,
  model, project, and period in Sessions Dashboard.

## Terminal on macOS

The app and development web share the Terminal workspace above Sessions. The
Apple Silicon app includes Node, PTY and Rust execution components; recipients
need no separate Node/npm installation. The top **+** prepares these components
offline and opens a terminal tab. Visiting the page starts no shell.

Named **Workspaces** sit above cross-workspace task status beside the main sidebar.
The rail's **+** creates an empty workspace with an optional default folder; the
top **+** creates a tab in the selected workspace. A workspace can contain tabs
and panes from different folders and remains after its last terminal closes.
Each tab groups up to four panes. **Send to background** retains work in the
inline **Background** list; its tab names and foreground task rows return to the
same processes, while pane/tab **×** ends only its named scope. The rail footer
opens Settings and Management.

Set the global folder and shell in **Settings → Terminal**. New tabs use the
workspace's optional folder default, falling back to that global folder, and the
latest configured shell. Split inherits the clicked pane's folder and shell.
Folder overrides are available in the tab and pane menus. New host-created zsh
terminals receive private startup integration without editing user rc files or
aliases. Existing shells, raw CLI launches, other shells and unsupported
configurations can retain unknown command state; explicit supported signals
drive the prompt/program marks.

Closing the window, quitting the app or restarting the development web server
preserves the independent terminal service. Mac sleep can suspend computation;
on wake/reopen, LocalBrain checks and reconnects surviving work. System shutdown,
service stop and explicit restart end continuity; commands are never replayed.
Before replacing the app or runtime, explicitly stop affected terminal work.
An incompatible old service disables New and offers **Update terminal service**;
this confirms its exact scope before stopping/restarting it.

`lb terminal list` and `lb terminal service status` inspect the same service.
After first preparation, `<terminal-cache>/localbrain-terminal` also manages it
without the app, Python or a source checkout. The local D2Coding13px font and
versioned xterm screen restoration are shared. See the conditional Terminal
Docs guide or the [terminal contract](docs/policies/project/terminal.md).
For checkout development, build the public payload with
`python scripts/build-terminal-runtime.py` after installing the build tools.
The backend, HTTP/WebSocket host, CLI, settings, ingestion and optional model
execution run in Rust. Finished web and desktop bundles need no Python runtime.
Python remains only in current repository build/check tools and their tests;
finished applications contain no Python runtime or research implementation.

## Install from source with an agent

For the initial trial, clone this repository, or update your existing checkout,
then open it with your coding agent and ask it to build and install LocalBrain.
The native build currently targets Apple Silicon and declares macOS 14 or later
as its app minimum.
Windows x86_64 with optional local AI search is planned; its port and native
build/runtime checks are still pending.

You can give your agent this request:

```text
이 저장소의 README와 설치 가이드를 읽고 LocalBrain 데스크톱 앱을 로컬 빌드·설치해 줘.
현재 OS/CPU와 필요한 도구를 확인하고, 저장소가 지원하는 빌드 절차를 사용해 줘.
기존 로컬 변경을 보존하고, 개인 데이터·설정·캐시는 저장소 밖에 유지해 줘.
개발용 웹 서버 대신 빌드된 앱을 열어 확인하고, 모델 가중치는 내가 선택할 때만 내려받아 줘.
소스 revision과 로컬 변경 여부, 앱 위치, 빌드·설치·실행 결과와 미확인 항목을 알려 줘.
현재 지원하지 않는 환경이면 성공으로 보고하지 말고 막힌 지점과 필요한 작업을 설명해 줘.
```

The [agent-assisted installation guide](docs/policies/project/installation-and-storage.md#agent-assisted-local-build)
owns the prerequisites, build/launch checks, storage boundaries and update steps.
The source installer needs build tools; running the finished app needs no Python
installation, checkout or manually started development server. Public model
weights remain an explicit optional download in Settings.

Before updating an app used for Terminal work, finish that work and explicitly
stop its service in Management, confirming the affected scope. Then quit
LocalBrain completely, update the source while preserving local changes, and ask
the agent to rebuild and replace the app. Pulling source alone does not update an
existing app. Keep your data and settings in place.

### Prebuilt macOS test app alternative

The current ZIP is an ad-hoc signed test build without Apple notarization.
Requires an Apple Silicon Mac with macOS 14 or later.

1. Unzip `LocalBrain-apple-silicon.zip`.
2. Open `LocalBrain.app`. You can move it to Applications if you prefer.

See the [test-app first-launch guide](docs/policies/project/standalone-test-app-guide.md#receive-and-open)
for macOS security prompts and installation requirements.

## Get started

1. Follow the setup window to connect a Codex or Claude Code profile and any
   document sources you want to use. You can choose **Set up later**.
2. Open **Sessions** and select **Sync** to collect your conversations,
   or open **Local Contexts** to read connected documents.
3. Use the shared search field to find a remembered phrase. Keyword search needs
   no model; AI search is an optional download in **Settings → Search Model** and
   is used automatically when enabled.

Open Settings with the gear or **⌘,** to manage sources, synchronization, and
backups. Closing the window leaves LocalBrain running; use **⌘Q** to quit.

Imported records, settings, and search indexes are stored locally on your Mac.
AI search processes your material locally.

## User guides

Open **Docs** in the app to read the shared guides offline. Terminal adds its guide when that feature is available. Korean is the default; choose **English** to switch the current guide.

| Guide | Covers |
| --- | --- |
| Getting Started | Setup, first use, quitting, and updates |
| Settings | Preferences, sources, synchronization, backups, and recovery |
| Sessions | Conversations, projects, pins, and Constellation |
| Sessions Dashboard | Usage, estimated costs, and coverage |
| Local Contexts | Connecting and reading documents |
| Search | Keyword/meaning search, models, and readiness |

## Development

The repository separates `apps/api` (Rust API and CLI), `apps/web` (shared
HTML/CSS/JavaScript) and `apps/desktop` (Tauri window, OS integration and packaging).
Shared domain, storage, model and Terminal services live under `crates/`.

For source setup, the development web application, tests, and builds, use the
[Developer Guide](docs/policies/project/developer-guide.md). The
[Documentation Map](docs/README.md) routes contributors to product contracts,
architecture, design, and planning.
