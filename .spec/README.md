# 작업 기록 (.spec)

Ropeman은 사람 한 명이 AI 코딩 에이전트(주로 Claude Code)와 함께 만들고 있다. 이 폴더는 그 작업의 기록이다. 스프린트마다 무엇을 했는지, 에이전트가 만든 코드를 누가 어떤 기준으로 검증했는지, 틀린 것을 어떻게 고쳤는지가 남아 있다. 2026-11-23까지는 git 밖에 두었다가 이날 저장소로 옮겼다. 그래서 그 전 기록에는 git 이력이 없고, 그 뒤 변경은 커밋으로 남는다.

하네스(에이전트가 일하는 규칙, 스킬, hook, CI) 전체를 평가한 문서는 [`docs/HARNESS-EVAL.md`](../docs/HARNESS-EVAL.md)에 있다.

## 폴더

| 경로 | 내용 |
| --- | --- |
| [`PRD.md`](PRD.md) | 제품 비전, 구현 현황, 로드맵, 변경 이력 |
| [`tasks/`](tasks/) | 태스크 파일(목표, 범위, DoD, 상태). 끝난 것은 `tasks/archive/` |
| [`history/`](history/) | 스프린트마다 쓴 changelog. 커밋, 리뷰 결과, 교훈, 이월한 것 |
| [`reviews/`](reviews/) | 스프린트 리뷰 보고서. 지적마다 증상, 원인, 수정, 결정, 회귀 테스트 |
| [`bug-report/`](bug-report/) | 다시 생길 수 있는 버그의 유형별 카탈로그. 증상에서 원인으로 가는 진단 경로와 해결 이력 |
| [`metrics/`](metrics/) | 운영 메트릭 기준선 |
| [`workflow/claude.md`](workflow/claude.md) | 메인테이너가 에이전트와 일하는 규칙(작업 주기, 리뷰, 기록) |

공개 규칙(구조, 명령, 테스트)은 [`AGENTS.md`](../AGENTS.md)에, 아키텍처와 결정 기록은 [`docs/ARCH.md`](../docs/ARCH.md)와 [`docs/adr/`](../docs/adr/)에 있다.

## 세 질문으로 읽기

### 1. AI가 틀린 코드를 만들었을 때, 원인을 찾아 다시 시켰나

- [`reviews/2026-11-12-02-review.md`](reviews/2026-11-12-02-review.md)의 "절차 교훈". 비밀값이 새는 문제를 같은 전제로 두 번 고쳤다가 둘 다 실패했다. 세 번째에는 전제를 버리고 "`.env`는 아예 읽지 않는다"로 다시 시켰다. 같은 절에는 git stash 사고를 처음에 담당 에이전트 탓으로 봤다가 lint-staged 백업이 원인인 것을 찾아 정정한 기록도 있다.
- [`history/2026-04-12-01.md`](history/2026-04-12-01.md)의 "주요 교훈". 원인을 잘못 짚은 채 캐시를 쌓으려던 일이 "근본 원인 진단 전 해결책 금지"(AP-9)가 됐다. 리뷰 에이전트의 오탐은 "현재 파일을 직접 확인한다" 규칙이 됐다.
- [`reviews/2026-11-13-01-review.md`](reviews/2026-11-13-01-review.md)의 "비공개 금지어 커밋 검사" 절. 검증자의 Critical을 작성자가 직접 다시 재현한 뒤 고쳤다. 작성자 자신의 브리프 예시가 테스트에 들어간 실수도 찾아, push 전에 커밋을 다시 만들어 뺐다.

### 2. 결과가 애매할 때, 통과와 실패를 가를 기준을 만들었나

- [`reviews/2026-11-12-04-review.md`](reviews/2026-11-12-04-review.md)의 #72 절. 회귀 테스트는 수정 전 소스에서 실제로 실패하는 것을 확인한 뒤에야 인정했다.
- [`history/2026-11-12-04.md`](history/2026-11-12-04.md)의 T2-3. 지도 검증기를 일부러 망가뜨리는 변이 검사가 처음에는 30/32였고, 테스트 둘을 더해 32/32가 됐다.
- [`docs/measurements/2026-11-13-paseo-graphify-comparison.md`](../docs/measurements/2026-11-13-paseo-graphify-comparison.md). 판정 규칙을 모델 호출 직전에 문서에 먼저 적었다(사전 등록). 이번 실행 기록에는 규칙의 해시가 없어 순서는 작성 세션 기록으로만 확인되고, 리뷰 뒤 다음 실행부터 호출 기록에 해시를 남기도록 고쳤다. 결과는 차이를 찾지 못했고, 그대로 보고했다.
- [`docs/HARNESS-EVAL.md`](../docs/HARNESS-EVAL.md)의 1절. 하네스를 평가하기 전에 강함, 보통, 약함, 없음의 기준부터 정했다.
- [`metrics/2026-11-09-baseline.md`](metrics/2026-11-09-baseline.md)의 3.2절. 실제 사용과 봇을 가르는 기준. [`bug-report/INDEX.md`](bug-report/INDEX.md)의 "등재 기준". 어떤 버그를 카탈로그에 올릴지의 기준.

### 3. 지난번의 실패를 막는 무언가가 지금 작업에 남아 있나

- [`docs/HARNESS-EVAL.md`](../docs/HARNESS-EVAL.md)의 6.2절 표(문제, 원인, 수정, 11/09 시점의 상태)와, 그 뒤 상태를 적는 맨 앞의 "이후 바뀐 것". 평가가 틀렸던 곳도 정정으로 남겼다.
- [`.claude/skills/code-reviewer/references/common_antipatterns.md`](../.claude/skills/code-reviewer/references/common_antipatterns.md). 리뷰에서 나온 실수를 안티패턴(AP)으로 올린 목록이다. 리뷰 에이전트가 매번 읽는다.
- [`bug-report/`](bug-report/)의 문서마다 있는 "해결 이력" 표. 같은 유형이 다시 생기면 그 표에 줄을 더한다.
- 사고 뒤에 생긴 기계 장치. 마무리 절차가 빠지던 일에서 [`.husky/pre-push`](../.husky/pre-push)가, 데모가 조용히 고장 났던 일에서 [`scripts/health-check.mjs`](../scripts/health-check.mjs)가, 이 폴더를 공개하기 전에 [`scripts/check-private-terms.mjs`](../scripts/check-private-terms.mjs)가 생겼다.

## 여기에 없는 것

제품 전략, 메모, 학습 노트, 디자인 조사, 보안 감사 보고서는 공개하지 않는다. 기록 안에서 `strategy/`, `memo/`, `knowledge/`, `design/`, `handoff/`, `metrics/data/`(운영 메트릭 원본) 같은 경로를 가리키는 링크는 그래서 열리지 않는다. 공개하지 않는 문구는 커밋 hook이 git 밖의 목록으로 검사해 막는다([`scripts/check-private-terms.mjs`](../scripts/check-private-terms.mjs)).
