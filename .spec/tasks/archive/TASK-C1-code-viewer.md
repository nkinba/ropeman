---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-C1: 코드 뷰어 및 구문 하이라이팅

**상태**: Done
**우선순위**: —
**요구사항 ID**: C1

## 목표 (Goal)
Prism.js 기반 8개 언어 구문 하이라이팅과 12개 테마 동적 교체를 지원하는 코드 뷰어 구현.

## DoD (Definition of Done)

### 기능 기준
- [x] C1-1: Prism.js 8개 언어 구문 하이라이팅 (python, js, ts, go, rust, java, c, cpp)
- [x] C1-2: 12개 테마 선택 (다크 8 + 라이트 4)
- [x] C1-3: 테마 동적 CSS 주입 (런타임 교체)
- [x] C1-4: 심볼 사이드바 (함수/클래스/변수 목록)
- [x] C1-5: 심볼 클릭 → 해당 라인 스크롤
- [x] C1-6: 비지원 언어 plain text fallback
- [x] C1-7: 테마 설정 localStorage 유지

### 흐름 기준
- [x] 8개 언어 파일에서 구문 하이라이팅이 적용된다
- [x] 설정에서 테마 변경 시 즉시 색상이 반영된다 (다크/라이트 양쪽)
- [x] 비지원 언어 파일은 에러 없이 plain text로 표시된다
- [x] 페이지 새로고침 후에도 선택한 테마가 유지된다
- [x] CodeViewer와 CodePanel 모두 동일한 테마가 적용된다
- [x] 파일 A(Python) → 파일 B(Go) 전환 시 각 언어에 맞는 하이라이팅이 적용된다
- [x] 테마 변경 후 다른 파일 선택 시 새 테마가 유지된다
- [x] 디테일 패널 닫기 후에도 코드 뷰어 내용과 하이라이팅이 유지된다
- [x] Dev 모드에서 `/__dev/read` API를 통해 파일이 정상 로드되고 하이라이팅된다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 코드 뷰어 | `src/lib/components/CodeViewer.svelte` |
| 코드 패널 | `src/lib/components/CodePanel.svelte` |
| 테마 서비스 | `src/lib/services/syntaxThemeService.ts` |
| 설정 스토어 | `src/lib/stores/settingsStore.svelte.ts` |
| 설정 모달 | `src/lib/components/SettingsModal.svelte` |
| 레이아웃 (CSS 주입) | `src/routes/+layout.svelte` |
