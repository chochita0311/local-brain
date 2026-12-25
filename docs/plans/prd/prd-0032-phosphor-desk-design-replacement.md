# PRD-0032: Phosphor Desk Design Replacement

## Metadata

- ID: `prd-0032`
- Status: `approved`
- Owner role: `human`
- Created: `2026-11-30`
- Updated: `2026-12-25`
- Approval scope: the owner approved this PRD boundary on 2026-11-30 (“승인”) after being told that approval starts FEAT-0184 (`/init-design`). FEAT-0184 is approved for execution; the other child Features remain `draft` until re-checked and approved. The new constitution itself still needs owner approval inside FEAT-0184. (2026-12-25: every child Feature was later approved; FEAT-0184, 0185, 0187, 0188, 0189 and 0196 passed, FEAT-0186 was superseded and FEAT-0190–0195 are `in-loop`. The language and function boundary below was amended by the owner's review decisions.)

## Request Summary

LocalBrain의 화면 디자인 전체를 브랜드 방향 연구(1~12차, ‘Phosphor Desk’)에서 정한
방향으로 갈아 끼운다. 새 디자인 헌장을 `/init-design`으로 먼저 만들고, 모든 화면을
`/screen-alignment`로 같은 톤과 매너의 한 방향에 맞춘다. 반응형 웹으로 동작하고,
AI가 만든 듯한 흔한 화면(AI slop)이 되지 않도록 의도된 모션과 디자인 검토를 더한다.

## Source Set

| 출처 | 사용하는 사실 또는 요구 | 한계 |
| --- | --- | --- |
| 사용자 요청 (2026-11-30) | “design을 완전히 갈아끼울 방향을 prd로 작성해봐. 그리고 각 features도 작성하고. [로컬 form-archive]에 고유 스킬이나 design 스킬 ai-deslop 등을 활용해서 ai 슬롭티가 나지 않게 적절한 모션 등을 추가하여 반응형 웹으로 /init-design 부터 시작해서 design constitution을 만들고 /screen-alignment 로 각 페이지를 동일한 tone and manner one direction으로 가보자.” | 방향과 절차의 요청이다. 아래 세부 값은 브랜드 계획의 결정에서 온다. |
| [Brand direction plan](../design/session-brand-directions.md)의 Decisions (2026-11-20~21, 사용자 말 원문 포함) | 아래 Confirmed Scope 2의 결정들 | 계획 문서는 아직 git에 커밋되지 않았다. 시안과 판단 기록은 로컬 전용 `.artifacts/brand-direction/`(git 제외)에 있고 합성 데이터다. 시안 그림은 privacy allowlist 검토 전에는 커밋하지 않는다. |
| [PRD-0031](prd-0031-agent-state-and-agents-list.md) | Agents 목록과 에이전트 신호는 그 PRD가 소유한다. | 따로 승인한다. |
| 현재 디자인 정책: [Design Constitution](../../policies/design/design-constitution.md), [Design Evaluation](../../policies/design/design-evaluation.md), [Design Document Governance](../../policies/design/design-document-governance.md), [DESIGN.md](../../../DESIGN.md), [surfaces](../../policies/design/surfaces/) | 지금 규칙: 따뜻한 빨강 주황 브랜드 강조(`--color-brand-700 #da1e28`가 주 버튼), 초록은 정상·완료, 어두운 면은 고정 내비게이션과 라이브 콘솔에만, macOS 시스템 서체, “Not a mobile-first product”, 라이트 전용(`color-scheme: light`), 920·700·320px 구간, 의미 토큰만 쓰기, 색만으로 상태를 전하지 않기, 지속적인 시각 변경은 헌장 갱신과 버전 기록 필요 | 이 PRD가 승인되면 이 규칙들 가운데 아래 Confirmed Scope와 맞지 않는 것을 새 헌장이 대체한다. |
| [PRD-0029](prd-0029-rust-core-and-responsive-gui.md) (`approved`) | Rust 전환 중 “기존 디자인 토큰·타이포그래피·레이아웃·320px 필수 조작·focus·Back/Forward·설정 초안·Docs 언어”를 유지한다. React/Svelte 재작성은 요구하지 않는다. | 그 유지 조건은 Rust 전환이 화면을 바꾸지 않게 하려는 것이다. 이 PRD는 의도된 디자인 교체이므로 승인 시 그 조건의 디자인 부분을 이 PRD가 넘겨받는다. 320px 조작, focus, Back/Forward는 그대로 지킨다. |
| 현재 구현 (2026-11-30 읽기) | 모든 페이지가 `apps/web/templates/base.html`을 확장하고 MiniJinja로 그린다. CSS는 `styles.css`(3271줄)와 화면별 파일, 토큰은 `styles.css :root`. 아이콘은 Material Symbols 로컬 스프라이트. 동봉 글꼴은 D2Coding뿐. 고정 문구는 한국어와 영어가 섞여 있고 i18n 장치가 없다. 다크 모드가 없다. macOS 앱은 같은 web 코드를 Tauri 창에 띄운다. | 화면 목록은 아래 Confirmed Scope 4. |
| 화면 고정 계약 테스트 | `apps/api/tests/http_core.rs`(대시보드 마크업), `crates/core/tests/native_rendering_contracts.rs`(Markdown 마크업), `tests/test_value_registry.py`(값 이름표), `tests/terminal-colors.test.cjs`(터미널 바탕 `#191919`), `tests/test_desktop_build.py`(styles.css·base.html이 빌드 식별 해시 입력) | 디자인을 바꾸면 이 테스트들의 기대값을 함께 바꿔야 한다. 화면 캡처 테스트는 없다. |
| form-archive, 소유자의 로컬 디자인 요소 라이브러리 (리비전 `a6fb729`, 2026-11-30) | 사용자 자신의 로컬 디자인 요소 라이브러리. 표본을 출처 기록 없이 가져다 쓸 수 있다(2026-11-30 사용자 답). 다만 `vendor/`의 외부 라이브러리 코드, 서체, 이미지는 각자 라이선스를 따른다. 모션 표본 `easing-curves`, `motion-basics`, `spring-bounce`, `stagger-reveal`, `count-up`, `shared-view`, 패턴 `loading-states`, `undo-toast`, 표본 `press-button`, `focus-tooltip`, `dialog-drawer`, `command-menu`, 팔레트·간격·서체 표본. 각 표본은 출처와 도입 조건을 기록한다. | 이 저장소에는 에이전트 스킬 파일이 없다. 사용자가 말한 ‘고유 스킬’은 이 라이브러리의 표본과, 설치된 `brand-direction`, `init-design`, `screen-alignment`, `design-deslop` 스킬로 읽었다(Uncertainty). |

## Product Intent

LocalBrain을 쓰는 개발자가 Sessions, 문서, Terminal을 오가도 한 제품의 같은 손맛을
느낀다. 터미널처럼 차분하고 오래 봐도 눈이 편한 어두운 숲 회색과 밝은 라이트가 한
정체성을 이루고, 초록은 살아 있는 것과 강조에만 쓴다. 움직임은 의미가 있을 때만
짧게 쓰며, 흔한 대시보드 템플릿처럼 보이지 않는다. 휴대폰 폭에서도 모든 기능을 쓸 수 있다.

## Confirmed Scope

1. **헌장부터 다시 만든다.** `/init-design`으로 브랜드 방향의 시안과 결정을 근거로
   새 디자인 헌장을 만들고, `DESIGN.md`(창작 의도)와 헌장 변경 기록을 맞춘다. 헌장이
   승인되기 전에는 화면 코드를 바꾸지 않는다.
2. **브랜드 방향의 결정을 그대로 옮긴다.** (사용자 결정, 브랜드 계획 Decisions)
   - 라이트와 다크 두 모드가 한 정체성이다. 다크는 터미널까지 어둡고 세션 본문은 중립색이다. 라이트는 바탕 `#fafaf9`, 면은 흰색으로 밝다.
   - 터미널 무대(탭, 창 머리, 화면, 상태 막대)는 라이트에서도 어둡다. 터미널 색은 숲 회색: 바탕 `#151a18`, 본문 `#c6cfc9`, 흐린 글자 `#8a958e`, 강조 초록 `#8fd6a3`. 출력 전체가 초록이 아니라 본문은 회백색이고 초록은 강조다.
   - 로고는 도스 글자 LB의 D2 반전 B다. 파비콘은 숲 회색 타일 판(SVG, 16·32px PNG, ICO, apple-touch-icon)이다.
   - 픽셀 글꼴은 2차 시안의 범위(짧은 이름표 등)에만 쓴다.
   - 제품의 고정 문구를 영어로 한다는 결정은 있지만, 한국어·영어 국제화를 정리하기 전까지 이 PRD에서는 문구를 바꾸지 않는다(2026-11-30 사용자 답: “영어로 바꿀 범위는 아직 한글 영문 국제화를 다 정리 못해서 우선 놔둬.”).
     변경(소유자 결정): Sessions 화면(목록, Projects, Chart, Session·Subsession 상세의 이름표·알림·접근 이름, 2026-12-06)과 공용 화면 틀(왼쪽 메뉴, 머리 검색 칸, 건너뛰기 링크, 위치 표시 영역 이름, 2026-12-25)은 영어다. Sessions 화면에 새로 생기는 이름표도 영어다. 다른 화면에 새로 생기는 이름표는 그 화면의 지금 언어를 따르고, 정하기 어려우면 소유자에게 묻는다. 그 밖의 화면과 대화상자, 첫 실행 안내, macOS 앱 메뉴는 지금 문구를 그대로 두고, 바꾸려면 소유자 결정이 필요하다([backlog의 열린 결정](../project/backlog.md#open-decisions)). 앱 안 Docs의 두 언어 판은 그대로다.
   - 아이콘은 시안의 픽셀 아이콘(9×9 격자)으로 바꾼다. 픽셀 컨셉의 일부다(2026-11-30 사용자 답). Material Symbols 스프라이트를 대체하고, 아이콘마다 접근 이름이나 숨김 처리를 유지한다.
   - 라이트의 내 입력 면은 회색 `#eff1ef`, 초록 왼쪽 선, 진한 화자 이름이다.
   - 첫 화면은 홈이다. 홈을 눌러 들어가면 보인다(2026-11-30 사용자 답). 홈은 `/`이고, 로고를 누르면 홈으로 간다(일반 웹 관례에 따른 제작자 결정, 헌장 검토 때 바꿀 수 있음). 지금 `/`의 학습 Dashboard는 Sessions Dashboard·Sessions처럼 자기 경로와 패키지를 가진 화면으로 옮긴다(2026-11-30 사용자 답: “Dashboard는 다른 layer들 Session Dashboard, Sessions 처럼 본인 패키지 구조를 잘 /clean-code 관점에서.”). 들어올 때 LOCAL BRAIN 모래 조형 ‘큰 더미’를 한 번 재생한다. 바닥의 0·1 모래가 들려 글자를 덮는 더미가 되고, 흘러내려 글자만 남아 명암 글자와 옆면으로 끝난다(6.2초). 매번 보는 화면에는 두지 않는다. 동작 줄이기에서는 마지막 장면만 그린다.
   - Terminal: 상태 막대 왼쪽은 초점 창의 이름·경로·브랜치, 오른쪽은 탭 요약. 상태는 두 층이다. 서비스 전체 연결은 상태 막대 왼쪽 맨 앞, 터미널 하나의 상태는 그 창 머리이며 둘 다 평소에는 감춘다. 새 빨강 `#ef8f80`. 창 머리는 글자 없이 신호만 보이고(노란 반원, 빨간 느낌표, 빨간 ×, 회색 자물쇠와 Take control), 연결이 끊기면 각 창 신호가 노랗게 바뀐다. 한 탭에 창이 여럿일 때 초점 밖 창은 투명도 .66(흐린 출력 3.2:1, 확인 기준의 예외로 기록됨).
   - 세션 읽기의 ‘읽은 위치’ 표시(Read up to here, Last read)는 제품에 없는 기능이라 넣지 않는다.
3. **제품 규칙과 부딪히는 것은 이 방향으로 정리한다.** 사용자가 디자인 전체 교체를 요청했으므로, 새 헌장은 다음을 이 방향으로 바꾼다.
   - 브랜드 강조색: 따뜻한 빨강 주황 → 초록 정체성. 주 버튼은 글자색과 바탕색을 뒤집은 버튼(3차 시안). 위험 행동의 빨강은 따로 이름 붙인 위험 색으로 남는다.
   - 초록의 뜻: 살아 있음·실행 중·정상·완료. 색만으로 상태를 전하지 않는 규칙은 유지한다.
   - 어두운 면 규칙: 다크 모드 전체를 들인다(라이트 전용 → 라이트·다크). 기본은 운영체제 화면 모드를 따르고, 설정에서 라이트·다크·시스템을 직접 고를 수 있다(2026-11-30 사용자 답: “일반적인 제품처럼 그렇게.”).
   - 서체: 시안의 체계(UI와 조형 Noto Sans KR, 짧은 이름표 Neo둥근모, 코드와 터미널 D2Coding)를 들여 앱에 동봉한다. 라이선스와 출처를 기록한다.
   - 반응형: ‘Not a mobile-first product’ 문장은 유지할 수 있지만, 모든 화면이 320px부터 넓은 화면까지 기능을 잃지 않고 동작해야 한다.
4. **모든 화면을 같은 방향으로 맞춘다.** 아래 화면 묶음을 하나씩 `/screen-alignment`로 새 헌장에 맞춘다.
   - 공통 틀: 사이드바, 앱 머리(뒤로·앞으로, 검색), 토스트, 툴팁, 대화상자, 설정 대화상자와 첫 실행 설정
   - 첫 화면(새로 둔다)
   - Terminal (`/terminal`)
   - Sessions 목록·차트·Projects(`/sessions`, `/projects`), 세션 읽기(`/sessions/{id}`, 하위 세션), Workflow Focus(`/sessions/{id}/workflow`)
   - Sessions Dashboard와 Insights(`/sessions-dashboard`, `/insights`), 웹 Dashboard(`/`)
   - Local Contexts와 문서(`/context`, `/documents/{id}`), Context Search(`/context-search`), 전체 검색(`/natural-search`, 근거 화면, `/search`)
   - Auto Work와 Affinity Map(`/auto-work`), Workstreams·Run·로컬 자료(`/workstreams`, `/runs/{id}`, `/local-resources/{id}`)
   - Sources(`/sources`), Atlassian(`/atlassian` 하위 화면), Google Drive 설정 탭, Schema(`/schema`)
   - Learning(`/learning`, 읽기, 노트), Docs(`/help`)
   - 범위 밖: API 문서 화면(`/docs`, `/redoc`)
5. **반응형.** 모든 화면을 1440, 1100, 920, 700, 390, 320px에서 가로로 넘치지 않고 필수 조작을 할 수 있게 한다. 구간은 새 헌장이 정하고, 화면이 사사로운 구간을 만들지 않는다는 규칙은 유지한다.
6. **모션.** 새 헌장에 모션 토큰(시간, 곡선)과 쓰는 자리를 정한다. 상태 변화를 알리는 짧은 전환, 누름 반응, 목록 등장, 불러오기 상태, 숫자 변화, 첫 화면 조형에 쓴다. form-archive 표본(`easing-curves`, `motion-basics`, `stagger-reveal`, `count-up`, `loading-states`, `press-button`, `shared-view`)을 출처 기록 없이 출발점으로 쓴다. 제품에 넣을 때 문제가 될 수 있는 외부 라이선스(`vendor/`의 라이브러리 코드, 서체, 이미지)만 확인한다. 모든 모션은 동작 줄이기에서 멈추거나 즉시 끝나고, 어떤 상태도 움직임으로만 전하지 않는다.
7. **AI slop 방지.** 화면 묶음마다 맞춘 뒤 `design-deslop` 검토(전후 비교, 변경마다 수락·거절)를 거친다. 새 헌장에 흔한 템플릿 표현(의미 없는 그라데이션, 장식 카드, 아무 데나 쓰는 강조색, 의미 없는 아이콘 나열 등)을 막는 규칙을 둔다.
8. **문서와 테스트를 함께 고친다.** 화면 사용법이 바뀌면 앱 안 안내(영어·한국어)를, 고정 계약 테스트의 기대값을 같은 변경에서 고친다.

## Excluded Scope

- 새 기능이나 정보 구조 변경. 화면에 무엇이 있는지는 그대로 두고 모양과 문구와 움직임을 바꾼다. 예외는 첫 화면 추가와 위 2의 결정, 그리고 소유자가 검토 중 승인한 읽기 화면 조작이다: 질문 목록 레일(Questions, 2026-12-01), 긴 세션의 Top(2026-12-05), Pinned 행의 핀 해제와 Undo(2026-12-01), References 찾기 칸(2026-12-06), 같은 사람·같은 분 메시지 묶기(2026-12-07), 안에서 스크롤되는 Subsessions 목록(2026-12-07), 제목 두 줄 표시와 줄바꿈되는 제목 편집 칸(2026-12-25).
- 한 탭 16개 창 지원. 지금 헌장은 한 탭 4개 창이다. 16개는 Terminal 제품 계획에서 따로 정한다. 이 PRD는 창이 여럿일 때의 모양만 정한다.
- Agents 목록과 에이전트 상태 신호(PRD-0031이 소유).
- React·Svelte 등으로 화면을 다시 짜는 것. MiniJinja 템플릿과 지금 JS 구조를 유지한다.
- 고정 문구의 영어 전환과 다국어 장치(i18n). 국제화를 정리한 뒤 별도 계획이 소유한다. 이 PRD에서는 지금 문구를 그대로 둔다. 앱 안 Docs의 한국어·영어 두 판도 그대로다. 예외는 위 Confirmed Scope 2에 적은 소유자 결정(Sessions 화면, 공용 화면 틀)이다.
- API 문서 화면(`/docs`, `/redoc`), macOS 앱 시작 화면(`apps/desktop/ui/`)의 재설계. 시작 화면은 로고·색만 맞출지 Uncertainty.
- 외부 서비스로 시안이나 화면을 보내는 것.

## Uncertainty

- 해결: 학습 Dashboard의 새 경로와 데스크톱 시작 화면은 [FEAT-0196](../feature/feat-0196-home-route-and-learning-dashboard-package.md)이 정했다(`/learning/today`). 서체 동봉은 [FEAT-0185](../feature/feat-0185-theme-type-and-motion-tokens.md)가 OFL 글꼴과 출처 기록으로 끝냈다. 초록의 역할 나누기는 [디자인 헌장](../../policies/design/design-constitution.md)(FEAT-0184)이 정했다.
- **열 번째 검토의 Sessions 목록 시안(2026-12-07, 선택 대기).** H 열 머리글, D 하루 묶기 또는 T 짧은 날짜, Q 줄무늬 없는 행. 로컬 검토 파일에 있고, 소유자가 고르기 전까지 지금 목록을 유지한다.
- **소유자가 미룬 화면(2026-12-07).** Workflow Focus 재구성, 검색 입력 통일, Atlassian·Auto Work 머리. 소유자 말로는 아직 제대로 정리가 끝난 기능이 아니어서 지금 정리하지 않는다. 이 화면들을 가진 FEAT-0190, 0192, 0193, 0194는 이 부분 없이 받아들일지 소유자 결정이 필요하다.
- **Session 상세의 Workflow 링크(2026-12-02, 결정 대기).** Workflow Focus로 가는 입구라 남겨 두었다.
- **macOS 앱 시작 화면**과 앱 아이콘을 같은 PRD에서 바꿀지.

## Constraints

- 절차: `/init-design` → 헌장 승인 → 토큰·서체·모션 기반 → 공통 틀 → 화면 묶음별 `/screen-alignment` → 묶음별 `design-deslop` 검토 → Design Evaluation, Interaction Evaluation, 기능 평가. 화면 작업은 Frontend Product 프로파일을 따른다.
- 접근성: 본문·보조 글자 4.5:1 이상(초점 밖 터미널 창 .66은 기록된 예외), 색과 모양·글자 병행, 키보드 조작과 보이는 초점, 동작 줄이기, 화면 읽기용 이름.
- 개인 정보: 시안·캡처는 합성 데이터만 쓴다. 이미지와 글꼴은 `.privacy-allowlist` 검토 전에는 커밋하지 않는다. 커밋 전 `scripts/check-repo-privacy.sh`.
- 앱과 웹이 같은 코드를 쓴다. macOS 앱 창에서도 확인한다.
- 화면을 바꾸는 동안 기능, 경로, API, 데이터는 바꾸지 않는다. 회귀 범위는 기존 passed Feature들이다.
- 외부 서체·이미지·라이브러리 코드를 들이면 라이선스를 확인하고 필요한 고지를 남긴다. 사용자 자신의 form-archive 표본은 출처 기록이 필요 없다.

## Acceptance Envelope

- 새 디자인 헌장, `DESIGN.md`, 헌장 변경 기록이 승인됐고 위 결정과 맞다.
- 모든 범위 화면이 라이트·다크에서 새 헌장의 토큰만 쓰고, 같은 공통 틀·서체·간격·모션 규칙을 따른다.
- 모든 화면이 1440~320px에서 가로로 넘치지 않고 필수 조작을 할 수 있다.
- 묶음마다 `design-deslop` 검토 결과와 Design·Interaction·기능 평가가 기록됐다.
- 동작 줄이기에서 움직임이 멈추고 정보는 그대로 전해진다.
- 고정 계약 테스트와 앱 안 Docs가 새 화면과 맞고, 웹과 macOS 앱에서 같은 결과다.

## Candidate Features

사용자 요청(2026-11-30)에 따라 PRD와 함께 만든 Feature 목록이다. 각 Feature의 상태와 실행 기록은 해당 Feature 문서가 소유한다.

Foundation:

- [FEAT-0184](../feature/feat-0184-phosphor-desk-design-constitution.md): `/init-design`으로 새 디자인 헌장, `DESIGN.md`, 변경 기록을 만든다.
- [FEAT-0185](../feature/feat-0185-theme-type-and-motion-tokens.md): 라이트·다크 토큰, 테마 선택, 동봉 서체, 모션 토큰의 CSS 기반과 출처 기록.
- [FEAT-0186](../feature/feat-0186-static-ui-english-contract.md): `superseded`. 영어 전환을 국제화 정리 뒤로 미뤄 이 PRD에서 뺐다.

Product:

- [FEAT-0187](../feature/feat-0187-shared-shell-and-brand-mark.md): 공통 틀, D2 반전 B 로고, 파비콘, 반응형 틀.
- [FEAT-0196](../feature/feat-0196-home-route-and-learning-dashboard-package.md): `/`를 홈으로 비우고 학습 Dashboard를 자기 경로·패키지로 옮긴다(`/clean-code` 관점, 화면 모양 변경 없음).
- [FEAT-0188](../feature/feat-0188-welcome-sand-sculpture.md): 홈(첫 화면)과 LOCAL BRAIN 큰 더미 조형.
- [FEAT-0189](../feature/feat-0189-terminal-stage-alignment.md): Terminal 무대(숲 회색, 상태 두 층, 창 머리 신호, 초점 밖 흐림).
- [FEAT-0190](../feature/feat-0190-sessions-and-reading-alignment.md): Sessions 목록·차트·Projects, 세션 읽기, Workflow Focus.
- [FEAT-0191](../feature/feat-0191-dashboards-alignment.md): Sessions Dashboard, Insights, 웹 Dashboard.
- [FEAT-0192](../feature/feat-0192-context-and-search-alignment.md): Local Contexts, 문서, Context Search, 전체 검색.
- [FEAT-0193](../feature/feat-0193-work-organization-alignment.md): Auto Work, Affinity Map, Workstreams, Run, 로컬 자료.
- [FEAT-0194](../feature/feat-0194-sources-and-connectors-alignment.md): Sources, Atlassian, Google Drive 설정, Schema.
- [FEAT-0195](../feature/feat-0195-learning-docs-settings-alignment.md): Learning, Docs, 설정 대화상자와 첫 실행 설정.

## Continuity Notes
- `2026-12-25`: session closeout. The body now records the owner's review decisions that changed this PRD's boundary: the language rule (Sessions screens and shared chrome in English, other copy unchanged until an owner decision), the reader controls the owner approved, the resolved Uncertainty items and the current open items. Rounds v78–v90 ran as owner-directed design passes without a new Run; FEAT-0190–0195 and their Runs and Evaluations carry notes pointing here.
- `2026-12-25`: thirteenth owner review applied (design v90). The owner found the equal strip cells odd, asked for no rule between columns, columns sized by their content as in the Sessions list, and a tighter strip; the strip is now one filled band with content-sized columns spread evenly. The owner also asked for privacy-check exceptions for the two vendor font files and questioned why such exceptions were spread over several places; [FIX-0144](../fix/fix-0144-privacy-check-reviewed-exceptions.md) moves every reviewed file and match exception into `.privacy-allowlist` and the tests onto one synthetic address. The tenth review's list proposals still await selection.
- `2026-12-25`: twelfth owner review applied (design v89). The owner preferred the info strip's filled cells (reversing the flat strip of v88) with the facts spread across the column, asked for the Subsession list to end on its third row, and approved English for the shared chrome (navigation and header search); the pages and dialogs those controls open, the first-run setup notice and the macOS app menu keep their current copy. The tenth review's list proposals still await selection, and the privacy check's three flagged files await the owner's decision on the check itself.
- `2026-12-25`: eleventh owner review applied (design v88). The owner reported that editing a title shrank its field in the list and in Session detail, that the info strip's proportions looked odd for what Source and Path show, that the Subsession list should show three entries and then scroll, and that an untitled Session's title should show about two lines. The strip complaint matched proposal I from the tenth review, which is now applied; the list proposals from the tenth review (H column headings, D day groups or T compact dates, Q quiet rows) still await the owner's selection, as does the ninth review's question about English shared chrome.
- `2026-12-07`: tenth owner review applied (design v87). The owner chose C1 (message runs) and declined S1, S2 and C2. The owner asked that the Session detail's column and rail match the Sessions list and **Pinned Sessions**; they now share one frame, the Subsession page read on request included, and the longer line measure is reported to the owner as a tradeoff. The owner asked for a bounded Subsession list (five and a half rows with an inner scroll), a readability research pass on the Sessions list and a token and tone audit of the Sessions screens. The Workflow Focus rebuild, search form unification and the Atlassian and Auto Work headers stay deferred: the owner said they are not completed features and need no work now. The date-dependent Atlassian catalog test derived freshness at the wall clock; it now derives it at each frozen case's capture time. Waiting for the owner's selection in the local reviews `.artifacts/design-deslop/2026-12-07-tenth-pass/proposal/review.html` (H column headings, D day groups or T compact dates, Q quiet rows) and `.artifacts/design-deslop/2026-12-07-tenth-pass/proposal-detail/review.html` (I flat info strip).
- `2026-12-06`: ninth owner review applied (design v86). The owner selected L1–L3 and R1 (not R2) from the v85 proposals and decided that the remaining Korean labels on the Sessions screens become English; that decision covers the Sessions list, Projects view, Chart, Session and Subsession details, including notices, accessible names and the related evidence marks, while shared chrome (navigation, header search, Settings) keeps its copy. The scan-status words come from the value registry, which the Sources page and the Sessions Dashboard share, so those two screens show the English words too. The owner also flagged uneven spacing between consecutive one-line messages (a trailing block margin, fixed) and an odd Session path (a Claude parser rule, fixed in FIX-0143), and asked for a better direction than the aligned two-line row, which stays in place until a choice is made. Waiting for the owner's selection in the local review `.artifacts/design-deslop/2026-12-06-ninth-pass/proposal/review.html`: S1 inline path and branch, S2 project-name emphasis, C1 message runs, C2 turn hairlines. Search form unification means the sixth-pass finding on the Search, AI Search and Atlassian screens (form controls with five different right edges, three different layouts); it stays open with the Workflow Focus rebuild and the Atlassian and Auto Work headers.
- `2026-12-05`: eighth owner review applied (design v85). The owner asked for a way back to the top of long Sessions, aligned Sessions row paths and branches with a considered answer for two missing states, a smaller and balanced unpin toast with a common icon instead of Korean text, Settings in the app's tone, a smaller title shade, readable long related materials and Pinned Sessions, a fix for the top question marking the second, an inner scroll for the question list, and a light-mode quality pass. The owner's question about the toast label was taken as a request for this label (`Undo` with a glyph, `Session unpinned`); new labels added this round are English (`Top`, `Back to top`, `Path, source missing`) under the PRD's language rule. A research-sadr pass on long reference lists was a self-review (no designated worker exists; no owner usage data; the owner database was not read): it advised against a dropdown for a browse list of 91 items and found a type-to-filter field and owner-relevant facets to be the common answer, with folding for groups only when readers need a subset. Applied and listed in v85. Waiting for the owner's selection in the local review `.artifacts/design-deslop/2026-12-05-eighth-pass/proposal/review.html`: L1 Home sculpture green, L2 lighter light list bands, L3 lighter light navigation surface, R1 a find field and R2 a mentioned-by filter for related materials. Still open: the remaining Korean labels on Sessions screens, the Workflow Focus rebuild, search form unification, the Atlassian and Auto Work headers.
- `2026-12-05`: seventh owner review applied (design v84). The owner confirmed the Home sculpture should replay on every Home entry, approved changing the chart pin to the new pin language with its surface doc, and asked for English labels on the Session info strip and the question and event counts; that request supersedes keeping copy until i18n for those labels only, and the path presence labels in the value registry changed to `Available`/`Missing` with it. The owner also asked for an overall light-mode quality pass; it found structural differences between themes (shadow lists that drew in light only) and outlines and large marks that read heavier on paper, and changed those. Not changed and open for the owner: the remaining Korean labels on Sessions screens (the readout, 대화, 질문으로 이동, 관련 자료, Sessions 목록), the Workflow Focus rebuild, search form unification and the Atlassian and Auto Work headers.
- `2026-12-03`: sixth owner review applied (design v83). The owner asked for the long-conversation scroll to stop running away, for no unintended hovers, and for a subagent audit of brand tone, drift and slop. The owner requested subagents explicitly; four general-purpose read-only auditors ran on the isolated synthetic server (no named designated worker exists), and their 58 findings were checked against code and measurements before any change. Two findings were refuted or not adopted on evidence: the toast is already centred, and the light paper tone stays because the owner twice called the warmer tone yellowish. Larger items wait for a decision or a dedicated pass: the Workflow Focus rebuild (still in the pre-redesign composition), search form unification, the Atlassian and Auto Work header restructure, copy and language changes, the chart pin color and the Home replay policy.
- `2026-12-03`: fifth owner review applied (design v82). The owner asked why the answer frame kept an empty band and noted the text still read large; a research-sadr pass compared Korean reading pages, WCAG 1.4.8, KLREQ and Apple's HIG (values in the v82 history row) and was a self-review: no designated worker exists for independent review, and Notion's and chat apps' pages were not measured (headless rendering blocked; logged-in apps avoided). Applied: 13px text filling a 620px reading column that is the measure, grayscale antialiasing for dark-theme text, the meta cue and word on one baseline, the Subsession count with a caret instead of the new `하위` label (new Korean copy the PRD keeps out until i18n), a usage-gauge Sessions Dashboard glyph, Pinned titles ending before the date column, and the detail pin as the lists' glyph at the top right. The owner's message referenced a sixth image (#37, `하위`) that arrived as a duplicate of the reader screenshot; it was read as the Sessions list trigger, the only `하위` label added in this PRD. The owner also asked whether the presence check time was dropped as a duplicate of last activity: it is a different value (when LocalBrain last looked for the original file) and stays in the word's tooltip.
- `2026-12-03`: fourth owner review applied (design v81): Pinned rows keep the branch at the left and a compact date column at the right (clock today, month-day this year, full date before), the detail meta line uses the lists' provider cue instead of a dot and source name, and conversation text reads at 14px within a 532px prose measure while code and tables keep the frame width. Measured from the owner's screenshots, the view was scaled by about 110% (a 28px line pitch against the expected 25.5px), so 15px text read as about 16.5px there. The 15px text and 700px frame had given mixed Korean lines of 62 to 67 characters. A 620px reader column was tried and rejected, because it wrapped the info strip into two rows.
- `2026-12-02`: third owner review applied (design v80): a dashboard scan pass that always completes, a fixed Subsession count track, a slim Pinned cross, 28px toolbar controls, one-word original presence with the check time in its tooltip, a quiet detail action group, no repeated source cues, 15px conversation reading with cleaner inline code, shorter notes, and fewer, state-bound motions (drawn underlines, press, transform-only indicators, one-block entrance). The owner noted that the detail `작업 흐름` link could be removed; it stays, restyled, pending a decision since it is Workflow Focus's entry point from a Session. taste-skill (`references/taste-skill`) was read; its marketing-page rules were not applied, only its motion and link layers.
- `2026-12-02`: owner decisions: keep both the app-header location and the reader's `← Sessions 목록` link; do not subset the Korean font for now (small gain). Owner review asked for less AI-slop and more brand fidelity with form-archive and impeccable as references; the readability pass is applied (design v79): Sessions row tracks and hover, pixel pin, 32px toolbar controls, Sync glyph states with an in-place refresh, Pinned Sessions headings, reader prose and times, related materials, cooler light neutrals, browser surfaces and state motion. Codex image attachment envelopes ([FIX-0141](../fix/fix-0141-codex-image-attachment-envelopes.md)) and Sessions Dashboard scope latency ([FIX-0142](../fix/fix-0142-sessions-dashboard-scope-latency.md)) were fixed alongside. taste-skill was not available locally; impeccable's craft-floor, operate, polish and animate references and form-archive specimens (loading states, tab strip, press button) guided the pass.
- `2026-12-01`: owner review of the applied screens: the overall feel is on track, but other screens read as tokens only, motion was not visible, the List menu opened leftward, Pinned Sessions floated, related materials sat below the question list and `원본 있음 확인` was unclear. Cause found: the flat-section rule sat before the card rules it should replace, so most panels stayed boxed. Applied (v78): the composition pass on every route, compact Pinned Sessions with an unpin control and undo, reader rail tabs aligned with the info strip, compact related materials, English original presence with `checked`, header locations on detail screens (owner approved trying them on detail screens only) and visible motion. Also found and fixed: a v77 regression squeezed Sessions row titles at 700px and below, and the first motion draft wrote classes and counting text into the Sessions Dashboard, which its refresh then mistook for new data; motion now uses the Web Animations API and the refresh compares after counting settles. The Korean font size question was answered (not applied); a new-terminal delay was measured and fixed as [FIX-0136](../fix/fix-0136-terminal-cold-start-in-development-builds.md).
- `2026-12-01`: owner feedback: sizes, widths and spacing had kept too much of the previous screens, light mode lacked the study's feel, Subsession buttons broke row consistency, List|Chart becomes a dropdown (Sessions|Projects stays), and motion was not noticeable. A design-deslop comparison against the study (local review `2026-12-01-study-alignment`) found the base colors identical and the differences in sizes, widths, line weight, filled cues and boxed answers; these were aligned (v77) with usability motion. Header breadcrumbs remain open.
- `2026-12-01`: owner decisions: the Session source filter becomes a dropdown aligned to the list column (Sessions/Projects and List/Chart stay segmented per the agent's recommendation), dates use `2026-11-17 15:19`, and the work continues to other screens with appropriate motion. Applied: masthead headings, readouts and flat panels on every route, the link menu, numeric dates and productive motion (v76). Header breadcrumbs remain open. The R1–R7 review is superseded by the applied composition; the next owner review covers the applied screens.
- `2026-12-01`: owner approved the Sessions pilot direction and asked to continue with the reader; the reader composition is applied (v75). The owner also approved adding the study's Jump to list (`질문으로 이동`) while keeping every existing element; this is the second exception to the no-new-feature rule after Home. Header breadcrumbs and short dates remain open.
- `2026-12-01`: owner clarification: screens follow the study's layout and tone and manner; only Korean copy waits for the language-settings work. An earlier agent answer that this PRD kept layouts was wrong: the exclusion covers information structure (what each screen contains), not its composition. A `/research-sadr` review found the aligned families kept their old compositions (metric cards, boxed lists and side cards, split toolbars, conversation timeline rail) and the motion use sites (press, list entrance, count change, loading, shared view) were defined but not implemented. Plan: Sessions and Projects first as a pilot (applied), then the reader, other inventories, detail pages and dashboards by the same patterns, then productive motion at the listed sites; the study's Jump to list, header breadcrumbs and short dates are new or language-coupled and wait for the owner's decision. The R1–R7 review is folded into the composition review.

- `2026-12-01`: FEAT-0190~0195 screen-family alignment implemented (Run268~273). The consolidated design-deslop review is local-only under `.artifacts/design-deslop/`: the applied identity report `lb-prd0032-identity` (HEAD design against the current tree) and the proposal review `lb-prd0032-refinements` for six agent-made refinements (R1 selection and current items in brand, R2 thin neutral chart bars, R3 Korean word wrapping, R4 shell-wide narrow navigation reveal, R5 conversation dots and border, R7 Mermaid token theme). PRD closure waits for the owner's decision; rejected refinements are reverted.
- `2026-11-30`: owner approved the PRD boundary; theme follows the OS with a manual Light/Dark/System setting; `/` becomes Home and the learning Dashboard moves to its own route/package (FEAT-0196); FEAT-0184 approved for execution.
- `2026-11-30`: owner answers applied the same day: English conversion deferred until i18n is organized (FEAT-0186 superseded), pixel icons adopted, the first screen is Home, form-archive samples need no provenance record (only third-party licenses are checked).
- `2026-11-30`: initial draft from the brand direction decisions (1~12차) and the user's 2026-11-30 request.
