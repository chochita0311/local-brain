# FEAT-0188: Welcome Sand Sculpture

## Metadata
- ID: `feat-0188`
- Status: `passed`
- Type: `product`
- Surface: `frontend`
- Execution Profile: `frontend-product`
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Parent PRD: [prd-0032-phosphor-desk-design-replacement](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Goal
- 홈(첫 화면)에 LOCAL BRAIN 모래 조형 ‘큰 더미’를 한 번 재생하고, 시작 행동(New Terminal, Import Sessions, Add Local Context)을 둔다.

## Acceptance Contract
- `/`(홈)에 들어오면 첫 화면이 보이고 조형을 한 번 재생한다. 로고를 누르면 홈으로 간다.
- 조형은 브랜드 방향 9차 큰 더미와 같은 순서(바닥 모래 → 글자를 덮는 더미 → 흘러내림 → 0·1이 명암 글자로 바뀌고 옆면)로 6.2초에 한 번 재생하고 멈추며, 다시 보기 버튼이 있다.
- 동작 줄이기에서는 마지막 장면만 그린다.
- 조형은 장식이며 화면 읽기 프로그램에는 하나의 이름으로만 읽힌다.
- 390px에서 아래 줄 BRAIN이 읽히는지 확인하고, 안 읽히면 헌장이 정한 좁은 화면 판을 쓴다.
- 프레임 비용이 헌장이 정한 한도 안이다.
- `/screen-alignment`로 새 헌장에 맞추고, 맞춘 뒤 `design-deslop`으로 전후 비교와 변경별 수락·거절을 기록한다.

## Scope Boundary
- In:
  - 첫 화면 템플릿·스크립트
  - 조형 렌더러(시안 `sculpt.js` 큰 더미를 제품 코드로 옮김)
  - 시작 행동 연결
- Out:
  - 다른 조형 안(파도, 뭉치 등)

## Surface Lanes
- Single frontend lane.

## Contract Surfaces
- 첫 화면 경로와 진입 조건

## Required Evaluators
- `design`, `functional`, `ux-heuristic`

## User-Visible Outcome
- 처음 열면 모래가 쌓였다 흘러내리며 LOCAL BRAIN이 드러나고, 아래에 시작 버튼이 있다.

## Entry And Exit
- Entry point: 홈(로고 또는 헌장이 정한 입구)
- Exit or transition behavior: 시작 행동 버튼으로 해당 화면 이동

## State Expectations
- Default: 조형 재생 후 정지
- Loading: 글꼴 준비 뒤 재생
- Empty: 해당 없음
- Error: 캔버스를 쓸 수 없으면 정지 그림
- Success: 시작 행동 이동

## Dependencies
- FEAT-0184 approved
- FEAT-0185 passed
- FEAT-0187 passed
- FEAT-0196 passed

## Likely Affected Surfaces
- 새 템플릿과 스크립트
- `apps/api/src/routes/` 진입 경로
- 앱 시작 경로(데스크톱)

## Pass Or Fail Checks
- 0.6, 1.3, 2.2, 3.4, 4.6초와 마지막 프레임 캡처가 시안 순서와 같다.
- 동작 줄이기에서 마지막 장면만 그린다.
- 390·320px에서 넘침이 없다.
- 시작 행동 세 개가 키보드로 동작한다.
- `design-deslop` 기록과 평가 통과.

## Regression Surfaces
- 기존 passed Feature의 기능, 경로, 데이터, Back/Forward, 키보드 초점, 320px 필수 조작
- 데스크톱 시작 화면과 첫 실행 설정 흐름

## Harness Trace
- Active spec doc: [spec-0188](../spec/spec-0188-welcome-sand-sculpture.md)
- Active run: [run-20261130-266](../run/run-20261130-266-welcome-sand-sculpture.md)
- Execution profile: `frontend-product`
- Latest evaluator report: [eval-0182](../evaluation/eval-0182-welcome-sand-sculpture.md)
- Latest fix note: none

## Continuity Notes
- `2026-11-30`: approved by the owner's continue-to-the-end instruction and passed (Run266/Eval0182). The interactive `design-deslop` owner review is consolidated at the end of PRD-0032; this run used its criteria as a self-review.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
