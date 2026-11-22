---
task_category: quality
cover: "[[task-cover-quality.png]]"
status: Done
---

# TASK-CI2: 단위 테스트

**상태**: Done
**우선순위**: P0
**요구사항 ID**: CI2

## 목표 (Goal)
Vitest 기반 단위 테스트 환경을 구축하고 P0 순수 함수(서비스, 유틸리티)의 커버리지 80%를 달성.

## DoD (Definition of Done)

### 기능 기준
- [x] CI2-1: Vitest 설정 (`vitest.config.ts` + Svelte/TS 지원)
- [x] CI2-2: 서비스 레이어 단위 테스트 (`services/` 내 순수 함수)
- [x] CI2-3: 유틸리티 단위 테스트 (`utils/` 순수 함수)
- [x] CI2-4: 스토어 레이어 단위 테스트 (`stores/` 상태 변경 로직) — 10개 스토어 162 tests
- [x] CI2-5: `npm run test:unit` 스크립트 (package.json에 명령 추가)

### 흐름 기준
- [x] `npm run test:unit` 실행 시 Vitest가 전체 단위 테스트를 수행한다
- [x] P0 순수 함수의 커버리지가 80% 이상이다
- [x] 각 테스트 파일이 해당 소스 파일과 동일 경로에 `*.test.ts`로 위치한다

## 테스트 대상 우선순위

| 파일 | 테스트 용이성 | 우선순위 | 이유 |
|------|:------------:|:--------:|------|
| `languageDetector.ts` | 높음 | P0 | 순수 함수, 입출력 명확 |
| `skeletonExtractor.ts` | 높음 | P0 | 순수 함수, AST → 스켈레톤 변환 |
| `graphBuilder.ts` | 높음 | P0 | 순수 함수, 그래프 구성 로직 |
| `semanticGraphBuilder.ts` | 높음 | P0 | 순수 함수, 노드/엣지 변환 |
| `syntaxThemeService.ts` | 중간 | P1 | DOM 의존 (jsdom mock 필요) |
| `cacheService.ts` | 중간 | P1 | IndexedDB 의존 (fake-indexeddb mock) |
| `aiService.ts` | 낮음 | P2 | 외부 API 의존 (fetch mock) |
| `bridgeService.ts` | 낮음 | P2 | WebSocket 의존 (mock server) |

## 참고 사항
| 항목 | 위치 |
|------|------|
| 설정 파일 (예정) | `vitest.config.ts` |
| 서비스 레이어 | `src/lib/services/` |
| 유틸리티 | `src/lib/utils/` |
| 스토어 | `src/lib/stores/` |
