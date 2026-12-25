# FEAT-0182: Agents Rail List

## Metadata
- ID: `feat-0182`
- Status: `blocked`
- Type: `product`
- Surface: `frontend`
- Execution Profile: `frontend-product`
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Parent PRD: [prd-0031-agent-state-and-agents-list](../prd/prd-0031-agent-state-and-agents-list.md)
- Created: `2026-11-30`
- Updated: `2026-12-01`

## Goal
- 터미널 옆 아래 목록 `작업 현황`을 에이전트가 도는 터미널만 담는 `Agents` 목록으로 바꾼다(herdr 기준).

## Acceptance Contract
- 목록 제목이 Agents이고, `program`이 있는 터미널만 담는다. 일반 터미널은 목록에 없다.
- 줄: 첫 줄 상태 신호와 작업 공간 · 탭, 둘째 줄 에이전트 이름(`app`)과 창 이름.
- 기본 정렬 grouped(작업 공간·탭 순서). 제목 오른쪽 버튼으로 priority(blocked, done, working, idle 순, 같으면 최근 변경)로 바꾸고, 그 view에서 선택을 유지한다.
- 에이전트가 없으면 빈 상태 문구를 보인다.
- 숨긴(Background) 탭의 에이전트는 Agents 목록에 없고 Background 목록에 남는다. 탭을 다시 앞으로 올리면 Agents 목록에 들어온다.
- 줄을 누르면 그 탭으로 가 그 창에 초점을 둔다.
- 앱 안 Terminal 안내(영어·한국어)의 작업 현황 설명을 Agents로 고친다.

## Scope Boundary
- In:
  - Agents 목록 표시와 정렬, 빈 상태, 초점 이동
  - 앱 안 안내 갱신
- Out:
  - 창 머리·탭 신호(FEAT-0183)
  - Background 목록 동작 변경

## Surface Lanes
- Single frontend lane.

## Contract Surfaces
- FEAT-0181의 `program` 필드(읽기만)

## Required Evaluators
- `design`, `functional`, `ux-heuristic`

## User-Visible Outcome
- Terminal 왼쪽 아래에 Agents 목록이 보이고, 에이전트마다 상태 신호와 위치가 한 줄씩 나온다.

## Entry And Exit
- Entry point: Terminal 화면
- Exit or transition behavior: 줄을 누르면 해당 창으로 초점 이동

## State Expectations
- Default: grouped 정렬의 에이전트 줄
- Loading: 첫 모델을 받기 전에는 목록 자리만 둔다
- Empty: 에이전트 없음 문구
- Error: 연결 끊김은 상태 막대가 알리고 목록은 마지막 상태를 규칙대로 보인다
- Success: 상태 변화가 다음 갱신 안에 반영

## Dependencies
- FEAT-0181 passed
- FEAT-0184 approved(새 헌장의 신호·목록 규칙)
- FEAT-0189 권장 선행(Terminal 무대)

## Likely Affected Surfaces
- `apps/web/static/terminal.js`
- `apps/web/templates/terminal.html`
- `apps/web/static/terminal.css`
- `apps/web/content/docs/terminal.md`, `ko/terminal.md`

## Pass Or Fail Checks
- 일반 셸만 있으면 목록에 줄이 없고 빈 상태 문구가 보인다.
- 숨긴 탭의 에이전트가 목록에 없고, 탭을 다시 앞으로 올리면 다음 갱신 안에 목록에 나타난다.
- 에이전트 3개(working, blocked, done)일 때 grouped와 priority 순서가 규칙과 같다.
- 정렬 선택이 3초 갱신 뒤에도 유지된다.
- 줄을 누르면 그 탭이 선택되고 그 창에 초점이 간다.
- 키보드로 목록과 정렬 버튼을 쓸 수 있다.
- 1440·700·390px에서 목록이 넘치지 않는다.

## Regression Surfaces
- Workspaces 목록, Background 목록, 탭·분할, 숨김 회수, 좁은 화면의 레일 접기

## Harness Trace
- Active spec doc: [spec-0182](../spec/spec-0182-agents-rail-list.md)
- Active run: [run-20261201-275](../run/run-20261201-275-agents-rail-list.md)
- Execution profile: `frontend-product`
- Latest evaluator report: [eval-0191](../evaluation/eval-0191-agents-rail-list.md)
- Latest fix note: none

## Continuity Notes
- `2026-12-01`: boundary re-checked against the approved PRD-0031 and approved by the owner's continue-to-the-end instruction; implemented and evaluated (Run275/Eval0191: `PASS`, evidence `complete`). Blocked only by its dependency FEAT-0181. Decisions for the owner's review: error sits between blocked and done in priority order (the PRD named four states); a row without a reported app uses a generic agent label; accessible names and tooltips stay Korean while English conversion is deferred.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
