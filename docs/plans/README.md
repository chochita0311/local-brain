# Plans Index

Use this index for current work, review boundaries and the next owning record.
PRDs/Features own approval and acceptance; Runs/evaluations/refactor records own
execution history and evidence limits. [Current contracts](../README.md#feature-contracts-and-development-operations)
are defined independently of those records.
Each PRD, Feature, Spec, Run and Evaluation retains its detailed status and history.

## Start Here

- [Roadmap](project/roadmap.md): direction and sequencing.
- [Backlog](project/backlog.md): unresolved implementation work and decisions ordered by priority.
- [Agent Workflow](../agents/README.md): approval gates and PRD → Feature → Spec → Run → Evaluation.
- [Artifact Catalog](artifact-catalog.md): complete generated historical navigation.

## Open Planning Boundaries

| Boundary | Current position and next review |
| --- | --- |
| [Agent state and Agents list](prd/prd-0031-agent-state-and-agents-list.md) | `approved` (2026-11-30). Program-reported OSC 7501 state, agents-only Agents rail (herdr basis) and braille spinner. FEAT-0181~0183 are implemented and `blocked`: FEAT-0181 waits for the owner's approval to check real Claude Code and Codex sessions, and FEAT-0182/0183 passed their own checks and follow that dependency. |
| [Phosphor Desk design replacement](prd/prd-0032-phosphor-desk-design-replacement.md) | `approved` (2026-11-30). Replace the product design with the [brand direction](design/session-brand-directions.md) through `/init-design` and per-screen `/screen-alignment`. FEAT-0184, 0185, 0187, 0188, 0189 and 0196 passed; FEAT-0190~0195 are `in-loop`: thirteen owner review rounds (design v78–v90, 2026-12-01 to 2026-12-25) refined the screens without a new Run, and the owner made the Sessions screens and the shared chrome English. Open: the owner's selection among the tenth-review Sessions list proposals, the deferred Workflow Focus rebuild, search form unification and Atlassian/Auto Work headers, and evaluations of the applied state (EVAL-0184~0189 are `draft`). [PRD notes](prd/prd-0032-phosphor-desk-design-replacement.md#continuity-notes) own the decisions. |
| [Rust core and responsive GUI](prd/prd-0029-rust-core-and-responsive-gui.md) | [FEAT-0180/Run261](run/run-20261118-261-python-free-backend.md)이 [Eval0177](evaluation/eval-0177-python-free-backend.md) PASS로 backend Python 제거·apps/api·web·desktop/crates 구조 전환을 완료했다. 실제 Rust 1.90 412개/실패0, 최종 앱·웹·CLI·Python 차단 실행, 실제 창16·브라우저26·저장 실패6검사와 독립 감사가 통과했다. 최종 HTTP 네 항목의 중앙값/p95 모두 순수 Python·중간 전환본보다 빨랐다. 엄밀한 전체 동등성·물리/타 플랫폼·대형 모델 품질·별도 Terminal177 수락은 [전환 계획](refactoring/refactor-0006-rust-core-transition.md)에 구분한다. |
| [macOS terminal work area](prd/prd-0030-macos-terminal-work-area.md) | 최신 [FEAT-0177/Run258](run/run-20261114-258-terminal-activity-and-background-rail.md)의 prompt/program 표시와 inline Background는 웹·번들·패키지 backend 검증을 마쳤지만, [Eval0174](evaluation/eval-0174-terminal-activity-and-background-rail.md)의 실제 앱 창 UI 검증은 미완료다. 이전 native 통과를 이 변경의 수락으로 사용하지 않는다. 앞선 전달 이력으로 앱 독립 runtime과 공통 rail·탭/4분할을 전달했다. [Run253/Eval0169](evaluation/eval-0169-terminal-everyday-interactions.md)의 종료 정리·백그라운드 분리·제목 직접 편집·drag 정렬·개별 즉시 종료·작업별 메뉴와 technical native-window 수락을 유지한다. 이전 작업공간 기준인 [Run254/Eval0170](evaluation/eval-0170-persistent-terminal-workspaces.md)은 이름 있는 영속 작업공간·여러 폴더의 탭/pane·빈 그룹/백업·컴팩트 검색/행·한 개의 panel toggle·새 zsh 자동 상태를 전달했다. 브라우저95·Python1700(49skip)·Node75·별도 zsh5 및 최종319파일 앱/실제 native12가 통과했다. 최소화/닫기·Dock 복귀·Quit/앱 경로 제거/재실행에서 새 zsh를 포함한 동일 실행과 순서를 유지한다. native modal AX 노출과 이전 native IME 자동 검사 미통과, 물리 입력·VoiceOver·Mac sleep·최소 OS·성능·사용자 화면 수락은 별도 한계다. Herdr 차이·OSC7501 미지원은 [Eval0168](evaluation/eval-0168-native-terminal-integration.md)에 보존한다. 검색바 높이는 후속 [Run255/Eval0171](evaluation/eval-0171-shared-compact-search-header.md)에서 모든 메뉴 공통으로 확장했으며, Codex의 등록 폴더 목록/기본 지정은 조사된 후속안으로 남는다. [Run256/Eval0172](evaluation/eval-0172-terminal-action-hierarchy.md)는 pane 헤더 분할·32/40px 메뉴·같은 패널의 작업공간 이동을 반영했다. 브라우저118·패키지 host10·319파일 및 잠금 해제 후 새 실제 앱 창13 검증이 통과했다. 기존 IME·AX·물리/플랫폼 수락 한계는 유지한다. |
| [Web terminal work area](prd/prd-0028-web-terminal-work-area.md) | 승인한 macOS 웹 내부 터미널·탭당4분할·백그라운드/종료·lb CLI의 최종 [Run246](run/run-20261112-246-terminal-final-audit.md)/[Eval0162](evaluation/eval-0162-terminal-final-audit.md) 검수를 마쳤다. 세 sub-agent의 새 검수에서 발견한 입력·커서·색상 질의·프로세스/설치 문제와 수정 중 통합 문제를 보완했다. 당시1648 Python/67 Node 및 실제 브라우저·OS 입력기·launchd·대표 규모 검사를 통과했다. [Feature](feature/feat-0166-web-terminal-work-area.md)가 앞선 결과와 당시 수용 범위를 소유한다. D2Coding/OFL·13px 유지, 앱·외부 iTerm2·herdr-core 제외. Safari/물리 키보드·VoiceOver·복합 문자·Rosetta·장시간 검증 한계는 남는다. 사용 중인 작업을 마친 후 웹 서버/터미널 서비스를 명시적으로 재시작하고 새로고침해 반영한다. 최신 공통 frame·폴더 그룹·상태 표현은 [FEAT-0169/Run249](run/run-20261112-249-terminal-workspace.md)가 소유하며 Run246은 당시 runtime/input 감사 증거로 유지한다. |
| [Early-access distribution](prd/prd-0027-early-access-distribution-and-bilingual-docs.md) | Mac 체험판의 숨김 기능 의존성·Docs 한국어/영어·저장공간과 공통 언어 메뉴·연속 Back/Forward·native/browser 툴바·아이콘 rail 구현을 마쳤다. [초기 통합 평가](evaluation/eval-0155-early-access-macos-delivery.md)와 [최신 툴바 Run](run/run-20261106-238-shared-window-toolbar.md)이 실제 전달·검증과 현재 closeout 수정을 소유한다. closeout의 Chart 복원·탐색 중복 수정과 새 Mac 빌드/검증도 그 Run에 기존 전달 결과와 구분해 기록했다. [Windows0160](feature/feat-0160-windows-x64-local-ai-trial.md)은 draft/예상안이며 실제 port·설치·선택형 AI 검증이 남아 있다. 수신자·물리 native 조작·OS IME·reference-app 직접 비교와 공개 서명/공증도 별도 수용 경계다. 소스 publication은 이 runtime 수용을 대신하지 않는다. |
| [Initial state and transition audit](design/initial-state-and-transition-audit-plan.md) | [Audit and repair results](design/initial-state-and-transition-audit-results.md) record F1–F6 source fixes and their synthetic browser/isolated WKWebView regressions. The Nov 5 app rebuild included the assets at that revision. The Mac trial verified local Tauri window, startup and Quit. Full physical interaction, delayed local-time display and remaining positive and active states stay open. [Constellation](prd/prd-0033-session-constellation.md) retired the Chart loading fallback. |
| [Suspended features](project/feature-availability.md) | Excluded from default app and development web. An owner return decision is required; implementation history and parked evidence remain with this record. |
| [In-app Docs](prd/prd-0024-deployed-app-docs.md) | Six guides now ship Korean-default with English switching under PRD0027; [current owner](../policies/project/app-documentation.md). Human/recipient acceptance remains separate. |
| [Code/command learning](prd/prd-0023-code-and-command-learning.md) | Reviewed manual reader is implemented; required functional transitions remain untested and block formal pass. Automatic discovery, official updates and generation are not running. |
| [Work-grounded learning](prd/prd-0022-work-grounded-learning-dashboard.md) | Pilot returned to planning for the code/command successor; preserved contracts are reused and the earlier functional gap remains open. Learning benefit is unproven. |
| [Standalone test app](prd/prd-0021-macos-standalone-test-app-and-local-settings.md) | Local implementation is complete; final native/recipient acceptance remains blocked. Signed/notarized public release is separate from the ad-hoc test ZIP. |
| [Natural-language search](prd/prd-0020-local-natural-language-search.md) | Approved local baseline is implemented; additional tuning depends on observed burden. Quality evidence retains its recorded source/hardware/holdout limits. |
| [Workflow reconstruction and map](prd/prd-0017-source-backed-workflow-map-and-workstream-lenses.md) | Owner-paused after continuous-map inspection. [Design handoff](design/workflow-map-design-plan.md#handoff-to-next-track) owns resumption; failed extraction trials are not queued to restart. |
| [Workflow/skill intelligence](prd/prd-0005-workflow-and-skill-intelligence.md) | Approved for later proposals; bounded skill ranking passed. The analyzer has its own PRD below. |
| [Personal improvement](prd/prd-0018-personal-ai-use-improvement-insights.md) | First analysis-only Run increment and corrections are delivered; actual intervention benefit and later review-state features remain open. [Backlog](project/backlog.md#personal-improvement-insights) owns follow-up. |
| [Atlassian UI reconciliation](prd/prd-0010-atlassian-ui-and-interaction-reconciliation.md) | Current child Features are passed; the approved incremental boundary remains open for later owner observations. |

<a id="active-execution"></a>

## Execution State

The workflow-map track has no active calculation or implementation Run. Its
completed inspection boundary is [Run117](run/run-20260924-117-continuous-affinity-canvas.md).
The separate Insights track retains its delivered analysis-only behavior and
evidence limits under [PRD-0018](prd/prd-0018-personal-ai-use-improvement-insights.md).

| Unresolved experiment boundary | Route |
| --- | --- |
| [Source-claim extraction/binding](feature/feat-0100-source-claim-extraction-and-binding-trial.md) | Quality-blocked after one frozen trial; no holdout/private/UI processing or automatic new trial. [Run112](run/run-20260923-112-source-claim-extraction-and-binding-trial.md) owns the outcome and consumed allowance. |
| [Quoted work-context inference](feature/feat-0098-local-work-context-inference.md) | Admission-blocked; diagnostics and zero-generation replay do not approve an extractor. [PRD-0017](prd/prd-0017-source-backed-workflow-map-and-workstream-lenses.md) owns the trial lineage. |
| [Model-free reconstruction](feature/feat-0095-bounded-work-reconstruction-experiment.md) | Blocked on independent quality evidence; unassessed execution is not a viability pass. Its one-time review allowance is not renewed by replay or documentation work. |

## Active Refactoring

The Python-free backend/layout track is complete under
[FEAT0180/Run261/Eval0177](evaluation/eval-0177-python-free-backend.md), including
all native domain families, old-code/consumer retirement, actual Rust 1.90 and
packaged runtime/performance qualification. The [target](project/python-free-backend-target.md)
and [inventory](project/rust-backend-migration-inventory.md) distinguish completed
implementation from exhaustive parity and platform/model-quality evidence.

The November 19 follow-up shortened crate directories to `core`, `runtime`
and `models`, retired obsolete Python research and benchmark tools and completed
a scoped native embedding optimization. Paired synthetic comparisons preserved
tested vectors, ranking and index reuse. Forward-pass and overall latency still
depend on workload and device. [Model performance](../policies/project/development/model-tools.md#native-inference-performance)

Web startup shows the listening URL and access-log setting. Ordinary `serve`
logs the actual path, client address, HTTP version, status and duration.
`--no-access-log` disables it. [Native server and logs](../policies/project/developer-guide.md#setup-and-run)

The November 20 follow-up checked existing SQLite/TOML data and restored
cancellation, bookmark, backup and settings behavior on the relevant flows.
It also made the default dashboard entry show a complete summary. The later
verified web and Apple Silicon builds are staged separately from the old live
server with their device and parity bounds recorded.
[Functional stability](refactoring/logs/2026-11-20_refactor-0006_functional-stability-merge-check.md)

The separate [Feature177/Run258](run/run-20261114-258-terminal-activity-and-background-rail.md)
retains its acceptance owner; Run261 supplies fresh native-window16 evidence,
including title/Background/focus and lifecycle. Broader physical input/IME,
minimum-OS hardware, Windows, long-soak/resource and real large-model quality
remain explicit. Earlier Terminal/settings results retain their original scope;
their retained Python and slower child boundary were intermediate states, now
superseded by the Python-free runtime. App replacement and separate feature
acceptance retain their own scope.

## Completed Refactoring

| Track | Result and retained boundary |
| --- | --- |
| [Python-free backend and apps layout](refactoring/refactor-0006-rust-core-transition.md#phase-3c-python-free-backend-and-application-layout--passed-on-tested-host) | Run261/Eval0177 passes native implementation,0 LocalBrain Python runtime dependencies, retirement and tested delivery. Four matched HTTP surfaces improve. [Later scoped stability and dashboard evidence](refactoring/logs/2026-11-20_refactor-0006_functional-stability-merge-check.md) keeps broader parity and platform, physical, resource and model-quality acceptance explicit. |
| [Session-centered packages](refactoring/refactor-0003-session-centered-package-boundaries.md) | Completed after the cache-boundary correction; strict parity remains provisional and Drive transport/native installation/whole-feature removal retain separate scopes. |
| [Shared resources](refactoring/refactor-0005-shared-resource-ownership.md) | Completed shared identity/bindings and operational migration/restart preservation; whole-feature removal and deferred Drive checks remain separate. |
| [Direct Session materials](refactoring/refactor-0004-direct-session-materials.md) | Completed direct-only detail behavior; Workstream/Thread data is preserved. |
| [Ingestion layers/revisions](refactoring/refactor-0002-ingestion-layers-and-session-revisions.md) | Completed revision admission and DDL correction; older app copies require rebuild/replacement and recipient/native-browser acceptance remain separate. |

## Recently Completed Chains

This section keeps only a compact view of notable recent outcomes. Use each
owning PRD or refactor and the [Artifact Catalog](artifact-catalog.md) for the
complete Feature, Spec, Run, Evaluation, and Fix lineage.

| Boundary | Outcome | Canonical result |
| --- | --- | --- |
| [PRD-0033: Session Constellation](prd/prd-0033-session-constellation.md) | [Six increments](project/roadmap.md#session-constellation--2026-12-27) passed. The Sessions list opens a Space map for comparing project-local paths and returning to matching questions. | [Closeout](run/run-20261227-282-constellation-resumption.md#session-closeout--2026-12-27) and [deferred long-path recovery](project/backlog.md#session-constellation-handoff) |
| [PRD-0016: Atlassian Standard URL Structure References](prd/prd-0016-atlassian-standard-url-recognition.md) | FEAT-0082 and FEAT-0083 passed; deterministic locators now feed durable Explorer references. | [Final Run](run/run-20260901-93-atlassian-structure-reference-sync-and-explorer.md) and [design rationale](design/atlassian-structure-reference-plan.md) |
| [PRD-0015: Atlassian Site-First URL Organization](prd/prd-0015-atlassian-site-first-url-organization.md) | FEAT-0081 passed and remains the Site-first historical baseline beneath PRD-0016. | [Final Run](run/run-20260901-91-atlassian-deterministic-site-first-hierarchy.md) and [design rationale](design/atlassian-site-first-hierarchy-plan.md) |
| [PRD-0014: Atlassian Explorer And Unified Retrieval](prd/prd-0014-atlassian-explorer-and-unified-retrieval.md) | FEAT-0075 through FEAT-0080 passed; FEAT-0077 required the preserved structural-scope correction and AI retrieval remains deferred. | [Final Run](run/run-20260829-90-atlassian-local-evidence-sync.md), [FIX-0077](fix/fix-0077-atlassian-structural-scope-parity.md), and [design rationale](design/atlassian-explorer-reframe-plan.md) |
| [REFACTOR-0001: Session Sync Repair Performance](refactoring/refactor-0001-session-sync-repair-performance.md) | Concern-specific repair lanes, request-local caches, batched writes, and bounded progress completed parity and performance review. | [Wrap-up](refactoring/logs/2026-08-24_refactor-0001_session-sync-performance.md) and [final merge check](refactoring/logs/2026-08-24_refactor-0001_final-merge-check.md) |
| [PRD-0013: Session-Centric Related Context Evidence](prd/prd-0013-session-centric-related-context-evidence.md) | FEAT-0072 through FEAT-0074 passed; the final presentation correction and all evaluator evidence remain in the owning chain. | [Final Run](run/run-20260803-84-session-centric-related-materials-rail.md) and [FIX-0074](fix/fix-0074-related-material-evidence-density.md) |
| [PRD-0012: Multiple Local AI Session Sources And Inventory Integrity](prd/prd-0012-multiple-local-ai-session-sources-and-inventory-integrity.md) | FEAT-0065 through FEAT-0071 passed with the latest detail-provenance behavior retained by the FEAT-0069-R5 lineage. | [Latest detail Run](run/run-20260803-81-session-detail-metadata-and-subsession-stats.md) |
| [PRD-0011: Shared Native Select Control Geometry](prd/prd-0011-shared-native-select-control-geometry.md) | FEAT-0064 passed its shared disclosure geometry and design, functional, and UX evaluation. | [Final Run](run/run-20260727-69-shared-native-select-disclosure-geometry.md) |

## Artifact Locations

- `prd/`: product boundaries, decisions, and approval status
- `feature/`: approved loop-sized outcomes and acceptance contracts
- `spec/`: change-scoped implementation contracts and verification plans; settled
  behavior belongs to its current policy owner
- `run/`: execution state, attempts, evidence coverage, and routing
- `evaluation/`: contract, design, functional, and UX results
- `fix/`: bounded corrections from evaluator findings
- `heuristic/`: non-blocking UX suggestion backlog
- `refactoring/`: scoped refactor tracks and their validation or merge-check logs
- `project/`: roadmap, backlog, and [harness import history](project/harness-import-history.md)
- `design/`: tracked design reconciliation, sequencing, validation gates, and
  handoff plans and [design-system change history](design/design-system-change-history.md);
  durable visual law remains under `docs/policies/design/`
- `research/`: source-backed method reviews and proposed experiments linked to
  an owning PRD; research alone does not approve execution or change acceptance
- [Artifact Catalog](artifact-catalog.md): complete generated navigation for its
  catalog-managed artifact families

## Maintenance Rule

Keep this index to current position, remaining judgment and next owner. Put
attempt chronology, test counts and detailed delivery changes in the relevant
PRD, Feature, Run, evaluation or refactor record. Those records retain the
detailed snapshots formerly repeated here.
Update this index when open boundaries, active execution or recent completion
changes; keep detailed metadata and continuity with the owning artifacts.

Regenerate [Artifact Catalog](artifact-catalog.md) with
`python3 scripts/build-plan-artifact-catalog.py build` when a catalog-managed
PRD, Feature, Spec, Run, Evaluation, Fix or heuristic artifact is added, removed
or renamed. Current contract-owner moves do not alter historical artifact IDs.
