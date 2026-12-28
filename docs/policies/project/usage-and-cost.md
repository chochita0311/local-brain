# Usage And Cost

This contract owns direct Usage Records, normalization and repair, frozen pricing and Project attribution, and Sessions Dashboard read models and behavior. It does not define provider billing or measure work quality.

## Usage And Cost Semantics

- Every eligible direct real-model primary, maintenance, and subsession Usage Record counts once for usage and cost. The Dashboard excludes Claude rows with exact raw model `<synthetic>` and Codex zero-request snapshots whose source total repeats prior history from periods, totals, price coverage, breakdowns, and usage-linked Session counts. A Claude `<synthetic>` assistant record can produce a stored Usage Record when it has a usage object. Its text stays in the provider original while available, outside the conversation, search, and mention projections. Search, Workstream organization, and Session-count metrics follow their own [Session Policies](session-ingestion.md#session-policies).
- Estimated cost is one locally reproducible USD trend value tied to an immutable, cited price snapshot. It uses API-equivalent prices except for the included Auto-review rule below. Codex uses the recorded Standard/Fast setting per token event when available; unmarked events use the source home's current setting as a documented estimate. Model prices change by their published effective date. Exact GPT-5.3-Codex-Spark uses the ccusage 20.0.17 GPT-5.3-Codex fallback at the selected Standard/Fast tier because OpenAI published no Spark token rate. Historical GPT-5.6 Fast long-context requests before August 5 and GPT-5.5 Fast long-context requests use separate, explicitly labeled ccusage-style extrapolation of their own dated short-context Fast rates. Unknown or incomplete pricing remains visibly unavailable and never becomes a synthetic zero, invoice, quota, budget, or actual-payment value. No other model borrows a related model's rate without an explicit decision and cited snapshot.
- A price snapshot may define a model-specific input-context threshold. The prompt count includes non-cached input and cache reads, plus cache writes for Claude context pricing. Each Usage Record uses base rates through the exact threshold and long-context rates above it. Crossing the threshold affects that request's estimate.
- Claude cache creation prefers a positive internally consistent ephemeral breakdown over a contradictory zero aggregate. Codex usage prefers every positive direct `last_token_usage` event, uses Session-cumulative subtraction only when the direct event value is absent, excludes copied spawned or forked replay prefixes, and ignores repeated zero deltas.
- Session synchronization owns normalizer-version repair. A changed Usage
  normalizer version automatically reparses every current file for the affected source and
  transactionally replaces only that source's native Usage Record set with the
  complete available-file union plus retained Usage for wholly or partially
  unavailable Sessions, while retaining historical price and Project snapshots.
  Unavailable inputs keep their prior result versions until actual reprocessing.
  Independently recorded ephemeral-analysis accounting is preserved.
  It does not replace unchanged Session, Activity Event, search, or reference
  evidence merely because Usage pricing or normalization changed. Users do not
  manage this with an aggregate-reset button.

## Git And Project Attribution

- Each Usage Record freezes its Project attribution when first observed. Historical usage groups by that snapshot rather than current workspace or Git metadata; later Git discovery and path changes affect only newly observed records, and unassigned history is not reconciled silently.
- Git branch metadata belongs to the Session that observed it. A workspace retains its working path and containing Git repository root, not one historical branch value.

The syntax, safety, local-reference, highlighting, and consumer boundaries for these reading surfaces are owned by the [Markdown Rendering Contract](markdown-rendering.md).

## Sessions Dashboard

The Sessions Dashboard must keep three time concepts distinct: observed Session span, estimated active time, and any source-supplied running-turn duration. Estimated active time uses event segments whose consecutive gaps are at most 30 minutes, merges concurrent overlap once, and ends at the last observed event. Longest active segment is an estimate under that same rule and is not Codex's longest-running-turn metric.

Sessions Dashboard defaults to Daily with the latest 30 inclusive local-calendar days. Weekly shows the current and previous 11 Monday-based weeks. Monthly starts at the earliest eligible real-model usage date and presents each month's total separately. `All` and the ordered registered local AI Sources are peer scopes; each source profile remains independent even when multiple profiles use the same adapter. Source, range, Cost/Tokens, composition, and paired custom dates are reproducible GET state, and changing Source preserves the other valid analytical controls. Source and range options remain connected segmented controls, with subtle dividers between adjacent inactive options; the unframed source, range, and date controls sit directly above the overview. Both date controls display the active bounds, keep accessible start/end labels, and update the dashboard as soon as a complete date changes. If one changed bound crosses the other, the other bound moves to the same date. The four-metric overview reports Cost, total normalized tokens, usage-linked primary-work Sessions, and active days without explanatory subtitles; within this overview only the Session denominator excludes maintenance and subsession records. Incomplete estimated-cost coverage uses a compact `Partial` label, while no priced records remain visibly unavailable. The separate MTD, selected-period, and data-freshness context strip is not rendered.

For a custom date pair, the history chart spans from the first to the last bucket containing a positive value for the selected Tokens or Cost metric. The chosen date bounds and their aggregate remain unchanged. Daily history labels the first and last displayed dates plus each visible month's 1st and 15th; Weekly and Monthly keep their bucket-based labels and both endpoints.

History columns keep their minimum width and scroll inside the chart panel when
needed. Both horizontal end insets belong to the chart's scrollable content, so
the first and last columns retain the panel spacing at the corresponding edge
after resizing or scrolling to the end.

Cost is the default history metric and appears first in the Cost/Tokens switch. Bar-top values use rounded whole-dollar or compact whole-token labels without decimals; a positive cost below one dollar reads `<$1`. The chart's accessible value keeps the more precise formatted amount. The visible cost labels are Cost, Cost history, and USD while the amount remains a local estimate.

`Usage Record` is the canonical term across the Sessions Dashboard, persistence, parser, query, and engineering documentation. It does not mean one Session, request, invoice line, or Activity Event.

One composition family explains the selected records by Source, normalized Model, or first-observation Project snapshot. Project composition includes only `session_class=work` records, including work subsessions; all Maintenance records, including analysis accounting, are excluded from its rows, totals, share denominator, ordering, latest activity and evidence links. Overall usage, history, MTD/projection and Source/Model composition continue to include eligible Maintenance usage. Both full and visible-only projections apply this read-only rule without rewriting stored records or frozen attribution. Git-root or execution-folder identities, including home, remain valid; ordinary work without attribution is shown as `프로젝트 미지정`. The visible labels remain `By Project` / `Project`. The Project table directly follows its heading and controls without a scope explanation or separate total paragraph; it retains a work-specific empty state. Hidden Insights features remain hidden. Source composition groups by stable source identity with its configured readable label and provider cue, so `All` is traceable and its compatible total equals the exact source-row sum. The composition table shows one header row for identity, Tokens, Cost, Sessions, and the selected metric's share; further groups remain available through disclosure. Shares use only the compatible selected token or priced-cost denominator, while unsupported values remain unavailable. Raw model identity remains inspectable through the model name's detail, Project attribution never changes through a current-path lookup, and genuinely unattributed work stays visible as `프로젝트 미지정`. Per-row provenance, activity, price-coverage, and Session-evidence copy are omitted from composition. Price incompleteness remains on the cost metric. Detailed source synchronization health remains on Sources; source failure never hides previously calculated Usage.

The Sessions Dashboard does not surface a projected month-end cost. Cost mode shows the observed selected-period estimate and its partial-coverage state without a speculative secondary figure.

## Analytical Read Models

Activity time is derived separately from usage and cost. Valid Activity Event timestamps form per-Session segments: a gap of exactly 30 minutes remains continuous, while a greater gap starts a new segment. Segments end at the last observed event, are clipped with inclusive-start/exclusive-end range boundaries, and are merged across concurrent Sessions before estimated active seconds and the longest active segment are calculated. Observed Session span remains a separate first-to-last-event value. Single-event segments contribute zero inferred duration, and no value is extended to the current time. Local day and Monday-week boundaries use an explicit IANA timezone.

The Sessions Dashboard read model normalizes `view`, `source`, `metric`, `from`, and `to` GET state before querying Usage Records. Its accepted Source options are loaded in configured TOML order from registered Claude/Codex profiles, with `All` first; an unknown ID falls back to `All`. Old nonnumeric source-key links fall back to `All`. Exact filters use `sources.id`, while `provider_kind` remains only the adapter semantic for rules such as Claude synthetic exclusion and may be shared by multiple source profiles. Daily uses 30 inclusive local days, Weekly uses 12 Monday-based local weeks, and Monthly uses separate monthly buckets from the earliest eligible real-model usage date. Legacy `view=cumulative` links still produce monthly running totals but are absent from the visible range control. Valid paired custom dates replace only the bounds; malformed, partial, or reversed pairs retain the selected view, source, and metric while falling back to the view default. Token and priced-cost totals include direct real-model records, including maintenance and subsession records, while the usage-linked Session denominator includes only primary work Sessions. Claude records whose raw model is exactly `<synthetic>` remain persisted but are removed at the dashboard query boundary from dates, totals, coverage, breakdowns, and Session counts. The same boundary excludes Codex `last_token_usage` rows with zero request components and a source total that only repeats earlier history; those rows remain in the database. Records without usable timestamps remain explicit history limitations. Unsupported or incomplete pricing never becomes zero: the cost value is unavailable when none can be priced and carries a compact partial indicator when only some records can be priced.

Sessions Dashboard queries the existing Usage Record table for each new summary. Its `All` query uses the `(occurred_at, id)` index and source-scoped queries retain the `(source_id, occurred_at)` index. SQL limits candidate rows to the selected UTC dates plus adjacent source dates, then the native reader applies the exact inclusive-start/exclusive-end UTC bounds so source offsets do not change selection. The visible read opens disjoint ordinary-window, NULL-time, earlier-exceptional and later-exceptional cursors, opening the ordinary cursor first to retain its read snapshot. Concatenating NULL, earlier, ordinary and later rows preserves raw-time/ID order without a per-row heap merge or double counting. Unusable-time limitations remain explicit.

Monthly's earliest-date lookup reads index-ordered candidates only through the offset-safe earliest window. The rendered route streams selected rows and computes summary, history, and composition in one pass. Reusable row buffers and shared local-day and amount calculations reduce repeated work. Costs retain Decimal arithmetic in the same addition order, with existing exclusions, frozen attribution, breakdowns and public fields. Stored UTC times in the form `YYYY-MM-DDTHH:MM:SS[.fff|.ffffff](Z|+00:00)` are read directly, and amounts of up to 19 digits become Decimal coefficients without text-to-big-integer conversion; every other value takes the full parser, which yields the same instant or amount.

The default Daily, All, Cost, and By Source view can display the last complete summary for the same local database, time zone, and calendar day. The server stores this rebuildable summary in `sessions-dashboard.json` in the
private application cache. The snapshot records the main database and WAL
revisions. App-managed Session synchronization attempts refresh after a complete or partial
scan finishes and its cancellation check passes. With a saved summary, entry and reload render that summary immediately with the ordinary heading and refresh it in the background when the database has changed. An unchanged refresh keeps the existing content. When refreshed results differ,
the page swaps them if dashboard focus and date edits allow it. A focused
dashboard control or unapplied date edit defers the swap and offers
**최신 집계 보기**.

When there is no usable summary, the default request completes its first calculation before rendering the dashboard. A click from another page leaves that page visible until the complete response is ready. A failed refresh keeps any saved summary visible and offers a retry. If the first calculation fails, the dashboard shows the error and retry link. A fallback link loads the current summary with JavaScript disabled. In-page filter and history transitions wait for complete results before swapping views so focus and scroll can be restored. Filtered and custom ranges query the database for the requested view. Each other scope (view, source, metric, breakdown, range and time zone) keeps its last summary in the server process for the same main database and WAL revision and local day, up to the twelve most recently computed scopes; returning to one renders it at once, and any database write or a new local day computes it again. These caches are derived entirely from the committed Usage Records and have no effect on their stored amounts or source files.

While a scope loads in place, the pressed choice moves at once and one scan head runs along the summary rule, slowing while it waits. When the figures arrive it finishes its pass at a speed set by the distance left and the figures swap as it reaches the end, so the pass is never cut short; a cached scope shows one quick pass. If the load takes longer than a short delay (`--motion-busy-delay`) the previous figures stay visible but quiet. On arrival, history bars change from their previous heights when the series has the same length (otherwise they rise from the baseline), and headline numbers count from their previous values. Reduced motion shows no scan and swaps the figures at once.

After accumulating overall values and history, the shared projection admits only `session_class=work` records to Project groups and their compatible share denominator; work subsessions remain included. Maintenance is excluded before group identity, ordering, latest activity and evidence are derived. Source/Model keep all eligible records. The full compatibility read model still materializes its rows for MTD and price-snapshot details but uses the same selected-range projection. The rendered route omits unshown activity-time, MTD, projection, freshness, and price-snapshot detail calculations.

For every default or custom range, history buckets start and end at the first and last buckets whose selected metric has a positive value. The same rule applies to All and every registered source, source/metric/view switches, date changes, and direct or history navigation, across Daily, Weekly, Monthly, and legacy Cumulative views. The requested start and end dates continue to govern row selection, totals, date inputs, and URL state; only the rendered history bounds are shortened. Empty buckets between those endpoints remain visible to preserve calendar gaps. Default Daily and Weekly query windows remain 30 inclusive local days and 12 Monday-based local weeks, while their rendered bucket counts follow the selected data. If the selected metric has no positive bucket, its existing unavailable or zero-history behavior applies. Daily axis labels mark the first and last rendered buckets and the 1st and 15th of each visible month; Weekly and Monthly retain their regular bucket labels with both endpoints.

Cost is the default `metric` when the query parameter is absent or invalid. The visible metric control orders Cost before Tokens. History retains Decimal values for bar height, aggregation, and accessible detail while its bar-top display rounds to whole dollars or compact whole token units; positive costs below one dollar display `<$1`.

The same read model normalizes `breakdown=source|model|project`. It groups by numeric source ID with configured display name and profile color, normalized model while retaining raw identities, or the immutable Usage Record Project key; current workspace joins may enable a browse link but never change a historical group. Profiles sharing one adapter therefore remain separate source rows. Compatible shares use the selected supported token total or priced-cost total, and the `All` compatible total equals its source-row sum. The first eight ranked groups remain visible and additional groups use native disclosure. While expanded, the same summary control follows the additional rows, placing `Show less` at the bottom of the composition table; collapsing returns `Show N more` below the initial eight rows. Pointer and keyboard disclosure behavior remains native and works without JavaScript. Repeated hidden column headings stay anchored to their own cells so the expanded table's horizontal overflow remains inside its local scroller. Aggregate freshness consumes the persistent latest source-health attempt, success, status, and bounded error plus source-file stale/error evidence. Completed/empty is current; unavailable, configuration error, or scan failure requires attention; legacy rows without a source-level result retain file-status fallback. Previously calculated records remain visible and the last source success remains distinct from the failed attempt.

The read model retains model-group Session evidence metadata for compatibility, but the composition table does not render an evidence column. A single-Session destination is exact only when a model group contains one distinct primary work Session in the selected usage rows. The Sessions inventory has source and current-workspace filters, not a model-usage filter, so the read model does not generate an inventory URL for model groups with multiple or no primary work Sessions.

Current-month projection remains a non-persisted compatibility calculation in the full read model and is not requested or rendered by the Sessions Dashboard route. `calendar-elapsed-v1` divides source-scoped compatible MTD estimated cost by the timezone-aware fraction elapsed between local month start and next local month start. It requires three complete local days, a Cost view whose range contains today, and at least one priced Usage Record. Calculation time, source scope, input total, elapsed fraction, formula version, coverage, and freshness state travel with the internal value. It never updates Usage Records or their price snapshots and never runs for a historical-only range.

## Usage Normalization And Repair

Token usage is a separate derived-record lane from searchable Activity Events. Both adapters preserve one stable source-record identity, the raw model name, non-cached input, output, cache-write, cache-read, reasoning, source-total, and normalized-total semantics when those values are available. Claude input is already non-cached and its cache creation and cache read values remain additive. When Claude reports a zero cache-creation aggregate that contradicts a positive internally consistent ephemeral breakdown, the adapter uses the breakdown and records that bounded fallback. Each Codex `token_count` event contributes its direct `last_token_usage` when available; `total_token_usage` is Session-cumulative and is subtracted from the preceding observation only as a fallback. Spawned or forked subsession replay prefixes seed that cumulative baseline but do not produce copied records. The dashboard ignores zero request deltas even when the source total repeats earlier nonzero history; source input has cached input subtracted, and reasoning output remains an informational subset of output rather than an additional total.

Every directly observed Usage Record is eligible regardless of Session class or role. Maintenance Sessions and subsessions therefore remain excluded from ordinary Search and workflow statistics while still contributing their own direct usage. Current Claude and Codex observations carry a `direct` aggregation scope. LocalBrain does not persist a second parent rollup, so parent and child direct records are each counted once; the reserved `includes_children` scope requires a downstream rollup to exclude covered child records if a future source explicitly provides such an aggregate. A repeated source record updates one deterministic Usage Record, and malformed later evidence cannot erase a previously valid record. Session source files record the usage normalizer contract that processed them, and each Usage Record records its independent normalizer version. Unchanged file metadata is current only when this contract version also matches.

When a normalizer contract changes, ordinary Session synchronization performs a versioned Usage-only repair rather than requiring a user-facing aggregate reset. If any current file for a source has an older Usage contract version, synchronization reparses every current file for that source and reconciles their complete native Usage Record union inside one source-level savepoint: matching identities update, new identities insert, and obsolete source identities delete. It does not replace the Session, Activity Event, search, Atlassian evidence, or generalized-reference lanes merely because the Usage contract changed. This boundary preserves all observations when one Session identity spans several files. A repair identity inherits the closest prior price snapshot and frozen Project attribution unless an approved corrective producer explicitly assigns a new immutable snapshot to repair an invalid token or service-tier contract. Ordinary new records under an unchanged contract receive the snapshot and current Project evidence available when first observed. Immutable snapshot/model price lookups are cached for one source repair and each Session's Usage upserts are issued as one batch without changing identity, ordering, values, or savepoint rollback. Any parse or persistence failure rolls back the complete source replacement and does not advance its source-file contract versions. Source freshness retains the size and modification time observed before parsing, so bytes appended to an active JSONL during the read remain detectable on the next synchronization. The next unchanged synchronization skips all now-current files, making the repair idempotent. Missing accepted originals preserve their Session and direct Usage. Repair unions retained Usage for wholly or partially unavailable Sessions with current parsed observations; it neither deletes missing-file history nor stamps its versions current. Only available stale inputs trigger repeated repair. Independent insight accounting parents and their Usage Records also remain preserved.

Estimated USD cost supports local trend reporting. Provider billing and subscription credit accounting use their own records. Each Usage Record retains an immutable price-snapshot identifier, calculator version, calculation time, and explicit `priced`, `unpriced`, `partial`, or `failed` state. A growing source record normally keeps its cited snapshot. An explicit corrective producer can assign a newly seeded snapshot to existing records using reparsed native usage or sufficient retained evidence. The correction preserves prior snapshot rows, Usage IDs, token counts, and frozen Project attribution. Later publisher price changes require new dated snapshots and an explicit historical correction when appropriate.

The legacy ccusage 20.0.14/20.0.17 catalogs remain as historical evidence. API-equivalent prices come from frozen model-specific OpenAI and Anthropic entries with published effective dates, with explicit proxies for Spark and historical Fast long-context rates. The Codex adapter reads `thread_settings_applied` in file order: `priority`/`fast` uses Fast, `default` uses Standard, and unmarked/unsupported settings fall back to that source home's current config with provenance recorded in `capability_json`. GPT-5.6 Terra/Luna change on July 30, Sol on August 21, GPT-6 Astra starts on September 3, and GPT-6 Sol/Luna start on September 22. The pre-July-30 GPT-5.6 Priority 2x multiplier is labeled as a historical inference because an archived publisher tier table was unavailable. For other models, an exact model/tier/context combination with no published price remains partial; a Standard rate is not silently substituted for Fast. Exact GPT-5.3-Codex-Spark has no independently published API rate; the explicit proxy borrows ccusage 20.0.17's GPT-5.3-Codex Standard or Fast estimate in a separate labeled snapshot. Startup reprices previously unpriced Spark records and eligible partial Fast long-context records with explicit proxy snapshots, retaining Usage identity, tokens, and attribution. The dashboard excludes persisted Codex zero-request rows whose source total repeats earlier history, preserving their local source and database evidence.

`usage_model_prices` stores optional threshold and above-threshold component rates. Calculator v3 evaluates each Usage Record against its model’s prompt-token threshold, applies the base tier through the threshold, and uses long-context rates above it; compaction can return a later record in the same Session to the base tier. GPT-5.6 Fast long context before its August 5 API availability and GPT-5.5 Fast long context have no published applicable tier rate. The explicitly labeled ccusage-style proxy uses the contemporaneous short-context Fast rate, doubles input and cached input for requests above 272K input tokens, and multiplies output by 1.5; a separate snapshot label and source identify this as a trend estimate, never an official historical Fast long-context rate. New records select that proxy only for the matching model, date, tier, and request size. Claude's observed 1-hour cache writes use their separate publisher rate; Codex logs do not expose cache writes as a separate component, so that component is absent from the estimate. No catalog creates a runtime ccusage, network, or page-render dependency. Future unknown model names remain unpriced until a cited entry is added.

Each new Usage Record also freezes its first-observation Project attribution. A currently discovered Git root produces a `git:<canonical-root>` key; otherwise a resolved workspace produces a `path:<canonical-path>` key; missing evidence stays `unassigned`. Workspace ID, name, canonical path, Git root, basis, and attribution time are snapshots rather than live Project joins. Conflict updates preserve them, so a later Git initialization, path move, or workspace enrichment can affect only new records. Current `workspaces.git_root` follows current filesystem evidence and may change without rewriting historical usage. Legacy or previously unassigned records are not reconciled automatically.

### Codex Auto-review Pricing

Codex records with raw model `codex-auto-review` or `openai/codex-auto-review`
group under `codex-auto-review` and count their eligible recorded tokens. A
dedicated snapshot uses zero input, cache-read, and output rates for any date or
service tier, based on the included Auto-review policy for ChatGPT sign-in.
Incomplete token components still permit a zero estimate under this snapshot.
Malformed records keep their failed calculation state. [OpenAI Codex plan terms](https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan)

Startup corrects previously imported records by their exact raw model and Codex
source, including records attributed to a dated GPT fallback. It replaces the
derived model label and price snapshot and preserves Usage identities, token
evidence, and Project attribution. The stored raw model is sufficient for this
correction, including when the original Session file is unavailable. Startup
applies it idempotently without reparsing Sessions. Named models in Codex usage,
including API-key review requests that log `gpt-5.6-luna`, use their own pricing.

### GPT-6.1 Terra Pricing

Exact `gpt-6.1-terra` has separate immutable Standard and Fast snapshots effective
October 26, 2026, as dated by the [OpenAI changelog](https://developers.openai.com/api/docs/changelog).
The [official model page](https://developers.openai.com/api/docs/models/gpt-6.1-terra),
inspected October 31, lists Standard USD-per-million input/cache-read/output rates
of `1` / `0.05` / `5`. Fast doubles those rates. Each request above 272,000 input
tokens doubles input/cache rates and multiplies output by 1.5; the exact threshold
keeps base rates. Codex does not expose a separate cache-write component.

Startup fills only exact-model Codex records that remain `unpriced` under the
unavailable snapshot and have a supported frozen date, service tier and token
evidence. Already priced records, Usage identities, tokens, source ownership and
Project snapshots remain unchanged; repeated startup is idempotent. This catalog
addition requires neither normalizer-version changes nor a forced Session rescan.
Unknown prices remain unavailable, and `Partial` continues to indicate a genuinely
incomplete selected-period estimate. Dashboard GET never performs this correction
or fetches prices.

### GPT-6.2 Sol And Astra Pricing

Exact `gpt-6.2-sol` and `gpt-6.2-astra` have independent Standard and Fast
snapshots effective November 17, 2026. The [release changelog](https://developers.openai.com/api/docs/changelog),
[Sol model page](https://developers.openai.com/api/docs/models/gpt-6.2-sol),
[Astra model page](https://developers.openai.com/api/docs/models/gpt-6.2-astra), and
[Fast rate table](https://openai.com/api-fast-mode/) supply these API-equivalent
prices. Values below are USD per million tokens.

| Model | Tier | Input | Cache read | Output |
| --- | --- | ---: | ---: | ---: |
| GPT-6.2 Sol | Standard | 2 | 0.10 | 10 |
| GPT-6.2 Sol | Fast | 4 | 0.20 | 20 |
| GPT-6.2 Astra | Standard | 8 | 0.40 | 40 |
| GPT-6.2 Astra | Fast | 16 | 0.80 | 80 |

Above 272,000 input tokens including cached input, the chosen tier doubles
input and cache-read rates and multiplies output by 1.5. Startup applies the
[same correction conditions](#gpt-61-terra-pricing) to eligible previously
unpriced records for these two models using their frozen Standard or Fast tier.

### GPT-6.3 Astra Pricing

Exact `gpt-6.3-astra` has independent Standard and Fast snapshots effective
December 11, 2026. The rates below are USD per million tokens. [Release changelog](https://developers.openai.com/api/docs/changelog) · [Model page](https://developers.openai.com/api/docs/models/gpt-6.3-astra) · [Fast rate table](https://openai.com/api-fast-mode/)

| Tier | Prompt length | Non-cached input | Cache read | Output |
| --- | --- | ---: | ---: | ---: |
| Standard | Through 272,000 | 8 | 0.40 | 40 |
| Standard | Above 272,000 | 16 | 0.80 | 60 |
| Fast | Through 272,000 | 16 | 0.80 | 80 |
| Fast | Above 272,000 | 32 | 1.60 | 120 |

Prompt length includes cached input. Codex usage does not expose a separate
cache-write count. Startup applies the [same correction conditions](#gpt-61-terra-pricing)
to eligible previously unpriced `gpt-6.3-astra` records.

### Recent Claude Standard Pricing

The catalog covers the four models in Anthropic's model list as of November 28,
2026. Rates are USD per million tokens on the Standard API-equivalent basis.
[Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing) · [Release notes](https://platform.claude.com/docs/en/release-notes/overview)

| Exact API model | Effective date | Input | Cache read | Cache write 5m | Cache write 1h | Output |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `claude-opus-5-5` | 2026-09-22 | 4 | 0.20 | 5 | 8 | 20 |
| `claude-sonnet-5-5` | 2026-09-28 | 2 | 0.20 | 2.50 | 4 | 10 |
| `claude-sonnet-5-5` | 2026-10-07 | 2 | 0.10 | 2.50 | 4 | 10 |
| `claude-haiku-5-5` through 100,000 prompt tokens | 2026-10-07 | 0.10 | 0.01 | 0.125 | 0.20 | 0.50 |
| `claude-haiku-5-5` over 100,000 prompt tokens | 2026-10-07 | 0.50 | 0.05 | 0.625 | 1 | 2.50 |
| `claude-fable-5-2` | 2026-11-09 | 8 | 0.20 | 10 | 16 | 40 |

Haiku 5.5 counts uncached input, cache reads and both cache-write durations
toward the prompt limit. Above the limit, every price component of that request
uses its long-context rate. The 1-hour write rate uses twice the applicable
input rate. [Haiku 5.5 model page](https://platform.claude.com/docs/en/models/haiku-5-5/overview)

Startup fills eligible previously unpriced Claude records for these exact model
IDs under the unavailable snapshot, using their stored date and token evidence.
Native Claude records without a tier field use the existing Standard basis.
Records with another explicit tier, incomplete evidence, or dates before the
model's first snapshot keep their existing pricing state. The correction preserves
Usage identity, tokens and Project attribution and can run again safely.

## Implementation Ownership

- `crates/core/src/backend/usage/records.rs`: immutable price snapshots, model normalization, and per-Usage-Record estimated-cost calculation

- `crates/core/src/backend/usage/queries.rs`: Sessions Dashboard scope normalization, summary, MTD, history buckets, freshness, and limitation states
- `apps/api/src/usage_dashboard.rs` owns the private default summary and its refresh after app-managed Session synchronization.
