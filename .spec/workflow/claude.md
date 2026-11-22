# Ropeman 메인테이너 작업 규칙

저장소의 `AGENTS.md`(공개, 기여자용)에 더해 메인테이너 본인 작업에만 쓰는 규칙이다. 이 파일은 `.spec/workflow/claude.md`에 있고, git에 올리지 않는 `CLAUDE.local.md`가 `@.spec/workflow/claude.md`로 불러온다. 공개 규칙(기술 스택, 구조, 컨벤션, 제약, 테스트, ARCH·ADR)은 `AGENTS.md`가 정본이고 여기서 되풀이하지 않는다.

## 공개 파일과 비공개 파일

git이 추적하는 메인테이너 파일이다. 모든 체크아웃과 워크트리에 있다.

- `.spec/`: PRD, 태스크, history, 리뷰, bug-report, 이 파일(`workflow/claude.md`). 들어가는 곳은 `.spec/README.md`
- `docs/HARNESS-EVAL.md`: 하네스 평가와 그 뒤에 바뀐 것
- `.claude/skills/catchup`, `changelog`, `sprint`, `sync`, `design-import`: 메인테이너가 쓰는 스킬
- `.husky/pre-push`, `scripts/check-sprint-completion.mjs`: `sprint/*` 브랜치 push 때 PRD 날짜와 changelog를 확인한다. 다른 브랜치에서는 아무것도 하지 않는다

git 밖에 있고 메인 체크아웃 디스크에만 있는 파일이다. `.gitignore`가 막는다.

- `CLAUDE.local.md`: 이 파일을 불러오는 한 줄
- `.private/`: Obsidian 볼트를 가리키는 symlink. 전략, 메모, 학습 노트, 디자인 조사, 금지어 목록(`blocked-terms.txt`)
- `scripts/notify.sh`: `.claude/settings.json`의 알림 훅이 부르는 ntfy 알림. 토픽 이름 때문에 비공개로 둔다
- `.stitch-html/`: 디자인 정본 HTML과 `DESIGN.md` (`design-import` 스킬)

개인 맥락은 `.private/`에만 쓴다. `.spec/`, 커밋, PR 본문, 코드 주석에는 쓰지 않는다. pre-commit, commit-msg, pre-merge-commit 훅이 `.private/blocked-terms.txt`로 스테이지 내용, 파일 이름, 커밋 메시지를 검사한다. PR 본문은 훅이 보지 않으므로 직접 확인한다.

## Agent Onboarding

- 새 세션: `/catchup`(.spec/history 최신 3개) → 레퍼런스 확인 → `/sync`(소스 스캔).
  - `.spec/PRD.md` 비전·로드맵, `.spec/tasks/` 원자적 태스크, `docs/ARCH.md` 아키텍처, `docs/adr/` 결정 기록(형식은 `docs/adr/README.md`). 없으면 사용자에게 확인한다.
- 개발은 pstack(poteto-mode) 플레이북을 따른다. 에이전트는 제품 방향 결정, 새 프레임워크·저장소·주요 의존성 도입(같은 PR에 ADR)에서만 멈추고 사용자에게 묻는다.
- 스프린트 ID는 `YYYY-MM-dd-{n}`(예: `2026-03-03-01`)이고 PRD 로드맵, history 파일명, changelog, 브랜치명에 쓴다. 날짜 + 당일 순번(01부터)이고, 당일 기존 파일이 있으면 순번을 올린다.
- 스프린트 실행(대상 선정, Task 상태)과 마무리(PRD 6개 필드, Task, changelog, finalize PR)는 사용자가 요청할 때만 하고, 절차는 `sprint` 스킬에 있다.

## 작업 주기 (일상 작업)

커밋 경계 = 의사결정 경계. 구현 커밋(A)과 리뷰 수정 커밋(B)을 분리해 git 이력에 "구현 → 리뷰 수정" 경계를 남기고, 각 커밋은 따로 revert할 수 있어야 한다. 주기는 한 스프린트 안에서 여러 번 돌 수 있고, 태스크 하나씩 리뷰해도 여러 개를 묶어 리뷰해도 된다.

