# FEAT-0184: Phosphor Desk Design Constitution

## Metadata
- ID: `feat-0184`
- Status: `passed`
- Type: `foundation`
- Surface: `docs`
- Execution Profile: `docs-content`
- Required Evaluators: `contract`, `design`
- Parent PRD: [prd-0032-phosphor-desk-design-replacement](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Goal
- `/init-design`으로 브랜드 방향의 시안과 결정을 근거로 새 디자인 헌장을 만들어, 이후 모든 화면 Feature가 추측 없이 따를 디자인 기준을 고정한다.

## Acceptance Contract
- 새 헌장이 PRD-0032 Confirmed Scope 2·3의 결정을 모두 담고, 지금 헌장의 규칙 가운데 대체되는 것을 명시한다.
- 원시 토큰과 의미 토큰(라이트·다크), 터미널 무대 토큰, 서체 체계, 간격, 모서리, 높이, 모션 토큰(시간·곡선), 반응형 구간, 공통 부품, 상태 표현, 접근성 규칙, AI slop 방지 규칙이 있다.
- 초록의 역할 분담, 위험 색, 주 버튼(뒤집은 버튼), 픽셀 글꼴 쓰는 자리가 정해져 있다.
- PRD-0032 Uncertainty 가운데 헌장이 정해야 하는 것(테마 고르기, 초록 겹침)이 결정되거나 사용자 질문으로 남아 있다.
- `DESIGN.md`와 [design system change history](../design/design-system-change-history.md)가 새 헌장과 맞는다.
- 사용자가 헌장을 승인했다.

## Scope Boundary
- In:
  - `docs/policies/design/design-constitution.md` 교체
  - `DESIGN.md` 갱신
  - 변경 기록 항목
  - `design-evaluation.md`에 새 검사 항목이 필요하면 추가
- Out:
  - CSS·템플릿 변경(FEAT-0185 이후)
  - 시안 그림 커밋(allowlist 검토 전)

## Surface Lanes
- Single frontend lane.

## Contract Surfaces
- 디자인 헌장(모든 화면 Feature의 기준)
- Design Document Governance의 변경 절차

## Required Evaluators
- `contract`, `design`

## User-Visible Outcome
- 직접 보이는 변화는 없다. 이후 화면 변경의 기준이 된다.

## Entry And Exit
- Entry point: PRD-0032 승인 뒤
- Exit or transition behavior: 헌장 승인으로 FEAT-0185~0195의 spec이 가능해진다

## State Expectations
- Default: 해당 없음
- Loading: 해당 없음
- Empty: 해당 없음
- Error: 해당 없음
- Success: 승인된 헌장

## Dependencies
- PRD-0032 승인
- 브랜드 계획 문서와 로컬 시안(근거)

## Likely Affected Surfaces
- `docs/policies/design/design-constitution.md`
- `DESIGN.md`
- `docs/plans/design/design-system-change-history.md`
- `docs/policies/design/design-evaluation.md`

## Pass Or Fail Checks
- Confirmed Scope 2·3의 결정마다 헌장의 해당 절이 있다(대조표).
- 지금 헌장에서 대체되는 규칙 목록이 있다.
- 모든 토큰이 라이트·다크 값을 가지고 대비 계산값이 기록돼 있다.
- 외부 라이선스가 걸린 서체·이미지·라이브러리 코드는 고지가 있다.
- 사용자 승인 기록이 있다.

## Regression Surfaces
- Design Document Governance 절차, 다른 정책 문서의 헌장 링크

## Harness Trace
- Active spec doc: writing contract = this feature's Acceptance Contract
- Active run: [run-20261130-262](../run/run-20261130-262-phosphor-desk-design-constitution.md)
- Execution profile: `docs-content`
- Latest evaluator report: [eval-0178](../evaluation/eval-0178-phosphor-desk-design-constitution.md)
- Latest fix note: none

## Continuity Notes
- `2026-11-30`: passed. The owner's instruction to continue the workflow to the end approved the constitution; Eval0178 `PASS WITH SUGGESTIONS` after one fix pass.
- `2026-11-30`: `/init-design` delta applied to the constitution (Sections 1, 2, 4, 5, 6, shell icons/mark, navigation indicator, accessibility, AI guardrails, Home family, Terminal stage), `DESIGN.md`, governance and change history v71. Unaffected rules were preserved. Source-based check only: token references resolve and contrast values were computed; no rendered check yet. Waiting for owner approval of the constitution.
- `2026-11-30`: boundary re-checked against the approved PRD-0032 (theme, Home, pixel icons, deferred English, form-archive rule) and approved for execution by the owner's “승인” to the stated next step.
- `2026-11-30`: initial draft created at the user's explicit request together with the parent PRD. The parent PRD is still `draft`; under [PRD And Feature Management](../../policies/harness/prd-feature-management.md#planning-gate-summary) this boundary must be re-checked after the PRD is approved and before feature approval. No spec, code or evaluation is authorized.
