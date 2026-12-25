# FEAT-0187: Shared Shell And Brand Mark

## Metadata
- ID: `feat-0187`
- Status: `passed`
- Type: `product`
- Surface: `frontend`
- Execution Profile: `frontend-product`
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Parent PRD: [prd-0032-phosphor-desk-design-replacement](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Goal
- 모든 화면이 함께 쓰는 틀(사이드바, 앱 머리, 검색, 토스트, 툴팁, 대화상자)과 로고·파비콘을 새 헌장으로 바꾼다.

## Acceptance Contract
- 사이드바에 D2 반전 B 로고와 픽셀 아이콘이 보이고, 메뉴 문구는 지금 언어 그대로다. 로고(또는 헌장이 정한 입구)를 누르면 홈(FEAT-0188)으로 간다.
- 앱 머리의 뒤로·앞으로·검색이 새 모양이고 ⌘K 동작은 그대로다.
- 파비콘 타일 판(SVG, 16·32px PNG, ICO, apple-touch-icon)이 웹과 앱에 들어간다.
- 사이드바 접기와 좁은 화면 내비게이션이 1440~320px에서 동작한다.
- 토스트, 툴팁, 대화상자가 새 헌장의 모양과 모션을 쓴다.
- `/screen-alignment`로 새 헌장에 맞추고, 맞춘 뒤 `design-deslop`으로 전후 비교와 변경별 수락·거절을 기록한다.

## Scope Boundary
- In:
  - `base.html`, `_shell-icons.html`, 공통 CSS·JS
  - 파비콘·로고 파일
  - 앱 안 Docs의 화면 공통 설명
- Out:
  - 각 화면 본문(다른 Feature)
  - macOS 앱 시작 화면(PRD Uncertainty)

## Surface Lanes
- Single frontend lane.

## Contract Surfaces
- 새 헌장 토큰
- 파비콘 파일 경로

## Required Evaluators
- `design`, `functional`, `ux-heuristic`

## User-Visible Outcome
- 어느 화면에 가도 같은 사이드바와 머리, 새 로고가 보인다.

## Entry And Exit
- Entry point: 모든 화면
- Exit or transition behavior: 기존 이동 그대로

## State Expectations
- Default: 펼친 사이드바
- Loading: 해당 없음
- Empty: 해당 없음
- Error: 토스트 오류 모양
- Success: 토스트 성공 모양

## Dependencies
- FEAT-0184 approved
- FEAT-0185 passed

## Likely Affected Surfaces
- `apps/web/templates/base.html`
- `apps/web/static/styles.css`(틀)
- `apps/web/static/shell.js`, `navigation.js`, `tooltips.js`
- `apps/web/static/favicon.svg`와 새 파비콘 파일
- `apps/desktop/src-tauri/` 아이콘 설정(앱 아이콘을 포함할 경우)

## Pass Or Fail Checks
- 모든 범위 경로에서 틀이 같다(캡처 비교).
- 여섯 폭에서 사이드바·머리가 넘치지 않는다.
- 파비콘이 밝고 어두운 탭 줄에서 보인다.
- 키보드로 사이드바·검색·대화상자를 다룰 수 있다.
- `design-deslop` 기록과 Design·Interaction·기능 평가 통과.

## Regression Surfaces
- 기존 passed Feature의 기능, 경로, 데이터, Back/Forward, 키보드 초점, 320px 필수 조작
- FEAT-0161 앱 이동 기록, FEAT-0162 창 도구 막대, FEAT-0174 검색 머리

## Harness Trace
- Active spec doc: [spec-0187](../spec/spec-0187-shared-shell-and-brand-mark.md)
- Active run: [run-20261130-265](../run/run-20261130-265-shared-shell-and-brand-mark.md)
- Execution profile: `frontend-product`
- Latest evaluator report: [eval-0181](../evaluation/eval-0181-shared-shell-and-brand-mark.md)
- Latest fix note: none

## Continuity Notes
- `2026-12-25`: after this feature passed, the owner made the shared chrome English (navigation rows and tooltips, the brand's Home hint, the sidebar toggle, Back and Forward, the header search field, the skip link and the breadcrumb landmark; design v89), and the collapse toggle is not offered at 700px and below (v83). See the [PRD-0032 notes](../prd/prd-0032-phosphor-desk-design-replacement.md#continuity-notes).
- `2026-11-30`: approved by the owner's continue-to-the-end instruction and passed (Run265/Eval0181). The interactive `design-deslop` owner review is consolidated at the end of PRD-0032; this run used its criteria as a self-review.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
