<!-- Generated from crates/core/resources/value-registry.json by scripts/build-data-model-value-dictionaries.py. Do not edit. -->
# Source registry and scans Value Dictionary

Durable table owner: [docs/policies/project/data-model/source-registry-and-scans.md](../source-registry-and-scans.md)

This companion owns bounded physical/logical/presentation mappings only. It does not duplicate the table catalog.

## `source.profile-color`

- Physical field or projection: `sources.profile_color`
- Allowed values: `green`, `blue`, `orange`, `yellow`, `red`, `gray`
- Enforcement: `schema-check`
- Logical axis: user-selected profile color
- Default: `NULL`
- Fallbacks: `null`: label → 기본 색상; `unknown`: label → 알 수 없는 색상; `invalid`: reject; `future`: label → 새 색상
- Producers: `crates/core/src/backend/sources/registry.rs`
- Consumers: `crates/core/src/backend/sources/profiles.rs`
- Consequence: Projects the configured profile color without changing provider or imported identity.
- Presentation mode: `logical-label`
- Labels: `green` → 녹색; `blue` → 파란색; `orange` → 주황색; `yellow` → 노란색; `red` → 빨간색; `gray` → 회색
- Help: 프로필을 구분하는 색상입니다.
- Visible consumer inventory: `crates/core/src/backend/sources/profiles.rs` (registry-backed)

## `source.provider-kind`

- Physical field or projection: `sources.provider_kind`
- Allowed values: `claude`, `codex`, `context`, `unknown`
- Enforcement: `application-stored`
- Logical axis: local source adapter family
- Default: `unknown`
- Fallbacks: `null`: reject; `unknown`: label → 알 수 없는 어댑터; `invalid`: reject; `future`: label → 새 어댑터
- Producers: `crates/core/src/backend/ingest/scanner.rs`, `crates/core/src/backend/storage/migrations/revisions.rs`
- Consumers: `crates/core/src/backend/ingest/scanner.rs`, `crates/core/src/backend/usage/queries.rs`, `apps/api/src/routes/sources.rs`
- Consequence: Selects parser, Usage normalizer, and provider-specific reconciliation without defining user-facing source scope.
- Presentation mode: `logical-label`
- Labels: `claude` → Claude; `codex` → Codex; `context` → Local Context; `unknown` → 알 수 없는 어댑터
- Help: 같은 어댑터를 사용하는 여러 로컬 소스를 구분해 처리합니다.
- Visible consumer inventory: `apps/web/templates/sources.html` (registry-backed)

## `source.scan-status`

- Physical field or projection: `sources.last_scan_status`
- Allowed values: `completed`, `empty`, `unavailable`, `configuration_error`, `scan_failed`
- Enforcement: `schema-check`
- Logical axis: latest source synchronization outcome
- Default: `NULL`
- Fallbacks: `null`: label → Not synced yet; `unknown`: label → Check the status; `invalid`: reject; `future`: label → New status
- Producers: `crates/core/src/backend/ingest/scanner.rs`
- Consumers: `crates/core/src/backend/sources/mod.rs`, `crates/core/src/backend/usage/queries.rs`, `apps/web/templates/sessions.html`, `apps/web/templates/sessions_dashboard.html`, `apps/web/templates/sources.html`
- Consequence: Distinguishes successful, empty, unavailable, configuration, and scan-failure outcomes without changing retained source ownership.
- Presentation mode: `logical-label`
- Labels: `completed` → Synced; `empty` → Empty; `unavailable` → Check the path; `configuration_error` → Check the settings; `scan_failed` → Sync failed
- Help: How this source came out of its last sync attempt.
- Visible consumer inventory: `apps/web/templates/sessions.html` (registry-backed); `apps/web/templates/sources.html` (registry-backed)

## `source-file.status`

- Physical field or projection: `source_files.status`
- Allowed values: `ok`, `stale`, `error`
- Enforcement: `application-stored`
- Logical axis: last local scan result
- Default: `ok`
- Fallbacks: `null`: reject; `unknown`: label → 상태 확인 필요; `invalid`: reject; `future`: label → 새 상태
- Producers: `crates/core/src/backend/ingest/scanner.rs`
- Consumers: `crates/core/src/backend/sources/mod.rs`, `crates/core/src/backend/usage/queries.rs`
- Consequence: Stale or error rows reduce freshness and require a rescan.
- Presentation mode: `logical-label`
- Labels: `ok` → 최신; `stale` → 다시 동기화 필요; `error` → 동기화 오류
- Help: 로컬 원본을 마지막으로 읽은 결과입니다.
- Visible consumer inventory: none.

## `source-file.presence-state`

- Physical field or projection: `source_files.presence_state`
- Allowed values: `PRESENT`, `MISSING`, `UNKNOWN`
- Enforcement: `schema-check`
- Logical axis: last verified native Session original presence
- Default: `UNKNOWN`
- Fallbacks: `null`: reject; `unknown`: label → Unverified; `invalid`: reject; `future`: label → New source state
- Producers: `crates/core/src/backend/ingest/storage.rs`
- Consumers: `crates/core/src/backend/sessions/metadata.rs`, `apps/web/templates/_session_source_presence.html`, `crates/core/src/backend/insights/skills.rs`
- Consequence: Original absence or failed inspection preserves stored Session history and never establishes a parser upgrade.
- Presentation mode: `logical-label`
- Labels: `PRESENT` → Available; `MISSING` → Missing; `UNKNOWN` → Unverified
- Help: 마지막으로 확인한 원본 파일 상태이며 수집 성공 여부와 별개입니다.
- Visible consumer inventory: `apps/web/templates/_session_source_presence.html` (registry-backed)

