---
task_category: feature
status: Done
---

# TASK-L3-agent-repos

**상태**: Done (2026-11-10 KST / 2026-11-09 UTC, 스프린트 2026-11-10-01. 구현 `8cebeb2`, 리뷰 수정 `b6bd46e`)
**우선순위**: P0 (사용자 결정 2026-11-10: skill 전환 판단 전에 필요한 작업)
**타입**: Feature

## 배경

측정(`.spec/strategy/2026-11-10-skill-pivot.md` 1절)에서 Ropeman이 에이전트 스킬 저장소를 거의 못 읽는다는 것이 나왔다. jakubkrehel/skills는 104개 중 최대 9개, tt-a1i/archify는 1,189개 중 최대 29개만 AI에 갔고 Markdown은 0개였다.

## 해결

- Markdown 개요(`markdownOutline.ts`): frontmatter name·description, H1~H6, 저장소 안 파일 링크. 본문·코드 블록·HTML 주석은 읽지 않음
- 포함 경로(설정창 새 칸)가 모든 제외 규칙보다 우선. 에이전트 지침 위치 기본 포함 (`.agents`, `.cursor`, `.gemini`, `.claude/skills` 등, `.github/instructions` 등)
- `.mjs`·`.cjs`·`.mts`·`.cts`·`.mdc` 등록
- 일반 Markdown은 파일 한도·요약 예산에서 맨 뒤
- 처음 화면이 사용자 제외 목록을 무시하던 기존 버그 수정
- ADR-20

## DoD

- [x] 두 스킬 저장소에서 SKILL.md 전부가 AI 요약에 들어감 (15/15, 5/5)
- [x] 요약 크기가 기본 한도 250KB 안 (43.8KB, 148.7KB)
- [x] 본문·코드 블록이 요약에 들어가지 않음 (테스트)
- [x] 병리적 긴 줄에서 100ms 안 (테스트)
- [x] unit 773, E2E 123 passed / 15 skipped, build 통과

## 남김

- 포함 설정을 바꿔도 시맨틱 캐시 키는 그대로 (기존 제외 설정과 같음)
- 설정 텍스트는 blur에서만 저장 (기존 동작)
