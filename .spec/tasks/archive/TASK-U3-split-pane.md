---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-U3: 탭 분할 뷰 (Split Pane)

**상태**: Done
**우선순위**: P0
**요구사항 ID**: U3

## 목표 (Goal)
에디터 영역을 좌/우(또는 상/하) 분할하여 다이어그램과 코드를 동시에 볼 수 있게 한다.

## 설계

### 아키텍처 결정: `layoutStore` 분리
- 탭 관리(tabStore)와 레이아웃(split)은 별개 관심사
- 새 `layoutStore`에서 split 상태 관리

### 상태 모델 (`src/lib/stores/layoutStore.svelte.ts` 신규)
```
isSplit: boolean
splitDirection: 'vertical' | 'horizontal'
splitRatio: number (0.0~1.0, default 0.5)
focusedPane: 'primary' | 'secondary'
secondaryActiveTabId: string | null
```
- primary pane은 기존 `tabStore.activeTabId` 재사용
- secondary pane은 `layoutStore.secondaryActiveTabId`

### MVP 제약: 다이어그램 pane은 1개만
- ZUICanvas는 semanticStore 싱글턴에 의존 → 2개 동시 렌더링 시 상태 충돌
- 한 pane이 diagram이면 다른 pane은 code만 허용

### 키보드 단축키
| 단축키 | 동작 |
|--------|------|
| `Ctrl+\` | 분할 토글 |
| `Ctrl+1` / `Ctrl+2` | pane 포커스 전환 |

## DoD (Definition of Done)

### 기능 기준
- [ ] U3-1: 분할 토글 — Ctrl+\ 또는 UI 버튼으로 에디터 영역 좌/우 분할
- [ ] U3-2: 독립 탭 — 각 pane이 독립적인 탭 바와 활성 탭 보유
- [ ] U3-3: 리사이즈 — 드래그로 분할 비율 조절
- [ ] U3-4: pane 포커스 — Ctrl+1/2로 포커스 전환, 디테일 패널이 포커스된 pane에 연동
- [ ] U3-5: 다이어그램 1개 제약 — 동시에 2개 다이어그램 pane 방지
- [ ] U3-6: 분할 해제 시 secondary pane 탭을 primary로 병합
- [ ] U3-7: 모바일에서 분할 비활성

### 흐름 기준
- [ ] 분할 후 각 pane에서 독립적 탭 전환이 가능하다
- [ ] 리사이즈 핸들 드래그가 자연스럽게 동작한다
- [ ] 분할 해제 후 탭이 정상적으로 병합된다

## 수정 파일
| 파일 | 변경 |
|------|------|
| `src/lib/stores/layoutStore.svelte.ts` | **신규** — split 상태 관리 |
| `src/lib/types/tab.ts` | `paneId` 필드 추가 |
| `src/lib/stores/tabStore.svelte.ts` | `viewModeForTab()` 헬퍼 추가 |
| `src/lib/components/TabBar.svelte` | props 기반 리팩토링 |
| `src/lib/components/ResizeHandle.svelte` | **신규** — 리사이즈 핸들 |
| `src/lib/components/SplitPane.svelte` | **신규** — 분할 컨테이너 래퍼 |
| `src/routes/+page.svelte` | split/single 조건부 렌더링, 키보드 단축키 |
