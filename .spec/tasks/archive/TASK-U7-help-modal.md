---
task_category: ux
status: Done
---

# TASK-U7: Help/Docs 모달

**상태**: Done
**우선순위**: P1
**요구사항 ID**: U7

## 목표 (Goal)
앱 내 온보딩/도움말 모달을 제공하여 사용자가 AI 모드, 사용법, 단축키를 빠르게 파악할 수 있도록 한다.

## DoD (Definition of Done)

- [x] U7-1: Help 모달 컴포넌트 생성 (기존 모달 패턴 활용)
- [x] U7-2: `?` 키로 Help 모달 열기 (현재 Settings → Help로 변경)
- [x] U7-3: 내용: AI 모드 4가지 설명, 기본 사용법, 단축키, FAQ
- [x] U7-4: 한/영 i18n 지원

## 참고 사항
| 항목 | 위치 |
|------|------|
| 모달 패턴 | src/lib/styles/global.css (.modal-*) |
| 단축키 핸들러 | src/routes/+page.svelte |
| i18n | src/lib/stores/i18nStore.svelte.ts |
