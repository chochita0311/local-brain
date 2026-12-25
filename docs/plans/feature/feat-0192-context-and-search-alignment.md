# FEAT-0192: Context And Search Alignment

## Metadata
- ID: `feat-0192`
- Status: `in-loop`
- Type: `product`
- Surface: `frontend`
- Execution Profile: `frontend-product`
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Parent PRD: [prd-0032-phosphor-desk-design-replacement](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Created: `2026-11-30`
- Updated: `2026-12-01`

## Goal
- Local Contexts 탐색기와 문서 읽기, Context Search, 전체 검색과 근거 화면을(를) 새 디자인 헌장의 한 방향(톤, 서체, 간격, 모션, 라이트·다크, 반응형)에 맞춘다.

## Acceptance Contract
- `/context`, `/documents/{id}`, `/context-search`, `/natural-search`, 근거 화면, `/search`가 새 헌장의 의미 토큰만 쓰고 공통 틀과 같은 서체·간격·모서리·모션 규칙을 따른다.
- 라이트와 다크 모두에서 본문·보조 글자 대비 4.5:1 이상이다.
- 고정 문구는 지금 언어 그대로 둔다(국제화 정리 전, PRD-0032).
- 1440, 1100, 920, 700, 390, 320px에서 가로로 넘치지 않고 필수 조작을 할 수 있다.
- 모션은 헌장의 토큰만 쓰고 동작 줄이기에서 멈추거나 즉시 끝난다.
- `/screen-alignment`로 새 헌장에 맞추고, 맞춘 뒤 `design-deslop`으로 전후 비교와 변경별 수락·거절을 기록한다.

## Scope Boundary
- In:
  - `/context`, `/documents/{id}`, `/context-search`, `/natural-search`, 근거 화면, `/search`의 템플릿·CSS·고정 문구·모션
  - 해당 화면의 앱 안 안내 갱신
  - 해당 화면을 고정하는 테스트 기대값 갱신
- Out:
  - 기능·정보 구조·데이터 변경
  - 다른 화면 묶음

## Surface Lanes
- Single frontend lane.

## Contract Surfaces
- 새 헌장 토큰(FEAT-0185)

## Required Evaluators
- `design`, `functional`, `ux-heuristic`

## User-Visible Outcome
- Local Contexts 탐색기와 문서 읽기, Context Search, 전체 검색과 근거 화면이(가) 다른 화면과 같은 톤으로 보이고 휴대폰 폭에서도 쓸 수 있다.

## Entry And Exit
- Entry point: 사이드바나 링크로 해당 화면에 들어올 때
- Exit or transition behavior: 기존 이동 동작 그대로

## State Expectations
- Default: 새 헌장의 기본 상태
- Loading: 헌장의 불러오기 패턴
- Empty: 헌장의 빈 상태 패턴
- Error: 헌장의 오류 패턴(색과 글자 병행)
- Success: 기존 성공 동작 그대로

## Dependencies
- FEAT-0184 approved
- FEAT-0185 passed
- FEAT-0187 passed

## Likely Affected Surfaces
- `apps/web/templates/context.html`, `_context_tree.html`, `document.html`, `context-search.html`, `natural-search.html`, `keyword-search.html`, `natural-search-evidence.html`, `search.html`
- `apps/web/static/context-search.css/js`, `natural-search.js`

## Pass Or Fail Checks
- 각 경로의 라이트·다크 1440×900과 390px 캡처가 평가 기록에 있다.
- 여섯 폭에서 가로 넘침이 없다(scrollWidth 측정).
- 헌장 밖 색·간격 값이 CSS에 새로 생기지 않았다(검색으로 확인).
- `design-deslop` 검토 결과와 수락한 변경 목록이 있다.
- Design, Interaction, 기능 평가가 통과했다.

## Regression Surfaces
- 기존 passed Feature의 기능, 경로, 데이터, Back/Forward, 키보드 초점, 320px 필수 조작

## Harness Trace
- Active spec doc: [spec-0192](../spec/spec-0192-context-and-search-alignment.md)
- Active run: [run-20261201-270](../run/run-20261201-270-context-and-search-alignment.md)
- Execution profile: `frontend-product`
- Latest evaluator report: [eval-0186](../evaluation/eval-0186-context-and-search-alignment.md)
- Latest fix note: none

## Continuity Notes
- `2026-12-25`: session closeout. The design-deslop decision on refinements R1–R7 that this record waited for was superseded on 2026-12-01, when the owner directed the study composition on every route ([PRD-0032 notes](../prd/prd-0032-phosphor-desk-design-replacement.md#continuity-notes)). The screens were then refined in thirteen owner review rounds (design change history v78–v90, 2026-12-01 to 2026-12-25) without a new Run: the decisions are in the PRD-0032 notes and the durable changes in the [change history rows](../design/design-system-change-history.md). Owner decisions in those rounds changed the boundary: the Sessions screens (2026-12-06) and the shared chrome (2026-12-25) are English, other fixed copy stays until an owner decision ([open decision](../project/backlog.md#open-decisions)), and the PRD lists the reader controls the owner approved. The owner deferred search form unification as not yet a completed feature (2026-12-07); accepting this feature without it needs the owner's decision. Acceptance needs an evaluation of the applied state (its Evaluation is still `draft`).
- `2026-12-01`: study composition applied by shared rules (masthead, readouts, flat panels, numeric dates, productive motion; v76); the earlier R1–R7 decision is superseded. Next: owner review of the applied screens.
- `2026-12-01`: approved by the owner's continue-to-the-end instruction and implemented with screen alignment (Run270/Eval0186). The evaluation is pending the owner's design-deslop decision on refinements R1, R2, R3, R4, R5 and R7.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
