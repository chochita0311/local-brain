# FEAT-0185: Theme, Type And Motion Tokens

## Metadata
- ID: `feat-0185`
- Status: `passed`
- Type: `foundation`
- Surface: `frontend`
- Execution Profile: `foundation-contract`
- Required Evaluators: `contract`, `design`, `functional`
- Parent PRD: [prd-0032-phosphor-desk-design-replacement](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Goal
- 새 헌장의 토큰을 CSS 기반으로 옮기고 라이트·다크 테마 선택, 동봉 서체, 모션 토큰을 고정해, 화면 Feature가 값을 새로 만들지 않고 쓰게 한다.

## Acceptance Contract
- `styles.css`의 토큰 층이 새 헌장의 원시·의미 토큰을 라이트·다크 모두 가진다.
- 기본은 운영체제 화면 모드를 따르고, 설정의 라이트·다크·시스템 선택이 우선한다. 처음 그릴 때 깜박이지 않는다.
- Noto Sans KR, Neo둥근모(또는 헌장이 정한 서체)와 D2Coding을 로컬 파일로 동봉하고 라이선스 고지를 남긴다.
- 모션 토큰(시간·곡선)과 동작 줄이기 처리가 한 곳에 있다.
- 픽셀 아이콘(9×9 격자) 스프라이트가 Material Symbols 스프라이트를 대체할 수 있게 준비되고, 아이콘 이름과 접근 이름 규칙이 있다.
- 기존 화면은 아직 옛 모양이어도 깨지지 않는다(이전 토큰 이름의 연결 또는 단계적 교체 규칙이 있다).
- `tests/terminal-colors.test.cjs` 등 토큰 값을 고정한 테스트의 기대값이 새 값과 맞다.

## Scope Boundary
- In:
  - 토큰 CSS
  - 테마 선택
  - 서체 파일과 라이선스 고지
- 픽셀 아이콘 스프라이트
  - 모션 토큰
  - privacy allowlist 검토 요청
- Out:
  - 화면별 모양 변경(FEAT-0187 이후)

## Surface Lanes
- Single frontend lane.

## Contract Surfaces
- CSS 사용자 정의 속성 이름과 값
- 테마 선택 값의 저장 위치
- 서체 파일 경로와 라이선스 기록

## Required Evaluators
- `contract`, `design`, `functional`

## User-Visible Outcome
- 설정에서 테마를 바꾸면 전체 색이 바뀐다(화면 모양은 이후 Feature에서 맞춘다).

## Entry And Exit
- Entry point: 앱을 열 때
- Exit or transition behavior: 해당 없음

## State Expectations
- Default: 헌장이 정한 기본 테마
- Loading: 첫 그리기 전 테마 적용
- Empty: 해당 없음
- Error: 서체를 못 불러오면 대체 서체
- Success: 선택한 테마 유지

## Dependencies
- FEAT-0184 approved

## Likely Affected Surfaces
- `apps/web/static/styles.css`(토큰 층)
- `apps/web/templates/base.html`
- `apps/web/static/shell.js` 또는 설정
- 서체 파일 위치
- `.privacy-allowlist`
- `tests/`의 토큰 고정 테스트

## Pass Or Fail Checks
- 라이트·다크 전환 시 모든 의미 토큰이 값을 가진다(계산된 값 검사).
- 첫 그리기에서 테마 깜박임이 없다.
- 서체가 네트워크 없이 불러와진다.
- 동작 줄이기에서 모션 토큰이 0 또는 즉시 끝남으로 바뀐다.
- 기존 화면 캡처에 깨짐이 없다.
- macOS 앱 창에서 같은 결과다.

## Regression Surfaces
- 기존 passed Feature의 기능, 경로, 데이터, Back/Forward, 키보드 초점, 320px 필수 조작
- 데스크톱 빌드 식별 해시 입력

## Harness Trace
- Active spec doc: [spec-0185](../spec/spec-0185-theme-type-and-motion-tokens.md)
- Active run: [run-20261130-263](../run/run-20261130-263-theme-type-and-motion-tokens.md)
- Execution profile: `foundation-contract`
- Latest evaluator report: [eval-0179](../evaluation/eval-0179-theme-type-and-motion-tokens.md)
- Latest fix note: none

## Continuity Notes
- `2026-11-30`: passed (Run263/Eval0179). Added the `--text-navigation` role found in the rendered check.
- `2026-11-30`: approved for execution by the owner's instruction to continue the workflow to the end; boundary re-checked against the approved PRD-0032 and the passed constitution.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
