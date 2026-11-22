---
task_category: improvement
cover: "[[task-cover-improvement.png]]"
status: Done
---

# TASK-R1: 검색 고도화

**상태**: Done
**우선순위**: P1
**요구사항 ID**: R1

## 목표 (Goal)
Orama 인덱스 기반 전역 검색과 파일 Explorer 필터링으로 파일/심볼 탐색 경험을 고도화.

## DoD (Definition of Done)

### 기능 기준
- [x] R1-1: 전역 검색 바 (파일명 + 심볼명) — Orama 인덱스 + SearchBar.svelte (Cmd+K)
- [x] R1-2: 검색 결과 → 다이어그램/코드 네비게이션 — 결과 클릭 시 해당 노드 포커스 또는 코드 라인으로 이동
- [x] R1-3: 파일 Explorer 필터링 — Explorer 상단 검색 입력 + 실시간 필터 + 자동 디렉토리 확장

### 흐름 기준
- [x] 검색 바에 키워드 입력 시 매칭되는 파일/심볼 목록이 표시된다
- [x] 결과 클릭 시 해당 위치(다이어그램 노드 또는 코드 라인)로 이동한다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 임베딩 서비스 | `src/lib/services/embeddingService.ts` |
| File Explorer | `src/lib/components/FileExplorer.svelte` |
| 검색 타입 | `src/lib/types/search.ts` |
