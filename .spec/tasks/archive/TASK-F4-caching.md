---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-F4: 캐싱

**상태**: Done
**우선순위**: —
**요구사항 ID**: F4

## 목표 (Goal)
IndexedDB 기반 시맨틱 캐시를 통해 동일/유사 프로젝트 재분석 시 API 호출을 절감하는 캐싱 시스템 구현.

## DoD (Definition of Done)

### 기능 기준
- [x] F4-1: IndexedDB 시맨틱 캐시
- [x] F4-2: 벡터 유사도 캐시 조회 (threshold 0.9)
- [x] F4-3: LRU 캐시 삭제 (MAX=500)
- [x] F4-4: 캐시 초기화 기능

### 흐름 기준
- [x] 동일/유사 프로젝트 재분석 시 캐시에서 결과를 가져와 API 호출이 절감된다
- [x] 캐시 크기가 500건 초과 시 LRU 방식으로 자동 삭제된다
- [x] 설정에서 캐시 초기화 버튼으로 전체 캐시를 삭제할 수 있다
- [x] 캐시 히트 시 AI API를 호출하지 않고 캐시 데이터로 다이어그램이 렌더링된다
- [x] 캐시 초기화 후 동일 프로젝트 재분석 시 AI API가 호출된다
- [x] IndexedDB 접근 실패 시 캐시 없이 정상 동작한다 (graceful degradation)

## 참고 사항
| 항목 | 위치 |
|------|------|
| 캐시 서비스 | `src/lib/services/cacheService.ts` |
| 임베딩 서비스 | `src/lib/services/embeddingService.ts` |
| 설정 모달 (초기화 버튼) | `src/lib/components/SettingsModal.svelte` |
