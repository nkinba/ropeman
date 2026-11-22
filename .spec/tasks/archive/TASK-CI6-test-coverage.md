---
task_category: ci
status: Done
---

# TASK-CI6: 테스트 커버리지 보강

**상태**: Done
**우선순위**: P1
**요구사항 ID**: CI6

## 목표 (Goal)
테스트가 누락된 services/stores 파일에 대응하는 테스트를 추가하고, 신규 파일 생성 시에도 테스트 누락을 감지하도록 lint-staged hook을 개선한다.

## 배경
- CLAUDE.md 규칙: "src/lib/services/ 또는 src/lib/stores/ 파일 변경 시 대응하는 .test.ts 반드시 추가"
- 현재 `check-test-exists.mjs`는 기존 파일의 .test.ts 존재만 체크 — 신규 파일은 감지 불가
- services 12개, stores 1개에 테스트 누락

## DoD (Definition of Done)

### 우선순위 높음 (이번 세션에서 변경된 파일)
- [x] CI6-1: semanticCacheService.test.ts 생성 (Cache API 저장/복원/삭제/크기)
- [x] CI6-2: aiService.test.ts 생성 (track 분기, 캐시 lookup, Gemini 호출, 에러 처리)

### 우선순위 중간
- [x] CI6-3: bridgeService.test.ts (connect/disconnect, WebSocket 모킹)
- [x] CI6-4: cacheService.test.ts (Orama 초기화, 검색, 추가, LRU eviction)
- [x] CI6-5: fileSystemService.test.ts (디렉토리 읽기, fallback 처리)
- [x] CI6-6: parserService.test.ts (Worker 통신, 파일 파싱)
- [x] CI6-7: layoutStore.test.ts (split 토글, 패인 포커스)

### 우선순위 낮음
- [x] CI6-8: searchService.test.ts
- [x] CI6-9: exportService.test.ts
- [x] CI6-10: embeddingService.test.ts
- [x] CI6-11: architectureService.test.ts
- [x] CI6-12: syntaxThemeService.test.ts

### Hook 개선
- [x] CI6-13: check-test-exists.mjs 개선 — 신규 staged 파일도 .test.ts 존재 여부 체크

## 참고 사항
| 항목 | 위치 |
|------|------|
| 기존 hook | scripts/check-test-exists.mjs |
| 테스트 패턴 | vitest, AAA, vi.mock() |
| 테스트 예시 | src/lib/services/aiAdapter.test.ts |
