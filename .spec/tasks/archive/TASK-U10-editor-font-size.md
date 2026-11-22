---
task_category: ux
status: Done
---

# TASK-U10: 코드 에디터 폰트 크기 설정

**상태**: Done
**우선순위**: P0
**요구사항 ID**: U10

## 목표 (Goal)
Settings에서 소스코드 에디터(CodeViewer)의 폰트 크기를 조절할 수 있도록 한다.

## DoD (Definition of Done)

- [x] U10-1: settingsStore에 codeFontSize 설정 추가 (기본값 13px, 범위 10-24px)
- [x] U10-2: SettingsModal에 폰트 크기 슬라이더/입력 UI 추가
- [x] U10-3: CodeViewer에서 codeFontSize 설정 반영
- [x] U10-4: 한/영 i18n 지원

## 참고 사항
| 항목 | 위치 |
|------|------|
| settingsStore | src/lib/stores/settingsStore.svelte.ts |
| SettingsModal | src/lib/components/SettingsModal.svelte |
| CodeViewer | src/lib/components/CodeViewer.svelte |
