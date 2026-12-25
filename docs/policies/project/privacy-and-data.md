# Privacy And Data Handling

## Purpose

LocalBrain can display highly sensitive local information. This policy defines the boundary between shareable source code and private runtime data and governs persistence, external access, and disclosure.

## Repository Boundary

The Git repository may contain:

- application source code
- schemas and migrations that contain no user data
- generated or synthetic tests and fixtures
- shareable documentation without private paths, source names, ticket identifiers, copied conversations, or credentials

The Git repository must not contain:

- SQLite databases or database journals
- Claude or Codex session JSONL
- indexed note or document contents
- Task Runner prompts, evidence, streams, or result artifacts
- exports, logs, credentials, tokens, or environment-specific secrets
- screenshots or fixtures containing real local or company information
- machine-specific workflow inventories and handoff context

`.gitignore` is a fallback guard. The primary protection is keeping runtime data physically outside the repository.

The privacy check distinguishes the exact compiled source
`crates/core/src/backend/insights/runs/process.rs` from generated Run
output. That one path remains subject to content scanning; it does not allow
other files under `runs/`, runtime JSON/JSONL, logs or databases into Git.

The Markdown code-literal oracle at
`crates/core/tests/native_rendering_fixtures/code_literals.json`
contains one reviewed synthetic email token for autolink behavior. The checker
allows only that exact token at that exact path. Other addresses and all
non-email sensitive-content checks remain enforced, including on that fixture.

Public documentation describes LocalBrain's supported installation, behavior,
and integration contracts. Names and relationships from an operator's private
local project inventory belong in local context, including when documenting
optional model installation or development validation.

## Private Harness Experience

