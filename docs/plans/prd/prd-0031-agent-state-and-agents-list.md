# PRD-0031: Agent State And Agents List

## Metadata

- ID: `prd-0031`
- Status: `approved`
- Owner role: `human`
- Created: `2026-11-30`
- Updated: `2026-12-01`
- Approval scope: the owner approved this PRD boundary on 2026-11-30 (“승인”). The owner's instruction to continue the workflow to the end approved FEAT-0181~0183 on 2026-12-01 after their boundaries were re-checked.

## Request Summary

Terminal이 코딩 에이전트(Claude Code, Codex 등)의 상태를 알아, 에이전트가 일하는
동안 점자 스피너를 돌리고, 터미널 옆 목록 `작업 현황`을 에이전트가 도는 터미널만
담는 `Agents` 목록으로 바꾼다. 목록은 herdr의 에이전트 목록을 기준으로 한다.

## Source Set

| 출처 | 사용하는 사실 또는 요구 | 한계 |
| --- | --- | --- |
| 사용자 결정 (2026-11-21, brand direction 11차·12차 검토) | “점자 스피너를 받아서 에이전트 상태 감지하기.” “그냥 터미널 말고 Agents 가 도는 터미널만 담는것?” “herdr 기준으로 하자.” | 방향 결정이다. 감지 방법, 지원 에이전트, 상태 매핑은 정하지 않았다. |
| 사용자 위임 (2026-11-30) | 12차 열린 결정 “신호와 기본 정렬 grouped가 괜찮은지”, “PRD를 시작할지”를 “적절히 정해서” 진행하라는 지시 | 제작자가 정한 값은 아래 Confirmed Scope에 근거와 함께 적고, 사용자가 이 PRD를 검토할 때 바꿀 수 있다. |
| [Brand direction plan](../design/session-brand-directions.md) 11·12차와 그 시안(로컬 전용 `.artifacts/brand-direction/phosphor-desk-12.html`) | Agents 목록 줄 배치, grouped·priority, 상태 신호(노란 ?, 초록 별, 초록 점자 스피너, 회색 빈 원), 대비 값 | 시안은 git에 없는 로컬 파일이고 합성 데이터다. 실제 감지는 가정했다. |
| [Terminal policy](../../policies/project/terminal.md#folder-workspace-and-status) | OSC 133 activity는 보고이지 증거가 아니다. 제목 앞 점자는 그대로 옮기며 “LocalBrain agent-thinking/needs-input protocol이 아니다.” 출력 글자·침묵으로 상태를 지어내지 않는다. 출력은 저장·색인하지 않는다. 확인(seen)은 그려진 화면과 실제 입력 포커스가 필요하다. | 이 PRD는 이 문장들 가운데 에이전트 상태 부분을 바꾸는 결정을 요구한다. |
| [Design Constitution](../../policies/design/design-constitution.md) Terminal 항목, [app guide](../../../apps/web/content/docs/terminal.md) | 지금 표시 규칙: ✓ ● ◦ ◇, 제목 점자 칸, “Input requests and unread output are not inferred” | 바뀌면 함께 고쳐야 한다. |
| 현재 구현: `crates/runtime/engine/manager.cjs`, `status.cjs`, `apps/web/static/terminal-state.js`, `terminal.js` | manager가 PTY와 headless xterm 화면을 갖고 OSC 133, OSC 0/2 제목, OSC 7을 읽는다. 전경 프로그램 이름·명령은 모른다. 서버는 출력 글자를 검사하지 않는다. | 2026-11-30 코드 읽기. 실행 확인은 하지 않았다. |
| Orca 소스 (로컬 참조 사본, `src/main/agent-hooks/README.md`, `src/shared/program-status/protocol.ts`, `osc-scanner.ts`) | **OSC 7501 Program Status Protocol**: 프로그램이 자기 상태(`idle, working, done, blocked, error`, `clear`, blocked의 `kind` permission·question·auth, `msg` 한 줄, 진행률, 하위 기록)를 PTY에 쓴다. 터미널은 `OSC 7501 ; ?` 질의에 답한다. Orca의 확인표(2026-11-17): Claude Code 2.1.295부터(2.1.302 실행 확인, 질의 응답 필요), Codex 0.163.0(질의 없이 보냄). 질의에 답하면 Claude Code는 제목에 점자·✳ 글자를 넣지 않는다. 기록은 셸 프롬프트(OSC 133 A)나 화면 초기화(RIS)에서 끝난다. | 다른 제품의 소스와 그 제품의 확인표다. 프로토콜 원문 사양(Orca가 링크한 superlogical.com 문서)은 읽지 않았고 LocalBrain에서 실행하지 않았다. |
| [Eval0168](../evaluation/eval-0168-native-terminal-integration.md) Herdr Comparison | 앞선 평가가 herdr-core의 고정 리비전에서 OSC 7501 형식을 읽었다: `ESC ]7501;key=value:key=value ESC \`, `title`·`msg`는 base64 UTF-8, 상태 `idle/working/done/blocked/error/clear`, `kind` permission·question·auth, 진행률 `u8`, 최대 255개 하위 기록. LocalBrain은 OSC 7501을 구현하지 않으며 호환을 주장하지 않는다고 기록했다. | 원시 파서의 종결자·잘못된 필드·길이 처리는 확인하지 못했다고 기록돼 있다. |
| herdr 소스 (로컬 참조 사본, `src/detect/`, `src/workspace/aggregate.rs`, `src/client/shell/agent_sidebar.rs`, `src/config/model.rs`) | 상태 `working, blocked, idle(seen), done(idle·안 봄)`. 목록은 에이전트가 있는 창만 담는다. 기본 정렬 `spaces`(grouped), 선택 `priority`(blocked 4, done 3, working 2, idle 1, 같으면 최근 변경). 감지는 전경 프로세스 이름과 화면 하단 글자·제목을 규칙 파일로 읽는다. | 화면 글자 읽기는 지금 LocalBrain 정책과 맞지 않아 이 PRD에서 쓰지 않는다(Excluded Scope). |

## Product Intent

에이전트를 여러 터미널(한 탭 최대 16개)에서 돌릴 때, 어느 에이전트가 일하는 중이고
어느 것이 내 답이나 허락을 기다리며 어느 것이 끝났는지 Terminal 한 화면에서 바로
알고, 그 터미널로 바로 간다. LocalBrain은 프로그램이 스스로 보고한 상태만 보여 주고,
출력 글자를 읽어 추측하지 않는다.

## Confirmed Scope

1. **상태 출처는 프로그램 보고(OSC 7501).** manager가 각 터미널 스트림의 OSC 7501
   기록을 읽고 `OSC 7501 ; ?` 질의에 지원 상태와 종류로 답한다. 보고된 `app`, 상태,
   blocked 종류, 기록 시각을 터미널 공개 상태에 더한다. 화면 출력 글자, 침묵, 전경
   프로세스 이름으로 상태를 만들지 않는다.
2. **에이전트 터미널의 정의.** 살아 있는 OSC 7501 기록이 있는 터미널이 에이전트
   터미널이다. 기록은 프로토콜 규칙대로 셸 프롬프트 복귀나 화면 초기화에서 끝나고,
   `done`·`error`는 사용자가 확인할 때까지 남는다.
3. **LocalBrain 상태 모델.** 보고 상태를 화면 상태 다섯으로 묶는다.
   - working: 일하는 중
   - blocked: 내 입력·허락·로그인을 기다림 (`kind` 유지)
   - done: 끝났고 아직 확인하지 않음
   - idle: 확인한 뒤 쉬는 중, 또는 보고된 idle
   - error: 프로그램이 보고한 오류
   확인(seen)은 지금 정책과 같다. 해당 창이 실제로 그려지고 입력 포커스를 받았을
   때만 확인으로 친다. 확인 기록은 저장하지 않는다(view·manager 세대 범위).
4. **Agents 목록.** 터미널 옆 아래 목록 `작업 현황`(모든 전경 터미널)을 `Agents`로
   바꾼다.
   - 에이전트 터미널만 담는다. 일반 터미널은 탭, 창 머리, 상태 막대에 그대로 남는다.
   - 줄 배치는 herdr 기본: 첫 줄 상태 신호와 작업 공간 · 탭, 둘째 줄 에이전트 이름(`app`)과 창 이름.
   - 기본 정렬은 **grouped**(작업 공간·탭 순서)다. 제목 오른쪽 버튼으로 **priority**(blocked, done, working, idle 순, 같으면 최근 변경)로 바꾸고, 선택은 그 view에서 유지한다. grouped를 기본으로 한 까닭: 여러 에이전트가 상태를 계속 바꾸면 priority 정렬에서는 줄이 자주 자리를 옮겨 누르기 어렵다. herdr 기본값도 grouped다.
   - 에이전트가 없으면 빈 상태 문구를 보인다.
   - 줄을 누르면 그 터미널 창으로 초점을 옮긴다.
   - 숨긴(Background) 탭의 에이전트는 Agents 목록에 넣지 않고 Background 목록에 남는다. 탭을 다시 앞으로 올리면 Agents 목록에 들어온다(2026-11-30 사용자 결정: “background는 background에 있어야지. 나중에 다시 표면으로 올려야 Agents layer로 올라오고.”).
5. **신호.** 12차 시안의 신호를 쓴다(2026-11-30 제작자 결정, 사용자 위임).
   - working: 초록 점자 스피너. LocalBrain이 상태에 맞춰 그린다(Claude Code는 질의에 답하면 제목 점자를 멈추므로 제목 글자에 기대지 않는다). 동작 줄이기에서는 멈춘 초록 점.
   - blocked: 노란 `?`
   - done: 초록 별
   - idle: 회색 빈 원
   - error: 빨간 `!`. 참고 도구의 일반 기호를 따른다(2026-11-30 사용자 요청). herdr는 주의가 필요한 상태를 빨간 `!`로 보이고, Orca는 실패를 빨간 점으로 보이지만 막힘과 색으로만 구분된다. 서비스 중지도 빨간 `!`이지만 모든 창에 한꺼번에 나타나고 상태 막대 글자가 함께 있어 구분된다. 접근 이름은 ‘Agent error’다.
   - 같은 신호를 Agents 목록, 창 머리, 탭 표시에 쓴다. 색만으로 구분하지 않고 모양과 접근 이름(설명)을 함께 둔다. 연결 끊김·서비스 중지 등 기존 이상 신호가 에이전트 신호보다 앞선다.
6. **웹과 macOS 앱 모두.** 같은 공통 web 코드로 두 곳에 나온다.
7. **문서와 정책.** Terminal policy, Design Constitution의 Terminal 항목, 앱 안 Terminal 안내(영어·한국어)의 상태 기호표와 ‘에이전트 상태를 추측하지 않는다’ 문장을 이 결정에 맞게 고친다. ‘출력 글자로 추측하지 않는다’는 원칙은 유지한다.

## Excluded Scope

- 화면 출력 글자를 규칙 파일로 읽는 감지(herdr 방식). 지금 정책의 “출력 글자로 상태를 지어내지 않는다”를 유지한다.
- Claude·Codex 설정 파일(`~/.claude/settings.json`, `~/.codex/hooks.json` 등)에 훅을 설치하는 것. 사용자 몰래 외부 설정을 쓰는 일은 제품 범위 밖이다.
- OSC 7501을 보내지 않는 에이전트(Gemini, Cursor, OpenCode 등)의 감지.
- `msg`(작업 요약, 질문 글, 오류 첫 줄)의 저장·색인. 화면 표시 여부도 Uncertainty에 둔다.
- 하위 에이전트(child records) 표시, 진행률 막대.
- Session(수집한 Claude·Codex 대화)과 터미널의 연결.
- OS 알림, Dock 배지, 소리.
- 원격 호스트, 여러 사용자.

## Uncertainty

- **프로토콜 원문.** OSC 7501 사양 원문을 읽지 않았다. 형식과 값은 [Eval0168](../evaluation/eval-0168-native-terminal-integration.md)의 herdr-core 읽기와 Orca 소스·확인표(2026-11-17)에서 가져왔고, 두 출처의 질의 응답과 기록 수명 설명은 Orca 쪽에만 있다. 원시 파서의 경계 처리는 어느 쪽에서도 확인되지 않았다. Foundation 단계에서 원문 확인과 실제 Claude Code·Codex 실행 확인이 필요하다. → 2026-12-01: 원문(revision 0.4)을 확인해 [SPEC-0181](../spec/spec-0181-program-status-report-contract.md)과 [Terminal policy](../../policies/project/terminal.md#program-status)에 반영했다. 실제 Claude Code·Codex 실행 확인은 소유자 승인을 기다린다.
- **Claude Code의 제목 변화.** 질의에 답하면 Claude Code가 제목 점자를 멈춘다(Orca 기록). 지금 제품의 ‘제목 점자 그대로 보이기’는 Claude Code에서 사라지고 LocalBrain 스피너로 바뀐다. 다른 프로그램의 제목 점자 표시를 남길지 정해야 한다. → 2026-12-01: 상태를 보고하지 않는 프로그램의 제목 점자는 같은 자리에 남긴다.
- **지원 범위.** Codex는 질의 없이 보낸다고 기록돼 있으나 blocked 종류는 보내지 않는다(0.163). 버전별 차이와 최소 버전 안내 문구. → 2026-12-01: 앱 안내는 버전 대신 ‘OSC 7501을 보내는 에이전트 CLI(예: 최근 Claude Code)’로 적었다. 버전별 확인은 실제 실행 확인과 함께 남아 있다.
- **앞선 비교와의 관계.** Eval0168은 OSC 7501 미구현을 의도된 차이로 기록했다. 이 PRD가 승인되면 그 차이를 이 PRD가 넘겨받는다. → 2026-12-01: OSC 7501을 구현해 그 차이는 닫혔다. Eval0168은 당시 기록으로 둔다.
- **목록에서 빠지는 것.** 일반 터미널 명령 실패는 Agents 목록에 뜨지 않는다. 대신 탭·창 머리 신호와 Background 집계로 충분한지. → 2026-12-01: 지금처럼 탭·창 머리 신호와 Background 표시로 둔다.
- **`msg` 표시.** 설명(툴팁)에 잠깐 보일지. 보인다면 화면에만 두고 저장하지 않는다. → 2026-12-01: 보이지도 저장하지도 않는다.
- **연결 끊김 중 상태.** 끊긴 동안 마지막 상태를 흐리게 둘지 지울지. → 2026-12-01: 창 머리는 연결 신호가 대신하고, 탭과 Agents 줄은 마지막 보고 상태를 그대로 둔다.

## Constraints

- 보고는 증거가 아니다. 정책과 화면 문구는 “프로그램이 보고한 상태”로 표현한다.
- 터미널 입력·출력·`msg`는 디스크에 쓰지 않고 색인·Session·검색에 넣지 않는다. 메모리 안의 마지막 상태만 둔다.
- 입력 권한(lease), 숨김, 종료, 재연결 동작은 바꾸지 않는다.
- 한 탭 16개 창과 여러 탭에서 화면 갱신 비용이 지금 3초 갱신·스트림 메타데이터 범위를 넘지 않는다.
- 동작 줄이기, 색과 모양 병행, 접근 이름, 라이트·다크 대비 4.5:1 이상(12차 시안 값: 다크 10.2~10.8:1, 라이트 5.5~6.1:1).
- D2Coding에 점자 글자가 없어 운영체제 글꼴로 그린다. 앱 동봉 글꼴로 바꿀지는 디자인 PRD([PRD-0032](prd-0032-phosphor-desk-design-replacement.md))가 정한다.
- 화면 변경은 [PRD-0032](prd-0032-phosphor-desk-design-replacement.md)의 새 디자인 헌장을 따른다. 두 PRD는 따로 승인한다.

## Acceptance Envelope

- Claude Code(질의 응답 후)와 Codex를 실제로 돌렸을 때, 일하는 중·허락 대기·끝남이 그 터미널의 창 머리, 탭, Agents 목록에 보고 시점부터 다음 갱신 안에 맞게 바뀐다.
- 일반 셸만 있는 터미널은 Agents 목록에 없고, 지금의 ✓ ● ◦ ◇ 표시와 상태 문구는 그대로 맞다.
- 끝난 에이전트는 사용자가 그 창을 실제로 보고 입력 포커스를 줄 때까지 done으로 남는다.
- grouped와 priority 정렬이 위 규칙대로 동작하고, 줄을 누르면 그 창에 초점이 간다.
- 출력 글자·`msg`가 디스크나 색인에 남지 않는다.
- 웹과 macOS 앱에서 같은 결과를 보인다.
- 정책·헌장·앱 안 문서가 새 동작과 맞다.

## Candidate Features

세 Feature 모두 경계를 다시 확인한 뒤 승인해 구현했다. FEAT-0181은 실제 Claude Code·Codex 확인을 기다리고, FEAT-0182·0183은 자기 검사를 통과했으며 FEAT-0181을 따른다.

- [FEAT-0181](../feature/feat-0181-program-status-report-contract.md) (foundation): OSC 7501 보고를 읽고 질의에 답하며, 터미널 공개 상태의 에이전트 필드와 수명·확인 규칙을 고정한다.
- [FEAT-0182](../feature/feat-0182-agents-rail-list.md) (product): 작업 현황을 Agents 목록으로 바꾼다(에이전트만, grouped·priority, 빈 상태, 초점 이동).
- [FEAT-0183](../feature/feat-0183-agent-state-signals.md) (product): 창 머리·탭의 에이전트 신호와 점자 스피너, 동작 줄이기, 접근 이름.

## Continuity Notes
- `2026-12-01`: FEAT-0181~0183 approved by the owner's continue-to-the-end instruction and implemented (Run274~276, Eval0190~0192). Remaining for PRD closure: the owner's approval to check real Claude Code and Codex sessions (FEAT-0181) and a macOS app window check for the web-and-app criterion. Implementation decisions for the owner's review: priority order blocked, error, done, working, idle (error had no place in the approved four-state order); accessible names stay Korean (`에이전트 오류` rather than ‘Agent error’) while English conversion is deferred; during a lost connection only pane headers switch to the connection signal; title braille glyphs remain for programs that do not report.

- `2026-11-30`: owner approved the PRD boundary.
- `2026-11-30`: owner answers applied the same day: Background agents stay in Background until restored; agent error uses a red `!`.
- `2026-11-30`: initial draft from the brand direction 11·12차 decisions and the user's 2026-11-30 delegation. Corrected an earlier conversational claim: the product already shows a program-supplied leading braille title glyph; it does not infer agent state.
