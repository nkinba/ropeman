---
task_category: ux
status: To-Do
---

# TASK-U6: 탭/패인 UX 개선

**상태**: To-Do
**우선순위**: P0
**요구사항 ID**: U6

## 목표 (Goal)
다이어그램 탭과 코드 탭의 패인 배치 정책을 개선하여, 다이어그램과 소스코드를 동시에 볼 수 있는 UX를 제공한다.

## 배경
- 드릴다운 시 다이어그램 탭이 중복 생성됨 (기존 탭에서 drill-down/up 되어야 함)
- 다이어그램 패인에 포커스된 상태에서 파일 클릭 시 같은 패인에 코드 탭이 열림
- 사용자가 다이어그램 + 코드를 분할 뷰로 동시에 보려는 의도가 침해됨

## DoD (Definition of Done)

### 기능 기준
- [ ] U6-1: 드릴다운 시 기존 다이어그램 탭 재사용 (새 탭 생성 안 함)
- [ ] U6-2: 다이어그램 패인에서 파일 클릭 시 코드 탭이 반대 패인에 열림 (분할 뷰 자동 활성화 또는 기존 코드 패인 활용)
- [ ] U6-3: 분할 뷰 미사용 시에도 다이어그램 → 코드 전환이 자연스러움

### 품질 기준
- [ ] `npm run test:unit` 통과
- [ ] `npm run build` 성공

## 참고 사항
| 항목 | 위치 |
|------|------|
| 탭 스토어 | src/lib/stores/tabStore.svelte.ts |
| 레이아웃 스토어 | src/lib/stores/layoutStore.svelte.ts |
| ZUICanvas (드릴다운) | src/lib/components/ZUICanvas.svelte |
| +page.svelte (탭 전환) | src/routes/+page.svelte |