[Harness Improvement](../harness/harness-improvement.md#consumer-evidence-layout) has a separate consumer-owned agent experience store. Its binding/index and stage, improvement, and comparison records may use the ignored local `docs/evidence/` layout after exclusion, ownership, access, and tracked/staged checks pass. These records are separate from application runtime data. Link original inputs and outputs instead of copying private Session or document bodies into the harness store.

Keep completed private bindings, identifying locators, experience indexes, records, and exchange receipts out of tracked documentation and the harness import manifest. Shared blank templates and schemas remain versioned under `docs/agents/`; explicitly selected public records/catalogs may be versioned under `docs/evidence/`. They do not share ownership with the ignored local outputs. The [setup operation](../../agents/operations/harness-improvement.md#configure-local-experience) owns binding discovery and conflict handling; an ignore rule does not untrack existing files or authorize publication.

## Local Persistence

### Reviewed Learning

Reviewed learning lessons, source snapshots, answer/confidence/self-assessment
history and visibility choices are durable private DB content. Importing a local
packet does not send it elsewhere or train a model. Learning routes make no
external calls; an official-source link opens only by explicit user navigation
with referrer suppression. Private lesson packets and captures stay outside Git.

### Runtime Storage And Search

The default runtime directory is:

```text
~/Library/Application Support/LocalBrain
```

It contains `localbrain.db`, private `session-sources.toml`, bounded schema-migration recovery copies, and Run artifacts. `LOCALBRAIN_DATA_DIR` may override this location; runtime paths inside a Git repository or the source/installed package are rejected. The data directory uses owner-only permissions and the primary DB uses `0600`. A versioned recovery copy is local-only, is validated before use, and is never overwritten during its retention window. After successfully committed initialization and current-contract/integrity validation, inactive owned migration copies are retired, keeping at most the newest eligible copy for seven days. Failed initialization and uncertain or active files preserve recovery copies. Manual backups, saved reports, and live SQLite sidecars are outside automatic retirement. [macOS Installation And Local Storage](installation-and-storage.md) owns setup, supported commands, and the detailed retention boundary.

Natural-language search keeps activation/settings in `<data>/natural-search.json`
and all derived text spans, provenance locators and vectors in
`<cache>/natural-search/`. Shared public model weights never contain source text
or queries. Model inference uses verified local assets offline; page visits
cannot download them. No automatic query history or feedback archive is written.
Web `serve` logs requests to the console by default. `--no-access-log` disables
the logs and takes precedence over the compatible `--access-log` flag. Logs show
the client socket address, method, encoded path with its values, HTTP version,
status and time to response headers on stderr. Paths that return 404 are visible.
Query strings, headers, cookies and bodies stay out of access logs. The web
startup line prints the loopback listening URL. The server creates no log file.
Browser history can retain submitted URLs. The bounded [app navigation state](navigation-and-history.md) additionally keeps up to50 recent URLs, numeric scroll positions and view selections in window-scoped sessionStorage; it copies no conversation/document bodies and creates no DB or server-log archive. Private benchmark
queries, judgments and raw results must remain in caller-owned private output
outside Git; tracked fixtures and reports contain authored synthetic
material. See [Natural-Language Search](natural-language-search.md) for current
eligibility checks and stale-evidence refusal.

Shared toolbar sidebar visibility stores only a collapsed/expanded token in
per-window sessionStorage. It creates no DB/global setting, content snapshot,
external request or telemetry; the current window/session owns its lifecycle.

`session-sources.toml` stores a numeric source PK, display label, provider kind,
local root/Home paths, color, order and registration enablement. It contains no credential, account identity,
or Session content, is created with owner-only permissions, and remains outside
Git. Removing or mistyping an entry is configuration state, not deletion
authority: the registry row and normalized descendants remain in SQLite.
Synchronization stores only application-generated, 500-character-bounded source
health explanations; raw parser exceptions and Session content do not enter the
health field or API report. A successful scan preserves collected Session
history after native originals disappear and records independent presence.
Stored conversations, Usage, pins and relationships remain private in SQLite;
unknown presence never establishes deletion authority. Separately, a successful
scan may remove the normalized projection of a present metadata-only stub under
the [Session eligibility contract](session-ingestion.md#session-eligibility),
after confirming that parsing yields no Activity
Event, no Usage Record, and no admitted skill observation; LocalBrain never deletes that native file, and a later
sync can import it after meaningful growth.

Private rebuildable simulation/preview results live under
`~/Library/Caches/LocalBrain`, selected by `LOCALBRAIN_CACHE_DIR`.
Public pretrained weights remain in the user-level Hub cache;
private prompts, vectors, source excerpts and reports never enter that cache.
The [installation/storage contract](installation-and-storage.md) owns configurable
roots and the explicit upgrade command. Migration preserves source content,
the main DB and saved Runs; it never publishes them.

### Web Terminal

The optional macOS web [Terminal](terminal.md) keeps shell output, VT screens,
tab metadata and layout in bounded manager memory. Neither input/output nor an
environment/credential dump is persisted, indexed, attached to Sessions or sent
to a connector. Private cache files contain only optional engine setup, owner-only
IPC/lock and process identity. Service stop/reboot drops the screen state; backups
exclude it. User-run shell commands retain their ordinary filesystem/network
behavior and shell history rules. The manager itself does not record transcripts.

### Maintenance And Personal Insight Evidence

An in-app Task Runner stream remains a private Run artifact used for the Run Console and result parsing. It must not be re-imported as a Session, Usage Record, Local Context document, Activity Event, or search row. The selected Claude or Codex runner's persisted native JSONL is the sole Session and Usage source for that execution; maintenance policy keeps its content and resolved child content out of ordinary activity and search consumers while their direct real-model Usage Records remain eligible for cost totals.

The personal insight evidence producer is a read-only projection of currently normalized primary work Session messages. Its bounded excerpts and question are private values; the producer alone does not persist them, log them, open native files, call a model, or transmit them. The versioned core guide and category playbooks are local package resources; they contain no user's Session content. Only an explicit Insights analysis submission freezes a manifest and sends selected excerpts through Codex CLI using the selected local `CODEX_HOME` profile to that model service. The one-Run manifest, exact prompt, structured response, locally validated result, CLI diagnostics, and Markdown report live under private `personal-insight-runs/<id>/` outside Git. Reports do not expire automatically and can be downloaded repeatedly; no file is copied into a work location by analysis alone. The CLI runs without native Session persistence or model tools, preventing its generated conversation from becoming future behavioral evidence. Observed tokens are retained on the independent Run row before report validation and projected into canonical Usage Records through a metadata-only Maintenance Session accounting parent. This parent contains no conversation, events, or search text; it remains outside ordinary Sessions and future analysis evidence. The selected Codex source owns the usage, while Project attribution stays unassigned. The explicit ephemeral-analysis producer is separate from the native Maintenance Task Runner stream boundary above. A deleted or changed source Session does not erase the frozen report; current-reference checks must label it unavailable or stale if re-evaluated. The historical skill-use ledger is not a substitute for retained Session text.

Recognized provider-internal Codex guardian JSONL follows the same content boundary without becoming a LocalBrain Run: LocalBrain retains only its normalized Session metadata, parent relation, and direct Usage Records. Approval-review prompts and decisions, including embedded Session history, remain outside Activity Events, search, question counts, and ordinary Session/Subsession presentation.

### Pure Workflow And Candidate Descriptors

Workflow Episode and direction descriptors are ephemeral derived state. Their
opaque Episode key hashes only the length-delimited numeric source ID and
source-native Session ID, while serialized output excludes that native ID,
source paths, messages, document bodies, excerpts, and opaque provider payloads.
The pure contract persists no graph, reads no local or external source, and
starts no connector, model, embedding, scan, or maintenance work. Any later
projection may use only already-approved normalized metadata and evidence under
their existing retention rules.

Workstream candidate descriptors follow the same private, ephemeral boundary.
Their pure normalizer accepts only supplied canonical metadata/reference facts
and proposed pairs. Artifact scope/identity and source occurrence identity are
hashed before serialization; raw paths, source-native Session/occurrence IDs,
bodies, excerpts, opaque payloads, and extra input fields are not copied.
Attributed bounded titles, Session source IDs, local Session destinations,
opaque evidence keys, observation/source states, and coverage may be returned.
Candidate/membership authority remains inferred, distinct from source evidence.
Unknown timestamps and partial coverage never become fabricated progress or
global discovery claims. No candidate, review assertion, organization link,
cache, or feedback label is persisted by this contract, and no source, remote,
model, synchronization, or filesystem operation occurs. Its fixtures and
validation use synthetic data only.

### Explicit Experimental Input And Review

The isolated work-reconstruction experiment is a separate, explicit bounded-text
boundary; it does not relax the metadata-only Focus or candidate contracts.
It accepts only a supplied fixture or an explicit existing database plus frozen
source/time/record manifest. After the owner selects current LocalBrain data,
the operator may resolve that named database from its configuration and explicitly
prepare a bounded chronological sample through the selected cutoff. There is no
default-open behavior on import, help, ordinary app entry, or command invocation.
Independent expectations are required for quality scoring; an explicit unassessed
execution check may retain unknowns but may never generate its own answer key.
Eligibility/permission checks
precede selected indexed-text reads; raw tool payloads, native source files,
metadata/reference-only bodies, disabled sources, and source-body payloads are
excluded. It performs no initialization, migration, synchronization, connector,
model, external request, source mutation, or legacy cleanup.

Private manifest values, expectations, evidence spans, generated labels, and
detailed results remain on the local machine outside Git and hosted-agent
inputs/tool output. Default command output is fixed status codes only; even
non-identifying aggregate sharing is explicit. All command-generated output,
including supplied-fixture results, belongs in a new owner-only directory outside
the repository, with an explicit owner/expiry and a bounded complete report.
Reruns cannot overwrite it. Task scratch is removed on completion/failure/cancel;
retained results need owner-managed expiry cleanup because no scheduler is added.
No full database copy or permanent archive is created. Synthetic tests alone
cannot establish private extraction quality or approve production transition.
The current [experimental contract](work-reconstruction.md#isolated-work-reconstruction-experiment)
owns exact caps; the [Developer Guide](development/work-reconstruction.md#operations)
owns invocation and file shapes. The approved experiment's
[Feature](../../plans/feature/feat-0095-bounded-work-reconstruction-experiment.md#review-allowance-disposition)
owns its one-time human-review allowance and remaining availability. Unknown or
spent review budget cannot be treated as available; reproduction, replay and
documentation cleanup create no allowance or reset. Unresolved expectations or
unassessed corrections return insufficient evidence rather than a new review batch.

### Simulation And Passive Inspection

The current [full-Session simulation](auto-work.md#full-history-simulation-producer)
uses exhaustive eligible history rather than that bounded sample, only for its explicit CLI. It accounts for all
stored Sessions and reads all nonempty user/assistant message content of
primary/full work Sessions through a read-only SQLite connection. Maintenance,
subsession, metadata-only and non-message content remain excluded. No new source
ingestion or context-document body expansion is implied. Unknown dates do not
exclude otherwise admissible content.

Its explicitly selected private directory outside Git owns a source-bound
inventory/cache SQLite file, an ownership marker, progress, the current report
and at most one previous report. Locators, attributed titles, hashes, vectors
and inferred memberships are private; complete raw message bodies are not
copied. The cache expires after 30 inactive days, enforced on the next execution,
application startup or explicit storage cleanup;
status rejects expired state. Purge removes only this owner's derived files
under its writer lock and retains the minimal ownership marker/lock. There is
no background cleanup scheduler or source-file deletion. Current inventory
replacement removes unused vectors; successful model replacement prunes old
namespaces. Interrupted work retains checkpoints until resumed or purged.

Only explicit local model inference is admitted, with verified already-installed
asset fingerprints and local-files-only native tensor/tokenizer loading. No remote
code, network request or telemetry is used by inference. These application controls
are not an OS-level network sandbox. No training, asset download or external inference occurs.
CLI output is fixed codes unless `--show-counts` explicitly
opts into aggregate disclosure. Model/library output is suppressed; private
results remain local. This simulation does not change the old sampled comparator or
authorize production organization, correction, migration or legacy retirement.

Model setup is a separate explicit operation: the native optional-model runtime and
`models install embedding` own pinned public assets and the private
`localbrain.semantic-model/v1` manifest. Installation accepts only pinned public
assets and no private content argument. The packaged simulation defaults to that
manifest. Compatible existing installed-asset manifests can be supplied
explicitly. The
[installation contract](installation-and-storage.md#optional-local-models) owns
feature prerequisites, downloads, shared public cache paths, and offline reuse.

The full-history affinity viewer consumes this same finite
owner without creating another private store. A shared lock guards passive reads;
owner, expiry, source binding, bounded report shape and whole-source freshness are
checked before display. Exact quoted spans are independently verified against
current original records. Only one derived index may live in process memory,
invalidated by report or source DB/WAL changes; browser history holds viewport/
Trace coordinates and edge visibility, not evidence. GET never renews expiry, deletes artifacts, starts
model work, ingests or changes organization. Missing/stale/expired/invalid results
are explicit, not replaced by the previous sample. No private screenshot, title,
quote or inventory enters tracked/browser-test evidence; fixtures are synthetic.

### Public Model Assets And Synthetic Trials

Explicit [native model installation](installation-and-storage.md#optional-local-models)
can install the allowlisted pinned public Qwen3-4B and Qwen3-8B assets
into the user-wide Hugging Face Hub cache, with distinct explicitly selected
owned installation-metadata directories outside Git.
Unknown models, unpinned revisions and mismatched existing ownership are rejected;
Installing an additional model preserves the existing registrations and assets.
Installation takes no private-source arguments,
uses no authentication token, and contacts only the official public model host
and its asset delivery endpoints. The shared cache holds only public base-model
assets; LocalBrain's
owner/lock/integrity manifest stays in its metadata directory. Cache resolution
follows the canonical [shared cache configuration](installation-and-storage.md#storage-ownership-and-configuration).
V2 manifests use Hub-relative snapshots confined to the selected model repository;
legacy v1 manifests retain their app-local resolution. Public assets are retained
for reuse independently of evaluation expiry and are never purged by app cleanup.
Private source data, embeddings, reports, and execution records stay project-owned.
Future trained LoRA adapters, checkpoints, and merged models require durable
private project storage and backups including base-model revision and training
provenance; they must not overwrite shared public weights or be treated as
disposable download cache. No training functionality is introduced here.
Interrupted public downloads are resumable installation state. The current
installer uses HTTPS. The legacy `--xet-cache` registration argument validates
an empty owned directory only when uncached files need transfer. Current
inference runs separately against verified local assets. [Native model operations](development/model-tools.md)

#### Retired synthetic trial procedures

The following controls describe the historical Python model trials and their
retained evidence. The native runtime has its own installation and inference
contract. [Retired work-context trials](../../plans/research/retired-python-research-tools.md#work-context-trials)

The former optional Xet transport used a new empty private task-owned directory, selected
before the client import, with chunk/shard caches disabled. Its public transfer
diagnostics are temporary: remove only the verified task-owned scratch after the
installer process exits. Durable model assets must not depend on that directory.

In those trials, inference ran separately with offline and telemetry controls,
an outbound Python socket guard and local safetensors. The work-context
evaluation admitted only repository-owned synthetic cases and refused database
paths and remote code.
Quoted outputs and model identity stay in an owner/lock-protected private report
and per-case checkpoint with 30-day inactivity expiry; unknown files prevent
cleanup or adoption. Fixed CLI diagnostics disclose no prompts/output. Every
thinking-mode response discards reasoning tokens without decoding or persistence;
only counts and the final answer are retained. Staged inference uses validated
source quotes, never reasoning traces or invented summaries as new evidence. Every
classified/selected-strategy decision selects a bounded answer code against original
context; only explicitly selected source evidence is projected into output.
Its trace contains span IDs, inferred categories and unit numbers, not private
prompt copies or hidden reasoning. Sentence enumeration imposes a finite packet
bound and refuses overflow rather than dropping source content. These inferred
choices carry no confirmation or instruction authority. Every
field retains its exact quote, speaker and locator; a valid quote does not prove
semantic entailment, completion or user confirmation. The synthetic quality
gate precedes any separately implemented private-corpus consumer. No training,
external inference, automatic source access or legacy/organization write occurs.

The explicit evidence-first strategy uses semantic labels to assess
literal source facts and membership before projecting units/relations. Only
selected original spans become citations; relationships automatically abstain
when the model judges support missing or conflicting. This is not a guarantee
that all unsupported interpretations are recognized. No user-confirmation tasks
or source/organization writes are added. Its
content-free trace records derived span IDs, semantic assessments and withholding
reasons, never hidden reasoning or invented summaries as evidence. Synthetic
evaluation retains completed refusals and semantic failures for replay in the
same finite-lived evaluation owner. Changed/corrupt observations refuse reuse;
at most one extra incomplete-case attempt follows a clean interruption, while an
unclean in-flight crash refuses restart. The holdout prerequisite reads only a
complete same-candidate synthetic report and revalidates its observations/gates;
it neither discovers a private source nor grants production admission.

The separately invoked protocol diagnostic admits only its repository-owned
synthetic fixtures and the existing pinned 8B model. It shares the evaluation
directory ownership, exclusive lock, atomic checkpoints and finite expiry, but
keeps completed failures for replay and refuses changed configurations instead
of overwriting unexpired observations. Reports may contain those synthetic
prompts and final short answers, never private source text or hidden reasoning.
The command accepts no database, private input or holdout argument. Rendering
hashes, code token IDs and resource counters support diagnosis; completion never
authorizes a production consumer or relaxes model admission.

The separately invoked role-formulation comparison likewise accepts only its
frozen synthetic suite. It retains the same source attribution, installed-model
offline boundary and expiring evaluation owner; its recorded prompts, focused
spans, relation quotes and answer/token audits contain synthetic evidence only.
No reasoning traces are requested or retained. Every actual choice attempt is
reserved in the checkpoint, including choices inside the unchanged relation
pipeline. Completed incorrect/refused observations are preserved; changed config,
corruption, exhausted budgets or unknown in-flight duration cannot silently reset
the comparison. No private-input/DB/holdout path or product mutation is added.

The explicit source-claim adapter trial uses one frozen installed-8B
candidate on synthetic records only. Native identity, source revision, speaker
and coordinates come from the host; model interpretations and scoped fulfillment
judgments retain distinct inferred provenance. It shares the evaluation-store
owner/lock/atomic/30-day inactive retention rules in a new namespace, without
adopting old reports. Completed invalid, refused and semantically wrong outputs
remain available for generation-free replay; changed configurations, corrupted
checkpoints, expired trials or unclean in-flight reservations cannot reset the
same trial. Caught interruptions consume their reserved attempt rather than retry
it. Default CLI diagnostics contain no source/output text. Original holdout is
reachable only after revalidated same-candidate development gates and a primary
semantic review receipt; it is still synthetic, never a private input path.
No training, download, private source/DB access, product consumer,
organization mutation or legacy deletion follows from the trial.

### Sample Inspection And Workflow Runtime

The previous-sample Auto Work viewer is a narrow local consumer of the
experimental extraction contract. A single `auto-work-preview/current.json`
under the configured private cache directory retains an owner/version, seven-day
expiry, bounded frozen manifest, digest, sample counts and extraction output.
It does not retain full source bodies, native files, a DB copy, source paths,
credentials, or a report history. This is purpose-owned product preview state,
not task scratch; refresh atomically replaces only valid owned output and a
subsequent visit removes expired owned output. Unknown files are never overwritten.

The viewer reads only current eligible indexed spans for provenance checks and
local presentation, then renders escaped evidence without browser storage or
external requests. GET starts no extraction; an explicit same-origin local
refresh uses fixed configured source paths and unchanged caps in an isolated
command. Responses are private/no-store, errors are bounded fixed messages,
and private content, group labels, counts and screenshots never enter hosted
agent output. Tracked fixtures and browser evidence remain synthetic. Neither
viewing nor refreshing changes Workstream/Thread, source, or legacy state.

The database-backed workflow Focus projection follows the same local boundary.
It may read normalized Session/source/workspace identity, privacy-minimized
reference keys, user organization links, bounded Related Materials, direct-child
metadata, and persisted Atlassian structure-reference identity. Serialized
reasons hash Git roots and never include a repository path, native Session ID,
source path, message or document body, excerpt, search text, opaque payload, or
credential. Safe external destinations already admitted by the Related
Materials contract may remain navigable evidence. The projection writes no
graph or cache and triggers no filesystem, connector, network, Refresh, model,
embedding, or synchronization operation.

Workflow assertions are private, user-owned runtime state in the local
database. They retain opaque stable Episode keys, optional current Session row
IDs, exact bounded relation/lifecycle values, supersession identity, UTC action
time, and an optional trimmed note of at most 1,000 code points. The optional
note is private local text and stays out of tracked fixtures, logs, telemetry,
prompts, and external requests. Assertions copy no Session message,
Document body, source path, native Session ID, opaque provider payload, or
credential. Session deletion nulls only lookup aids; it cannot delete the
ledger. Create, correction, reopen, undo, history, and projection overlay
perform no source, connector, network, model, embedding, training, Refresh, or
external-system operation.

The Session Workflow Focus route serializes only that bounded projection plus
local presentation labels and correction metadata. The correction POST accepts
only exact bounded form fields; its optional note enters only the private
assertion ledger, and fixed error responses never reflect a submitted note,
exception, source-native identity, raw path, body, or connector detail. Its
browser controller derives coordinates and transient interaction state in
memory. For one enhanced success reload it may place only version, route path,
expiry, selected opaque Episode key, bounded disclosure keys, scale, pan,
scroll coordinates, opaque boundary focus, and a fixed result code in
`sessionStorage`; it stores no title, note, evidence content, URL destination,
source identity, native Session ID, or path, and consumes and removes the
record once. Focus changes and corrections fetch no second Session or source
body; evidence links use only destinations already admitted by the Focus
projection. Tracked route tests, browser fixtures, and screenshots use
synthetic records only.

### Source Removal And Local Recovery

Removing a source from LocalBrain must be distinguished from deleting the original local file or note. The application must not delete an original source as a side effect of unregistering or purging its index.

Settings provides private local backups and restart-only restore under the [Local Recovery contract](desktop-app-and-settings.md#local-recovery). Restore accepts a backup from this installation on the same computer with a matching current database schema; a different-schema backup must be restored with its original app version. Replacement is explicit: schedule the restore, quit the app and any separate server, then restart. A pre-restore recovery copy supports rollback on failure. Backups include the database and app-owned settings/model-registration metadata, but exclude original Sessions and Documents, public model weights, caches, logs and external credentials. A backup ZIP contains private data and must be kept separate from the program distribution ZIP.

The bounded recovery operations do not provide general export, encryption or broader corruption/schema recovery. Explicit cache cleanup is limited to owned inactive derived data and must not follow symlinks into external content. Automatic [migration-copy retirement](installation-and-storage.md#bounded-recovery-and-cleanup) is a separate bounded storage operation; neither it nor same-installation restore supplies those wider recovery controls.

## Source Persistence Modes

External connectors should support explicit persistence behavior per source:

| Mode | Local persistence |
| --- | --- |
| `reference` | Identifier, link, and minimal metadata only |
| `cache` | Fetched content stored temporarily with an expiry policy |
| `index` | Approved content retained in the local search index |

No connector may silently promote content from `reference` or `cache` into durable `index` storage.

## External Access

- External systems must be accessed only through capabilities approved for the selected integration.
- Atlassian external integration begins read-only.
- Local Source Instance records may store a stable local key, provider/service identity, display name, and a shape-validated Gateway alias or canonical Atlassian Cloud ID, but never arbitrary opaque values, site URLs, credentials, access tokens, sampled content, or raw connector payloads.
- Capability observations retain only versioned logical-operation names, a schema fingerprint, availability, timestamps, invalidation, and bounded error evidence. They are refreshed explicitly rather than on startup, page load, search, or ordinary preview.
- A version-controlled allowlist must map logical reads to exact provider targets and validate bounded arguments before dispatch. Runtime rows, model output, prompts, or caller-supplied tool names cannot grant external writes.
- The external-sync maintenance path requires a host-side executor that receives only a pre-authorized dispatch. Provider arguments and returned content stay in private Run artifacts; query projections and call-accounting rows contain no arguments or provider content. Claude or Codex receives only the validated local evidence and cannot access broad external tools in that Run.
- Applied Atlassian facts are private runtime data: manually registered or
  strict-Sync-created Site domains and Item identities, exact URLs, read-only
  URL container descriptors, remote identifiers, bounded metadata, source
  bodies, normalized text, hashes, freshness evidence, local notes, Topic/Tag
  vocabulary and assignments, and FTS rows remain outside Git. A derived URL
  descriptor is not persisted as Space identity and never changes `space_id`.
  Remote metadata cannot contain Jira description or Confluence body; approved
  body content is stored in its separate source-preserving table and reaches
  the content-role FTS row only under explicit indexed coverage.
- Derived Atlassian sightings are private runtime data. They may retain an eligible primary work Session or enabled Local Context Document identity, event/line/occurrence locator, an exact observed URL or a safe persisted normalized Session-projection locator, normalized URL, and optional bounded title/remote-ID observations from an approved read result. A projected locator must not be presented as unavailable original spelling. Sightings must not retain a Session or Document excerpt, opaque tool arguments/results, comments, attachments, command output, or maintenance/subsession content.
- Approved Atlassian structure-reference evidence is a separate private runtime
  owner from Item sightings. It may retain stable Site/service/reference
  identity, one canonical or alias safe locator, eligible Session or Context
  Document local identity, bounded event/line/ordinal location, optional
  non-authoritative container hint, and timestamps. It stores the privacy-safe
  locator for both Session and Document evidence, not an authoritative
  Document's arbitrary query spelling, source excerpt, raw query/JQL,
  credential, opaque payload, remote content, or Item local/organization state.
  Removing the last evidence may derive archived availability but does not
  require deleting the stable reference identity or safe locator history.
- Source-neutral Session reference evidence is private, source-derived runtime data with retained historical reference identity. It may retain an eligible primary work Session and source path, event/line/ordinal locator, opaque grouping key, shared resource FK independent of Document or Atlassian registration rows, bounded observed issue/file/host-path identity, safe normalized HTTP(S) destination, approved tool name/call identity, completed success/failure outcome, extractor fingerprints, counts, and bounded diagnostics. Visible generic URLs discard credentials, fragments, and all query material. The shared static Atlassian locator may inspect only its bounded family-specific query allowlist ephemerally, then retain a canonical safe locator containing only the identity projection needed to distinguish the reference. Jira Issue query identity canonicalizes to a query-free `/browse/{ISSUE_KEY}` path. A Confluence Page keeps its valid Space/Page path when available; otherwise it may retain only canonical positive `pageId` on `pages/viewpage.action`. RapidBoard may retain canonical positive `rapidView` plus one validated `projectKey` grouping hint; Filter and Dashboard may retain only canonical positive `filter` or `selectPageId`. It never retains raw query, JQL, arbitrary filter text, tokens, or unrelated parameters. Semantic Session grouping excludes locator spelling and container hint. Approved Atlassian calls correlate only bounded call/result identity fields and never initiate a provider request. It must not retain message excerpts, credentials, URL fragments, unapproved query material, opaque arguments/results, remote content, Maintenance content, or Subsession content. Reconciliation may delete only these source-derived evidence rows; shared Resources, Documents, remote facts, notes, classifications, and organization links remain separate owners. Removing a Document binding or optional Atlassian registration does not cascade into Session evidence; the [Session reference contract](data-model/workspace-and-session-activity.md#session_reference_evidence) owns reconciliation and retained-evidence lifecycle.
- Atlassian browse, Add orientation, URL preview and registration, access setup,
  search, detail reading, local classification, local relationship edits, local
  evidence Sync, and refresh preview use only persisted local state and explicitly
  supplied, locally validated action inputs. They must not send a query, result, or local content to Atlassian or an AI service. Strict
  Jira Issue or Confluence Page recognition may create a local Site, Item, URL,
  and evidence rows during Sync, but never a binding, credential, Source
  Instance, remote fact, or persisted Space inference. Each source is atomic;
  a failed source publishes neither partial rows nor a resolver-cache identity
  for later sources. Local evidence Sync receipts contain only bounded counts,
  fixed reason codes, source kind, and local numeric ID; they remain
  process-local, expire, and are never persisted. Provider is never inferred
  from URL content; credentials and tokens are never accepted. Invalid input or
  failed local setup creates no partial rows and triggers no remote lookup. The
  [Atlassian product flow](atlassian.md#atlassian-explorer-add-connections-sync-and-refresh)
  owns the user-visible flow, and [Atlassian access constraints](atlassian.md#external-access-and-synchronization-constraints)
  owns request limits, dispatch, and transaction boundaries.
- Connected candidate discovery and refresh require explicit submission through an authorized Source Instance. Candidate results and per-target manifests are private runtime evidence, never authorize automatic bulk registration, and must not imply complete company-wide enumeration.
- Validated remote results may update only their approved remote-state and content owners. They must not overwrite local attention, notes, Topics, Tags, Workstream/Thread relations, or other user-owned organization state.
- Reference coverage rejects remote metadata and body persistence; metadata coverage rejects bodies. Explicitly downgrading indexed coverage removes the stored body and rebuilds the remaining eligible identity/local FTS roles, while ordinary failure or unavailability never performs that destructive downgrade.
- Due timestamps are local advisory state and perform no external or model call. Failed, unavailable, and not-found checks retain last-known content and local organization until an explicit destructive local action.
- External writes require a visible preview, attribution, and explicit user confirmation unless a separately approved integration defines persistent selection as authorization.
- Local content must not be sent to an unapproved AI, embedding service, website, repository, or person.
- Generated summaries must preserve provenance and must not present inference as confirmed fact.
- Connector failures, stale content, and inaccessible sources must remain visible rather than being represented as current data.

## Credentials

Credentials should remain managed by the operating system, Claude CLI, Google Cloud CLI, or an approved gateway. LocalBrain must not copy credentials into its SQLite database, Run evidence, logs, tracked configuration, or documentation.

## Source Consent And Permissions

- Sources should be explicit and inspectable, including indexed paths, files, note accounts, and external scopes.
- Apple Notes access is optional and uses local macOS Automation. The operating system may request permission on first connection.
- Source-specific exclusions and retention controls must be implemented before broad automatic indexing.
- Error pages and logs should avoid full prompts, note bodies, session excerpts, credentials, and connector payloads by default.

## Tracked Examples

Tracked examples, tests, screenshots, and documentation must use synthetic names and content. Real Workstream titles, local absolute paths, ticket identifiers, Slack links, note text, and session excerpts belong only in local runtime data or ignored working context.

## Repository Enforcement

- `scripts/check-repo-privacy.sh` scans every tracked and non-ignored untracked candidate before commit.
- `.githooks/pre-commit` runs the same check through the repository-local `core.hooksPath` configuration.
- `.privacy-patterns.local` provides a local-only literal denylist for private names and phrases that generic detection cannot identify.
- `.privacy-allowlist` holds every reviewed file and match exception. The scanner keeps three fixed rules besides it: `.env.example` is allowed, `crates/core/src/backend/insights/runs/process.rs` is source rather than a runtime artifact, and the scanner does not scan itself. Forbidden environment, runtime-artifact and credential file types cannot be excepted.
- A line with one exact path (no tab) admits a reviewed binary or media file, or public vendor text that may collide with the local denylist; the secret, personal-path, email and Git identity checks still apply to that file. A `path<TAB>match` line accepts exactly that match of the content checks in that one file; every other match in the file is still reported, and the list itself is checked against the matches it names. A binary or media file with a reviewed match needs both lines.
- The list is published with the repository, so it records only public or synthetic values. Tests that need an address on purpose reuse the one synthetic address the list already records, with a `path<TAB>match` line for each file that carries it; tests that need a file path use a non-home path such as `/tmp/...`.
- The scanner reports matching file paths without printing sensitive matching content.
- Passing the scanner reduces accidental disclosure risk but does not replace human review of newly approved media, external connector output, or export behavior.
