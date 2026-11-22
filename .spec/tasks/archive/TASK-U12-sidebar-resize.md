---
task_category: feature
status: Done
---

# TASK-U12-sidebar-resize

**상태**: Done
**우선순위**: —
**타입**: Feature

## 목표 (Goal)

파일 익스플로러(Sidebar) 영역의 너비를 드래그로 조절할 수 있도록 한다.

## 현재 문제

- `.sidebar-content`가 `width: 232px` 고정
- 리사이즈 핸들 미구현 — 사용자가 너비를 조절할 수 없음
- `ResizeHandle.svelte`는 `SplitPane` 전용으로 사이드바에 미적용

## 구현 방향

- Sidebar 오른쪽 경계에 드래그 핸들 추가
- `layoutStore`에 `sidebarWidth` 상태 추가 (기본 232px, min ~160 / max ~400)
- 포인터 드래그로 너비 조절
- `ResizeHandle.svelte` 재사용 또는 Sidebar 전용 핸들 구현

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/lib/components/Sidebar.svelte` | 사이드바 (width 232px 고정) |
| `src/lib/components/ResizeHandle.svelte` | SplitPane 리사이즈 핸들 (참고용) |
| `src/lib/stores/layoutStore.svelte.ts` | 레이아웃 상태 관리 |
| `src/routes/+page.svelte` | 메인 레이아웃 |