## `external-source.provider`

- Physical field or projection: `external_source_instances.provider_kind`
- Allowed values: `mcp_gateway`, `atlassian_cloud`
- Enforcement: `schema-check`
- Logical axis: MCP connection method
- Default: `NULL`
- Fallbacks: `null`: reject; `unknown`: label → 알 수 없는 연결 방식; `invalid`: reject; `future`: label → 새 연결 방식
- Producers: `crates/core/src/backend/atlassian/access.rs`
- Consumers: `crates/core/src/backend/atlassian/registration/mod.rs`, `apps/web/templates/atlassian-connections.html`
- Consequence: Selects the approved MCP dispatch adapter.
- Presentation mode: `logical-label`
- Labels: `mcp_gateway` → 회사 MCP Gateway; `atlassian_cloud` → 공식 Atlassian MCP
- Help: 같은 사이트도 연결 방식별로 별도 등록됩니다.
- Visible consumer inventory: `apps/web/templates/atlassian-connections.html` (registry-backed)

## `external-source.service`

- Physical field or projection: `external_source_instances.service`
- Allowed values: `jira`, `confluence`
- Enforcement: `schema-check`
- Logical axis: Atlassian product service
- Default: `NULL`
- Fallbacks: `null`: reject; `unknown`: label → 알 수 없는 서비스; `invalid`: reject; `future`: label → 새 서비스
- Producers: `crates/core/src/backend/atlassian/access.rs`
- Consumers: `crates/core/src/backend/atlassian/registration/mod.rs`, `apps/web/templates/atlassian-connections.html`
- Consequence: Limits calls and identities to one Atlassian service.
- Presentation mode: `logical-label`
- Labels: `jira` → Jira; `confluence` → Confluence
- Help: none
- Visible consumer inventory: none.

## `external-source.enabled`

- Physical field or projection: `external_source_instances.enabled`
- Allowed values: `0`, `1`
- Enforcement: `schema-check`
- Logical axis: registered connection availability
- Default: `1`
- Fallbacks: `null`: reject; `unknown`: reject; `invalid`: reject; `future`: reject
- Producers: `crates/core/src/backend/atlassian/access.rs`
- Consumers: `crates/core/src/backend/atlassian/registration/mod.rs`, `apps/web/templates/atlassian-connections.html`
- Consequence: Disabled connections cannot authorize external reads.
- Presentation mode: `logical-label`
- Labels: `0` → 사용 안 함; `1` → 사용
- Help: 사용 안 함으로 바꾸면 등록 정보는 유지되고 조회만 막힙니다.
- Visible consumer inventory: `apps/web/templates/atlassian-connections.html` (registry-backed)

## `external-capability.availability`

- Physical field or projection: `external_source_capabilities.availability`
- Allowed values: `available`, `unavailable`, `unauthorized`, `error`
- Enforcement: `schema-check`
- Logical axis: last explicit capability inspection
- Default: `NULL`
- Fallbacks: `null`: label → 확인 전; `unknown`: label → 알 수 없음; `invalid`: reject; `future`: label → 새 상태
- Producers: `crates/core/src/backend/atlassian/access.rs`
- Consumers: `crates/core/src/backend/atlassian/access.rs`, `crates/core/src/backend/atlassian/registration/mod.rs`
- Consequence: Only a current available observation can authorize a read.
- Presentation mode: `logical-label`
- Labels: `available` → 사용 가능; `unavailable` → 사용 불가; `unauthorized` → 권한 없음; `error` → 확인 오류
- Help: 마지막 명시적 연결 확인 결과입니다.
- Visible consumer inventory: none.

## `external-capability.state`

- Physical field or projection: `projection:external-capability.state`
- Allowed values: `unknown`, `current`, `stale`, `disabled`, `unavailable`, `unauthorized`, `error`
- Enforcement: `derived`
- Logical axis: usable capability state
- Default: `unknown`
- Fallbacks: `null`: label → 확인 전; `unknown`: label → 확인 전; `invalid`: reject; `future`: label → 새 상태
- Producers: `crates/core/src/backend/atlassian/access.rs`
- Consumers: `crates/core/src/backend/atlassian/registration/mod.rs`, `apps/web/templates/atlassian-connections.html`, `apps/web/templates/atlassian-refresh.html`
- Consequence: Combines registration, freshness, and availability before dispatch.
- Presentation mode: `logical-label`
- Labels: `unknown` → 확인 전; `current` → 연결됨; `stale` → 다시 확인 필요; `disabled` → 사용 안 함; `unavailable` → 사용 불가; `unauthorized` → 권한 없음; `error` → 확인 오류
- Help: 현재 조회에 사용할 수 있는 연결인지 나타냅니다.
- Visible consumer inventory: `apps/web/templates/atlassian-connections.html` (registry-backed); `apps/web/templates/atlassian-refresh.html` (registry-backed)

## Explicit Exclusions

| Pattern | Owner | Reason |
| --- | --- | --- |
| `sources.id and sources.profile_position` | numeric profile registry and Session TOML | id is the sole numeric profile PK; profile_position is a nonnegative TOML array-position projection. Neither is a closed presentation vocabulary. |
| `version, fingerprint, error-code, tool-operation, capability JSON fields` | versioned protocol producers | Internal versioned protocol identifiers, not user-visible bounded database state. |
| `identifiers, paths, names, timestamps, hashes, error text, JSON payloads` | owning table producer | Free-form identity, evidence, or content fields are not bounded value families. |
