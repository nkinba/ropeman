---
task_category: quality
cover: "[[task-cover-refactor.png]]"
status: Done
---

# TASK-R2: 레거시 패턴 리팩토링

**상태**: Done
**우선순위**: P2
**요구사항 ID**: R2

## 목표 (Goal)
코드 리뷰(AP-1, AP-2, AP-4, AP-6, AP-7)에서 식별된 레거시 패턴 및 구조적 문제를 해소하여 코드 일관성과 유지보수성을 개선한다.

## DoD (Definition of Done)

### AP-1: 레거시 Svelte 4 스토어 마이그레이션
- [x] `chatStore.ts` → `chatStore.svelte.ts` (writable → $state 싱글턴)
- [x] `i18nStore.ts` → `i18nStore.svelte.ts` (writable → $state 싱글턴)
- [x] `themeStore.ts` → `themeStore.svelte.ts` (writable → $state 싱글턴)

### AP-2: 서비스 Stateless 리팩토링
- [x] `parserService.ts` — projectStore 직접 수정 제거, 결과만 반환
- [x] `bridgeService.ts` — 연결 상태를 authStore에 완전 위임

### AP-4: 에러 핸들링 표준화
- [x] AIResult 타입 정의 (`{ ok: true; content } | { ok: false; error; code }`)
- [x] `aiService.ts` — 에러를 content에 담는 패턴 → AIResult 반환으로 변경
- [x] UI 컴포넌트에서 에러/정상 상태 분기 처리

### AP-6: Map 복사 최적화
- [x] `semanticStore` — 분석 요청 추가/제거 시 불필요한 Map 복사 제거

### AP-7: AnalyzeModal 비즈니스 로직 분리
- [x] API 키 유효성 검증 로직 → 서비스 계층으로 이동
- [x] Bridge 연결 관리 로직 → bridgeService로 위임

## 참고 사항
| 항목 | 위치 |
|------|------|
| 코드 리뷰 결과 | `.spec/review/code-review-results.md` |
| Anti-patterns 문서 | `.claude/skills/code-reviewer/references/common_antipatterns.md` |
| Coding standards | `.claude/skills/code-reviewer/references/coding_standards.md` |
