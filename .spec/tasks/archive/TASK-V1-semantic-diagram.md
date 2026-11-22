---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-V1: AI 의미론적 다이어그램

**상태**: Done
**우선순위**: —
**요구사항 ID**: V1

## 목표 (Goal)
AI가 프로젝트 구조를 분석하여 역할 기반 의미론적 다이어그램을 생성하고, 재귀적 드릴다운으로 하위 역할을 동적 분석하는 핵심 비전 기능.

## DoD (Definition of Done)

### 기능 기준
- [x] V1-1: 최상위 의미론적 다이어그램 생성 (3~7개 역할 노드)
- [x] V1-2: 재귀적 AI 드릴다운 (노드 더블클릭 → 하위 역할 다이어그램)
- [x] V1-3: 브레드크럼 네비게이션 (상위 레벨 복귀)
- [x] V1-4: 다이어그램 ↔ File Explorer 양방향 연동
- [x] V1-5: 엣지 타입별 시각화 (depends_on, calls, extends, uses)
- [x] V1-6: 엣지 타입 레전드 토글
- [x] V1-7: 시맨틱 노드 상세 패널
- [x] V1-8: 노드 하이라이트 (glow + dimming)
- [x] V1-9: 다이어그램 UI 다국어 대응

### 흐름 기준
- [x] 드릴다운 → 브레드크럼 복귀 시 이전 레벨의 다이어그램이 정상 렌더링된다
- [x] 분석 로딩 중 다른 노드 클릭 시 이전 요청이 완료된 후 결과가 표시된다
- [x] Code 모드 ↔ Semantic 모드 전환 시 각 모드의 상태가 독립적으로 유지된다
- [x] 빈 결과(노드 0개) 반환 시 사용자에게 피드백이 표시된다
- [x] AI 미연결 시 시맨틱 뷰 전환 버튼이 비활성화된다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 시맨틱 분석 서비스 | `src/lib/services/semanticAnalysisService.ts` |
| 시맨틱 그래프 빌더 | `src/lib/services/semanticGraphBuilder.ts` |
| 시맨틱 노드 컴포넌트 | `src/lib/components/nodes/SemanticNode.svelte` |
| 시맨틱 스토어 | `src/lib/stores/semanticStore.svelte.ts` |
| 시맨틱 상세 패널 | `src/lib/components/SemanticDetailPanel.svelte` |
| 브레드크럼 | `src/lib/components/Breadcrumb.svelte` |
| 캔버스 | `src/lib/components/ZUICanvas.svelte` |
| 다국어 | `src/lib/stores/i18nStore.ts` |