1. 작업 단위마다 `unit/{sprint_id}/{slug}` 브랜치를 만든다. `sprint/{sprint_id}`는 마무리 전용이고 pre-push 훅(`.husky/pre-push` → `scripts/check-sprint-completion.mjs`)이 그때 마무리 누락을 검사한다.
2. 구현 → `npm run test:unit && npm run build` 통과 → **커밋 A** `feat({scope}): ...`/`fix(...)`, 복수 태스크면 `feat: SH1, SH2 구현` (리뷰 전 상태).
3. pstack `thermo-nuclear-review`를 작성자와 다른 모델의 검증 서브에이전트로 돌린다. `/code-reviewer`는 이 주기에서 쓰지 않는다(수시 점검용).
4. 리뷰 보고서 `.spec/reviews/{sprint_id}-review.md`: 대상, C/W/S 개수, 이슈별 증상·원인·수정·결정, 오탐과 스킵한 Suggestion의 이유. 새 안티패턴은 `.claude/skills/code-reviewer/references/common_antipatterns.md`로 올리고 링크한다. 2차 리뷰는 같은 파일에 절을 추가한다(삭제 금지). 보고서는 리뷰 시점의 스냅샷이다.
5. Critical·Warning은 바로 고치고 Suggestion은 판단한다. 스프린트 중 고친 버그는 `.spec/bug-report/`에 기록한다(아래 Bug Report 규칙).
6. 테스트·빌드 재통과 → **커밋 B**(리뷰 수정 + 리뷰 보고서) `review: {요약} ({C}C/{W}W/{S}S)`, 본문은 주요 수정 목록과 `- 리뷰 보고서: .spec/reviews/{sprint_id}-review.md`.
7. 단위 PR은 검증을 통과하면 `gh pr merge --auto --merge`로 자동 병합을 건다. main이 앞서 있으면 `gh pr update-branch`로 맞추고, PR CI가 통과하는 순간 GitHub가 병합한다(squash 금지: feat·review 커밋이 main에 보이게). 사용자 승인 단계는 없고 사용자는 병합된 결과를 검토한다.

후속 개발과 수정은 독립 커밋(`feat: ...`, `fix: ...`)으로 잇는다. PRD·Task 상태·changelog 같은 메타데이터는 이 주기에서 건드리지 않는다(리뷰 수정 커밋과 메타데이터 커밋은 분리).

## 문서 위치

- `docs/`(공개, git 추적): ARCH와 ADR. 구조나 결정이 바뀌면 코드와 같은 커밋에서 갱신한다.
- `.spec/`(공개, git 추적): PRD, 태스크, history, 리뷰, 작업 규칙(`workflow/`). 메타데이터도 코드처럼 커밋으로 이력을 남긴다.
- `.private/`(비공개, git 밖): 전략, 메모, 학습 노트.
- 외부 디자인 도구(Stitch 등) 산출물을 코드에 반영할 때는 `design-import` 스킬의 절차(매핑표 확인 → 전수 변환 → 검증 → 정본 관리)를 따른다.

## 리뷰·보안 감사 스킬의 메인테이너 방식

공개 스킬(`code-reviewer`, `security-audit`)은 기여자용으로 일반화했다. 메인테이너는 아래 방식을 덧붙여 쓴다.

- `code-reviewer`
  - 리뷰 대상은 스프린트 작업 파일이다(빌드 산출물과 `.spec`은 제외).
  - Warning은 이번 스프린트 안에서 고치거나, 명시적으로 태스크로 이월한다.
  - 새 안티패턴을 기록할 때 `**관련 스프린트**: YYYY-MM-DD-NN`을 단다.
  - 체크리스트 문서화 항목에 더해: 버그를 고치면 `.spec/bug-report/`의 해당 문서를 갱신하고 새 유형이면 INDEX와 새 문서를 만든다(아래 Bug Report 규칙), `.spec/tasks/` 태스크 상태를 갱신한다(To-Do → In-Progress → Done), `.spec/history/`에 changelog를 쓴다. 새 패키지 설치 뒤 `node_modules/.vite` 캐시 문제는 B006이다.
  - 새 태스크를 만들기 전에 `ls .spec/tasks/TASK-{접두사}*.md`로 ID 접두사 충돌을 확인한다(AP-13).
  - 스프린트 마무리에서는 `code-reviewer` 먼저 → 이슈 수정 → 필요하면 `simplify` → 배포 직전 `security-audit` 순서로 쓴다.
- `security-audit`
  - 스프린트 종료 직전(마무리 커밋 직후, 배포 전)에 돌린다. 스프린트 단위의 심층 감사다.
  - 보고서는 `.private/reviews/security-YYYY-MM-DD.md`에 저장하고(스킬에 이 경로를 저장 경로로 준다), 이전 감사 비교도 `.private/reviews/security-<이전 날짜>.md`와 한다. 취약점 상세가 담기므로 공개하는 `.spec/`에 두지 않는다. 보고서 제목과 대상 브랜치에 sprint ID(`sprint/YYYY-MM-DD-NN`)를 쓴다.
  - Critical/High는 바로 티켓(`.spec/tasks/TASK-*.md`)으로 올린다. Medium은 다음 스프린트 P1 편입을 검토한다.
  - 처리 기한: Critical은 스프린트 종료 블로커(즉시 수정 후 재검증), High는 스프린트 종료 후 1주 안에 수정하고 Task를 만든다, Medium은 다음 스프린트 P1 후보. Findings Register의 Due 칸과 Action Items는 스프린트 단위(`sprint-NN+1`, P1 편입, 별도 스프린트)로 적는다.
  - False positive의 최종 확인은 `YYYY-MM-DD sprint-NN`으로 적는다.
  - 공격면 맵(`attack_surface_map.md`)은 스프린트 종료 때 `sync` 스킬과 함께 갱신한다.
  - 경량 모드(Phase 3 생략)는 다른 일과 겹칠 때 쓴다. 유료 보안 도구는 들이지 않는다(OSS와 Claude 내장 기능만).
