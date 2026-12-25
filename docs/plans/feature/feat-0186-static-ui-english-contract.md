# FEAT-0186: Static UI English Contract

## Metadata
- ID: `feat-0186`
- Status: `superseded`
- Type: `foundation`
- Surface: `mixed`
- Execution Profile: `foundation-contract`
- Required Evaluators: `contract`
- Parent PRD: [prd-0032-phosphor-desk-design-replacement](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Goal
- 제품의 고정 문구와 내용의 경계를 정하고, 고정 문구를 영어로 바꾸는 규칙과 그 문구를 고정하는 테스트·값 이름표의 소유를 정해 화면 Feature가 같은 기준으로 바꾸게 한다.

## Acceptance Contract
- 고정 문구(메뉴, 제목, 버튼, 이름표, 상태, 오류, 확인창, 툴팁, 화면 읽기용 이름)와 내용(세션 제목, 대화, 문서, 터미널 출력, 사용자 이름)의 경계가 예와 함께 정해져 있다.
- JS와 Rust가 만드는 문구, 값 이름표(`crates/core/resources/value-registry.json`)를 어디까지 바꾸는지 PRD Uncertainty를 풀어 정했다.
- 영어 문구 규칙(대소문자, 줄임말, 시간·숫자 표기)이 있다.
- `<html lang>`과 앱 안 Docs 두 언어판의 관계가 정해져 있다.
- 값 이름표 테스트와 마크업 테스트를 어떻게 갱신하는지 정해져 있다.

## Scope Boundary
- In:
  - 문구 규칙과 경계 문서
  - 값 이름표 소유 규칙
  - 테스트 갱신 규칙
- Out:
  - 화면별 문구 변경 자체(각 화면 Feature)
  - i18n 장치

## Surface Lanes
- Lane `docs`:
  - path roots: `docs/policies/`
  - dependencies: 없음
  - owning role: builder
  - expected evidence: 규칙 문서
  - evaluator ownership: contract
- Lane `registry`:
  - path roots: `crates/core/resources/value-registry.json`, `tests/test_value_registry.py`
  - dependencies: docs
  - owning role: builder
  - expected evidence: 테스트 통과
  - evaluator ownership: contract

## Contract Surfaces
- 값 이름표 레지스트리
- `<html lang>`
- 앱 안 Docs 언어 매개변수

## Required Evaluators
- `contract`

## User-Visible Outcome
- 직접 보이는 변화는 없다(이름표 레지스트리를 바꾸면 그 이름표가 영어가 된다).

## Entry And Exit
- Entry point: PRD-0032 승인 뒤
- Exit or transition behavior: 화면 Feature가 이 규칙을 쓴다

## State Expectations
- Default: 해당 없음
- Loading: 해당 없음
- Empty: 해당 없음
- Error: 해당 없음
- Success: 규칙 확정

## Dependencies
- FEAT-0184 approved

## Likely Affected Surfaces
- `docs/policies/project/app-documentation.md` 또는 새 문구 규칙 문서
- `crates/core/resources/value-registry.json`
- `tests/test_value_registry.py`

## Pass Or Fail Checks
- 경계 예시가 각 화면 묶음에서 최소 하나씩 있다.
- 값 이름표 테스트가 통과한다.
- 화면 Feature가 추측 없이 쓸 수 있는지 contract 평가가 통과한다.

## Regression Surfaces
- 앱 안 Docs 언어 전환, 값 이름표 표시

## Harness Trace
- Active spec doc: none
- Active run: none
- Execution profile: `foundation-contract`
- Latest evaluator report: none
- Latest fix note: none

## Continuity Notes
- `2026-12-25`: no separate i18n plan exists yet. Under PRD-0032 the owner made the Sessions screens (2026-12-06) and the shared chrome (2026-12-25) English; the remaining copy and any i18n mechanism are an [open decision](../project/backlog.md#open-decisions).
- `2026-11-30`: superseded the same day. The owner deferred English conversion until Korean/English internationalization is organized; PRD-0032 no longer includes it. A later i18n plan owns this boundary.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
