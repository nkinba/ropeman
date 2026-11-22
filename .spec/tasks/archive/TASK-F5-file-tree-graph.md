---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-F5: 파일 트리 그래프 (Fallback)

**상태**: Done
**우선순위**: —
**요구사항 ID**: F5

## 목표 (Goal)
AI 미연결 시 대체 뷰로 파일 트리 기반 그래프를 렌더링하는 Fallback 기능. v1.0에서 디버그/Fallback 전용으로 전환 예정.

## DoD (Definition of Done)

### 기능 기준
- [x] F5-1: 파일 트리 그래프 렌더링
- [x] F5-2: AI 아키텍처 그룹 오버레이
- [x] F5-3: 줌 기반 드릴다운
- [x] F5-4: 블랙리스트 필터링
- [x] F5-5: 유틸리티 노드 은닉

### 흐름 기준
- [x] AI 미연결 시 파일 트리 기반 그래프가 렌더링된다
- [x] 블랙리스트 파일(config, lock 등)이 자동 필터링된다
- [x] AI 연결 후 시맨틱 모드에서 파일 트리 모드(Code)로 전환 시 그래프가 정상 렌더링된다
- [x] 파일 트리 모드에서 노드 클릭 시 해당 파일/디렉토리 정보가 표시된다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 그래프 빌더 | `src/lib/services/graphBuilder.ts` |
| 캔버스 | `src/lib/components/ZUICanvas.svelte` |
| 아키텍처 그룹 노드 | `src/lib/components/nodes/ArchitectureGroupNode.svelte` |
| 그래프 스토어 | `src/lib/stores/graphStore.svelte.ts` |
