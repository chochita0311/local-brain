# FEAT-0189: Terminal Stage Alignment

## Metadata
- ID: `feat-0189`
- Status: `passed`
- Type: `product`
- Surface: `frontend`
- Execution Profile: `frontend-product`
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Parent PRD: [prd-0032-phosphor-desk-design-replacement](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Goal
- Terminal 화면을 새 헌장의 터미널 무대로 바꾼다(숲 회색, 상태 두 층, 창 머리 신호, 초점 밖 흐림).

## Acceptance Contract
- 터미널 무대가 라이트·다크 모두에서 숲 회색 값(바탕 `#151a18`, 본문 `#c6cfc9`, 흐린 글자 `#8a958e`, 강조 `#8fd6a3`)을 쓰고, xterm 색 응답과 테스트 기대값이 맞다.
- 상태 막대: 왼쪽 초점 창 이름·경로·브랜치, 오른쪽 탭 요약. 서비스 연결 상태는 평소 감추고 이상할 때만 왼쪽 맨 앞에 기호와 글자로 보인다.
- 창 머리: running·prompt 글자 없이 신호만, 이상 상태는 노란 반원·빨간 느낌표·빨간 ×·회색 자물쇠(+Take control), 뜻은 설명과 접근 이름에 있다. 연결이 끊기면 모든 창 신호가 노랗게 바뀐다.
- 한 탭에 창이 여럿이면 초점 밖 창은 투명도 .66이다(헌장에 예외로 기록).
- 새 빨강 `#ef8f80`의 대비가 기록돼 있다.
- `/screen-alignment`로 새 헌장에 맞추고, 맞춘 뒤 `design-deslop`으로 전후 비교와 변경별 수락·거절을 기록한다.

## Scope Boundary
- In:
  - `terminal.html`, `terminal.css`, `terminal.js`의 표시 부분
  - Terminal 앱 안 안내
- Out:
  - Agents 목록과 에이전트 신호(PRD-0031)
  - 16개 창 지원
  - 터미널 동작·수명·lease

## Surface Lanes
- Single frontend lane.

## Contract Surfaces
- 터미널 색 응답(OSC 10/11) 값
- 새 헌장의 Terminal 절

## Required Evaluators
- `design`, `functional`, `ux-heuristic`

## User-Visible Outcome
- Terminal이 차분한 숲 회색 무대가 되고, 평소에는 상태 글자가 사라져 이상할 때만 눈에 띈다.

## Entry And Exit
- Entry point: `/terminal`
- Exit or transition behavior: 기존 그대로

## State Expectations
- Default: 평소 상태 표시 없음
- Loading: 화면 복원 중 노란 반원
- Empty: 기존 빈 Terminal 상태
- Error: 서비스 중지 빨간 느낌표, 종료됨 빨간 ×
- Success: 기존 그대로

## Dependencies
- FEAT-0184 approved
- FEAT-0185 passed
- FEAT-0187 passed

## Likely Affected Surfaces
- `apps/web/templates/terminal.html`
- `apps/web/static/terminal.css`, `terminal.js`
- `tests/terminal-colors.test.cjs`, `tests/terminal-status.test.cjs`
- `apps/web/content/docs/terminal.md`, `ko/terminal.md`

## Pass Or Fail Checks
- 평소·연결 중·연결 끊김·서비스 중지·창별 상태 캡처가 라이트·다크에 있다.
- 창 머리에 running·prompt 글자가 없고 설명·접근 이름에 뜻이 있다.
- 초점 밖 창 투명도가 계산된 값으로 .66이다.
- 1100·700·390px에서 레일 접기와 창 고르기가 동작한다.
- `design-deslop` 기록과 평가 통과.
- macOS 앱 창에서 같은 결과.

## Regression Surfaces
- 기존 passed Feature의 기능, 경로, 데이터, Back/Forward, 키보드 초점, 320px 필수 조작
- FEAT-0175~0177 Terminal 동작, lease와 Take control, 숨김·Background

## Harness Trace
- Active spec doc: [spec-0189](../spec/spec-0189-terminal-stage-alignment.md)
- Active run: [run-20261130-267](../run/run-20261130-267-terminal-stage-alignment.md)
- Execution profile: `frontend-product`
- Latest evaluator report: [eval-0183](../evaluation/eval-0183-terminal-stage-alignment.md)
- Latest fix note: none

## Continuity Notes
- `2026-11-30`: approved by the owner's continue-to-the-end instruction and passed (Run267/Eval0183). Branch is not shown because the product has no branch data.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
