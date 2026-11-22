---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-F3: UI/UX 공통

**상태**: Done
**우선순위**: —
**요구사항 ID**: F3

## 목표 (Goal)
다크/라이트 테마, 다국어, 설정 관리 등 전체 UI/UX에 걸친 공통 기능 구현.

## DoD (Definition of Done)

### 기능 기준
- [x] F3-1: 다크/라이트 테마 전환
- [x] F3-2: 한국어/영어 다국어 지원
- [x] F3-3: 설정 모달 (API, 캐시, 언어, 코드 테마)
- [x] F3-4: 에러 배너
- [x] F3-5: 랜딩 페이지 히어로 일러스트

### 흐름 기준
- [x] 테마 토글 시 전체 UI가 다크/라이트로 전환된다
- [x] 언어 변경 시 모든 UI 텍스트가 해당 언어로 전환된다
- [x] 설정 변경사항이 localStorage에 저장되어 세션 간 유지된다
- [x] 다크/라이트 테마 전환 시 코드 하이라이팅 테마와 충돌하지 않는다
- [x] 설정 모달에서 변경 후 모달을 닫아도 변경사항이 유지된다
- [x] localStorage 데이터 손상 시 기본값으로 복구된다 (JSON.parse 실패 방어)

## 참고 사항
| 항목 | 위치 |
|------|------|
| 테마 스토어 | `src/lib/stores/themeStore.ts` |
| 다국어 스토어 | `src/lib/stores/i18nStore.ts` |
| 설정 모달 | `src/lib/components/SettingsModal.svelte` |
| 에러 배너 | `src/lib/components/ErrorBanner.svelte` |
| 히어로 일러스트 | `src/lib/components/HeroIllustration.svelte` |
| 헤더 | `src/lib/components/Header.svelte` |
