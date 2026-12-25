# FEAT-0196: Home Route And Learning Dashboard Package

## Metadata
- ID: `feat-0196`
- Status: `passed`
- Type: `foundation`
- Surface: `fullstack`
- Execution Profile: `fullstack-product`
- Required Evaluators: `contract`, `functional`
- Parent PRD: [prd-0032-phosphor-desk-design-replacement](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Goal
- `/`를 홈(FEAT-0188)이 쓸 수 있게 비우고, 지금 `/`가 그리는 학습 Dashboard를 Sessions Dashboard·Sessions처럼 자기 경로와 패키지를 가진 화면으로 옮긴다. 경로·모듈 책임을 `/clean-code` 관점으로 정리하되 화면 모양과 동작은 바꾸지 않는다.

## Acceptance Contract
- 학습 Dashboard가 자기 경로(이름은 이 Feature가 정한다. 예: `/learning` 아래)에서 지금과 같은 내용과 동작으로 열린다.
- 학습 화면의 경로 처리, 템플릿, 정적 파일이 한 모듈(패키지)에 모여 있고, `/`의 처리는 설정 모듈(`apps/api/src/routes/settings.rs`의 `home`)이 아니라 홈의 책임 위치에 있다.
- 학습 쪽이 `/`로 보내던 이동(예: 제출 뒤 `/#today-title`)이 새 경로를 가리킨다.
- 데스크톱 앱의 시작 화면 설정과 첫 실행 설정이 홈과 어떻게 맞물리는지 정해져 있고 동작한다(예: 시작 화면 값에 홈을 두는지).
- 기존 링크와 북마크(`/`로 들어오던 학습 화면)가 어디로 가는지 정해져 있다.
- 앱 안 Docs와 정책 문서의 경로 설명이 맞다.

## Scope Boundary
- In:
  - 경로 이동과 이동 규칙
  - 학습 Dashboard 모듈 정리(`/clean-code` 관점)
  - `/` 처리의 책임 위치 이동(홈 화면 자체는 FEAT-0188)
  - 관련 테스트와 문서
- Out:
  - 화면 모양 변경(FEAT-0195)
  - 홈 화면과 조형(FEAT-0188)
  - 학습 기능 변경

## Surface Lanes
- Lane `api`:
  - path roots: `apps/api/src/routes/`
  - dependencies: 없음
  - owning role: builder
  - expected evidence: Rust HTTP 테스트
  - evaluator ownership: contract, functional
- Lane `web`:
  - path roots: `apps/web/templates/`, `apps/web/static/`
  - dependencies: api
  - owning role: builder
  - expected evidence: 브라우저 확인
  - evaluator ownership: functional

## Contract Surfaces
- 경로: `/`, 학습 Dashboard의 새 경로, 학습 하위 경로의 이동 대상
- 데스크톱 시작 화면 설정 값(`startup_screen`)
- 앱 안 Docs의 경로 설명

## Required Evaluators
- `contract`, `functional`

## User-Visible Outcome
- 학습 Dashboard는 새 경로에서 그대로 보인다. `/`는 홈 자리로 비워진다(홈 화면이 들어오기 전에는 이 Feature가 정한 임시 동작).

## Entry And Exit
- Entry point: `/`와 학습 경로
- Exit or transition behavior: 학습 제출·숨기기 뒤 이동이 새 경로로 간다

## State Expectations
- Default: 학습 Dashboard가 새 경로에서 지금과 같다
- Loading: 지금과 같다
- Empty: 지금과 같다
- Error: 지금과 같다
- Success: 지금과 같다

## Dependencies
- PRD-0032 approved
- FEAT-0184 approved(홈 입구와 내비게이션 규칙)

## Likely Affected Surfaces
- `apps/api/src/routes/settings.rs`, `learning.rs`, `mod.rs`
- `apps/web/templates/dashboard.html`, `learning-*.html`
- `apps/api/tests/`의 경로 테스트
- `apps/web/content/docs/`의 학습·시작 화면 설명

## Pass Or Fail Checks
- 새 경로에서 학습 Dashboard의 내용과 동작이 옮기기 전과 같다(HTTP 테스트와 브라우저 확인).
- 학습 제출·숨기기 뒤 이동이 새 경로로 간다.
- 데스크톱 시작 화면과 첫 실행 설정이 정한 대로 동작한다.
- `/`의 처리가 설정 모듈에 없다.
- `cargo +1.90.0 test --workspace --all-targets --locked`가 통과한다.

## Regression Surfaces
- 학습 기능 전체, 데스크톱 시작 화면, 첫 실행 설정, Back/Forward

## Harness Trace
- Active spec doc: [spec-0196](../spec/spec-0196-home-route-and-learning-dashboard-package.md)
- Active run: [run-20261130-264](../run/run-20261130-264-home-route-and-learning-dashboard-package.md)
- Execution profile: `fullstack-product`
- Latest evaluator report: [eval-0180](../evaluation/eval-0180-home-route-and-learning-dashboard-package.md)
- Latest fix note: none

## Continuity Notes
- `2026-11-30`: approved by the owner's continue-to-the-end instruction and passed (Run264/Eval0180). The learning dashboard is `/learning/today`; desktop launch stays on `/desktop/start`.
- `2026-11-30`: initial draft from the owner's answer that the learning Dashboard should get its own package like Sessions Dashboard and Sessions, viewed through `/clean-code`.
