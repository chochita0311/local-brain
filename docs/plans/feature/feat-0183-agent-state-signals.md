# FEAT-0183: Agent State Signals

## Metadata
- ID: `feat-0183`
- Status: `blocked`
- Type: `product`
- Surface: `frontend`
- Execution Profile: `frontend-product`
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Parent PRD: [prd-0031-agent-state-and-agents-list](../prd/prd-0031-agent-state-and-agents-list.md)
- Created: `2026-11-30`
- Updated: `2026-12-01`

## Goal
- 에이전트 상태를 창 머리, 탭, Agents 목록에서 같은 신호로 보이고, 일하는 동안 점자 스피너를 돌린다.

## Acceptance Contract
- working: 초록 점자 스피너(LocalBrain이 그림). 동작 줄이기에서는 멈춘 초록 점.
- blocked: 노란 `?`. done: 초록 별. idle: 회색 빈 원. error: 빨간 `!`(접근 이름 ‘Agent error’).
- 같은 상태가 창 머리, 탭 표시, Agents 목록에서 같은 모양과 접근 이름을 쓴다.
- 연결 끊김·서비스 중지·읽기 전용·종료됨 같은 기존 이상 신호가 에이전트 신호보다 앞선다.
- done은 그 창을 실제로 보고 입력 포커스를 줄 때까지 남는다.
- 라이트·다크에서 신호 대비가 4.5:1 이상이다.
- 정책·헌장·앱 안 안내의 상태 기호표를 고친다.

## Scope Boundary
- In:
  - 신호와 스피너 그리기
  - 우선순위 규칙
  - 접근 이름과 설명
  - 문서 기호표
- Out:
  - Agents 목록 구조(FEAT-0182)
  - `msg` 표시

## Surface Lanes
- Single frontend lane.

## Contract Surfaces
- FEAT-0181의 `program` 필드
- 새 헌장의 Terminal 신호 규칙

## Required Evaluators
- `design`, `functional`, `ux-heuristic`

## User-Visible Outcome
- 에이전트가 일하는 창에는 초록 점자가 돌고, 답을 기다리는 창에는 노란 ?가 보인다.

## Entry And Exit
- Entry point: Terminal 화면
- Exit or transition behavior: 해당 없음

## State Expectations
- Default: 보고 상태에 맞는 신호
- Loading: 보고 전에는 지금의 ● ◦ 표시
- Empty: 에이전트가 아니면 지금 표시 그대로
- Error: 기존 이상 신호가 앞선다
- Success: 상태 변화 반영

## Dependencies
- FEAT-0181 passed
- FEAT-0184 approved
- FEAT-0189 권장 선행

## Likely Affected Surfaces
- `apps/web/static/terminal.js`, `terminal-state.js`, `terminal.css`
- `docs/policies/design/design-constitution.md`의 Terminal 항목
- `apps/web/content/docs/terminal.md`, `ko/terminal.md`
- `tests/terminal-status.test.cjs`

## Pass Or Fail Checks
- 보고 상태 다섯 가지 각각에서 창 머리·탭·목록의 신호와 접근 이름이 같다(단위 테스트와 브라우저 확인).
- 동작 줄이기에서 스피너가 돌지 않는다.
- 연결 끊김에서 이상 신호가 에이전트 신호를 대신한다.
- done이 실제 입력 포커스 전에는 사라지지 않는다.
- 대비 측정값이 기록돼 있다.

## Regression Surfaces
- ✓ ● ◦ ◇ 지시자 규칙, 창 머리 이상 신호, 선택 밑줄, 탭 닫기 위치

## Harness Trace
- Active spec doc: [spec-0183](../spec/spec-0183-agent-state-signals.md)
- Active run: [run-20261201-276](../run/run-20261201-276-agent-state-signals.md)
- Execution profile: `frontend-product`
- Latest evaluator report: [eval-0192](../evaluation/eval-0192-agent-state-signals.md)
- Latest fix note: none

## Continuity Notes
- `2026-12-01`: boundary re-checked against the approved PRD-0031 and approved by the owner's continue-to-the-end instruction; implemented and evaluated (Run276/Eval0192: `PASS`, evidence `complete`). Blocked only by its dependency FEAT-0181. Decisions for the owner's review: the error accessible name is Korean (`에이전트 오류`, matching the other Korean labels while English conversion is deferred) instead of ‘Agent error’; during a lost connection the pane header shows the connection signal while tabs and Agents rows keep the last reported state; programs without reports keep their title braille glyph in the same slot.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
