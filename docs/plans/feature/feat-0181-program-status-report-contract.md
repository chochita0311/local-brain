# FEAT-0181: Program Status Report Contract

## Metadata
- ID: `feat-0181`
- Status: `blocked`
- Type: `foundation`
- Surface: `mixed`
- Execution Profile: `foundation-contract`
- Required Evaluators: `contract`, `functional`
- Parent PRD: [prd-0031-agent-state-and-agents-list](../prd/prd-0031-agent-state-and-agents-list.md)
- Created: `2026-11-30`
- Updated: `2026-12-01`

## Goal
- 터미널 스트림의 OSC 7501 Program Status 보고를 읽고 질의에 답하는 방법, 터미널 공개 상태에 더하는 에이전트 필드의 모양, 기록의 수명과 확인(seen) 규칙을 하나로 고정해, Agents 목록과 신호 Feature가 추측 없이 쓰게 한다.

## Acceptance Contract
- OSC 7501 원문 사양과 실제 Claude Code(질의 응답 후), Codex 실행으로 상태 값(`idle, working, done, blocked, error`, `clear`), blocked `kind`(permission, question, auth), 질의 응답 형식, 기록 수명(OSC 133 A 또는 RIS에서 끝남)을 확인하고 기록한다.
- manager가 각 터미널의 마지막 보고를 메모리에만 두고, 터미널 공개 상태에 `program` 필드(예: `app`, `state`, `kind`, 변경 순번)를 더한다. 정확한 필드 이름과 값은 이 Feature가 정한다.
- `msg`, 진행률, 하위 기록은 공개 상태에 넣지 않는다(PRD Uncertainty가 풀리면 따로 더한다). 보고 내용은 디스크, 로그, 색인, Session에 남지 않는다.
- 에이전트 터미널, done(끝났고 확인 전), idle(확인 뒤)의 판정 규칙과, 확인은 지금처럼 그려진 화면과 실제 입력 포커스로만 한다는 규칙이 문서와 코드에서 같다.
- 화면 출력 글자, 침묵, 프로세스 이름으로 상태를 만들지 않는다.
- Terminal policy의 관련 문장(제목 점자, ‘agent-thinking/needs-input protocol이 아니다’, 출력으로 추측하지 않음)을 새 계약에 맞게 고친다.

## Scope Boundary
- In:
  - OSC 7501 읽기와 질의 응답(manager)
  - 공개 상태의 `program` 필드와 API·스트림 메타데이터 전달
  - 수명·확인·정렬에 쓰는 변경 순번 규칙
  - Terminal policy 갱신
  - Node 단위 테스트(파서, 수명, 질의 응답)
- Out:
  - 화면 표시(FEAT-0182, FEAT-0183)
  - `msg`·진행률·하위 기록 표시
  - 훅 설치, 화면 글자 감지

## Surface Lanes
- Lane `runtime`:
  - path roots: `crates/runtime/engine/`
  - dependencies: 없음
  - owning role: builder
  - expected evidence: Node 테스트, 실제 CLI 실행 기록
  - evaluator ownership: contract, functional
- Lane `api`:
  - path roots: `apps/api/src/routes/terminal.rs`, `crates/core/src/backend/terminal/`
  - dependencies: runtime
  - owning role: builder
  - expected evidence: 공개 상태 직렬화 테스트
  - evaluator ownership: contract

## Contract Surfaces
- 터미널 공개 상태(`publicTerminal`)와 스트림 메타데이터의 새 필드
- OSC 7501 질의 응답 문자열
- Terminal policy의 Folder Workspace And Status 절

## Required Evaluators
- `contract`, `functional`

## User-Visible Outcome
- 직접 보이는 변화는 없다. Claude Code는 질의 응답 뒤 제목 점자를 넣지 않으므로 지금의 탭 제목 점자 표시가 Claude Code에서 사라진다(FEAT-0183이 대신 그린다).

## Entry And Exit
- Entry point: 터미널이 열리고 프로그램이 OSC 7501을 쓰거나 질의를 보낼 때
- Exit or transition behavior: 셸 프롬프트 복귀, 화면 초기화, 터미널 종료에서 기록이 끝난다(done·error는 확인 전까지 유지 여부를 이 Feature가 확정).

## State Expectations
- Default: 보고가 없으면 `program`이 없다
- Loading: 해당 없음
- Empty: 에이전트 없음
- Error: 형식이 틀린 보고는 무시한다
- Success: 마지막 보고가 공개 상태에 반영된다

## Dependencies
- PRD-0031 승인
- OSC 7501 원문 사양 접근

## Likely Affected Surfaces
- `crates/runtime/engine/manager.cjs`, `status.cjs` 또는 새 모듈
- `apps/api/src/routes/terminal.rs`
- `apps/web/static/terminal-state.js`(필드 읽기만)
- `docs/policies/project/terminal.md`

## Pass Or Fail Checks
- Claude Code와 Codex를 실제로 돌려 working → blocked(permission) → working → done 순서의 보고가 공개 상태에 나타나는 기록이 있다.
- 셸 프롬프트로 돌아오면 `program`이 규칙대로 끝난다.
- 보고 내용이 디스크와 로그에 없다(파일 검색으로 확인).
- 형식이 틀린 보고와 4087바이트를 넘는 본문을 무시하는 테스트가 통과한다.
- 정책 문서와 코드의 필드 이름·규칙이 같다.

## Regression Surfaces
- OSC 133 activity, 제목, OSC 7 cwd, 입력 lease, 숨김·재연결, 출력 비저장 규칙

## Harness Trace
- Active spec doc: [spec-0181](../spec/spec-0181-program-status-report-contract.md)
- Active run: [run-20261201-274](../run/run-20261201-274-program-status-report-contract.md)
- Execution profile: `foundation-contract`
- Latest evaluator report: [eval-0190](../evaluation/eval-0190-program-status-report-contract.md)
- Latest fix note: none

## Continuity Notes
- `2026-12-01`: boundary re-checked against the approved PRD-0031 and approved by the owner's continue-to-the-end instruction; implemented and evaluated (Run274/Eval0190: `PASS` on the performed checks, evidence `partial`). Blocked: running real Claude Code and Codex sessions uses the owner's accounts and waits for the owner's approval or owner-run evidence. Contract decisions now in the Terminal policy: protocol revision 0.4 as the source, `msg` and `title` validated and dropped, done and error kept as `ended` after a prompt or exit, one manager-wide `change` counter.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