- 글쓰기: 영어 문장은 `humanizer` 스킬, 에이전트용 영어는 pstack `unslop`, 한국어는 `ko-unslop`.

## Bug Report 규칙

- 스프린트 진행 중 버그를 발견하고 해결할 때마다 `.spec/bug-report/`에 기록한다.
- `.spec/bug-report/INDEX.md`는 버그 유형별 인덱스다. 새 유형을 추가하면 여기도 갱신한다.
- 각 버그 문서(B001~)에는 **증상**, **원인 분류**, **증거**(에러 메시지, 스택 트레이스 등), **해결 방법**, **해결 이력**을 쓴다.
- 기존 유형에 해당하는 버그는 그 문서의 '해결 이력' 표에 날짜 + 문제 + 해결을 추가한다.
- 새로운 유형의 버그는 새 문서(B00N-xxx.md)를 만들고 INDEX에 등록한다.
- `npm install` 후 이상 동작이 생기면 B006(의존성 오류)부터 의심한다. `node_modules/.vite`를 지우고 다시 설치한다.

## File Ownership (멀티 에이전트 충돌 방지)

- `src/lib/stores/`, `src/lib/services/`, `src/lib/components/`는 한 번에 한 에이전트만 고친다.
- 같은 파일을 두 에이전트가 동시에 고치지 않도록 Task에 파일 경로를 적는다.

## 이전 규칙 (GEMINI.md에만 남아 있던 것)

예전 `GEMINI.md`는 CLAUDE.md의 오래된 사본이었다. 지금은 `sprint` 스킬과 위 작업 주기가 대신하지만, 잃지 않도록 내용을 남긴다. 위 규칙과 다르면 위 규칙이 이긴다.

- 스프린트 수행(사용자가 스프린트 실행을 요청했을 때만)
  1. `.spec/PRD.md`의 '7. 우선순위 및 로드맵'에 따라 `.spec/tasks`의 Task별 요구사항(md)을 파악한다.
  2. Task를 Agent Team으로 가능하면 병렬 수행한다. 충돌 가능 지점을 먼저 파악해 계획을 세운다. 각 Task는 개발, 테스트, 코드 리뷰 단계를 거친다.
  3. Task를 처음 작업할 때 상태를 'To-Do' → 'In-Progress'로 바꾼다.
  4. Task의 DoD를 모두 마쳤을 때만 상태를 'Done'으로 바꾼다.
  5. 스프린트가 끝나면 `.spec/PRD.md`와 Task 파일(상태, DoD)을 갱신한다.
  6. 스프린트는 최대 4개 Task다. 미완료 Task를 포함하고 P1에서 가져와 4개를 채운다.
- PRD '7. 우선순위 및 로드맵'은 이전 스프린트(직전 1개, 그 전 이력은 `.spec/history/`), P0(현재, 최대 4개), P1(다음) 세 절로 관리한다. P2 이후는 각 태스크 파일의 '우선순위' 속성으로 관리한다. 종료 시 완료 P0 → 이전, 미완료 P0 잔류, P1에서 채움, `.spec/tasks/` 전체에서 준비된 P2(의존성 해소, 기반 기능 완료) → P1 승격.
- 스프린트 완료 시 `/changelog`로 `.spec/history/{sprint_id}.md`에 변경사항을 기록한다.
- (예전 규칙. 지금은 작업 주기 7번의 자동 병합 정책이 대신한다) 스프린트 마무리 전에 사용자에게 결과를 보고하고 승인을 받는다. 승인 후 `sprint/{sprint_id}` 브랜치를 만들고 커밋, push, `gh pr create`(base main). PR 제목은 `sprint/{sprint_id}` 완료 태스크 요약, 본문은 완료/미완료 태스크와 주요 변경사항.
- Custom Commands: `/sync`(코드베이스 스캔), `/catchup`(.spec/history로 맥락 복원), `/changelog`(변경사항 문서화). 지금은 `.claude/skills/`의 스킬이다.
