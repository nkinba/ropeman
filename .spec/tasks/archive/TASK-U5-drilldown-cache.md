---
task_category: improvement
cover: "[[task-cover-ux.png]]"
status: Done
---

# TASK-U5: 캐시된 노드 드릴다운 UX 개선

**상태**: Done
**우선순위**: P2
**요구사항 ID**: U5

## 목표 (Goal)
이미 분석 완료된(캐시된) 노드를 더블클릭할 때 불필요한 확인 팝업 없이 즉시 드릴다운하고, 재분석은 별도 액션으로 분리한다.

## 배경
- 현재: 캐시 여부와 관계없이 더블클릭 시 항상 "추가 분석 여부" 팝업 표시
- 캐시 히트 시에도 팝업 → 확인 → 즉시 표시되는 흐름이 불필요하게 한 단계 많음
- 재분석 니즈(결과가 마음에 안 드는 경우)는 별도 UI로 제공해야 함

## DoD (Definition of Done)

### 기능 기준
- [ ] U5-1: 캐시된 노드 더블클릭 → 팝업 없이 즉시 드릴다운
- [ ] U5-2: 캐시되지 않은 노드 더블클릭 → 기존 확인 팝업 유지
- [ ] U5-3: 재분석 액션 제공 (우클릭 컨텍스트 메뉴 또는 노드 내 리프레시 버튼)
- [ ] U5-4: 재분석 시 해당 노드의 캐시를 무효화하고 새로 AI 호출

## 참고 사항
| 항목 | 위치 |
|------|------|
| 드릴다운 로직 | `src/lib/stores/semanticStore.svelte.ts` (`drillDown`) |
| 노드 컴포넌트 | `src/lib/components/nodes/SemanticNode.svelte` |
| 캔버스 이벤트 | `src/lib/components/ZUICanvas.svelte` |
| 캐시 구조 | `semanticStore.cache` (Map<string, SemanticLevel>) |
