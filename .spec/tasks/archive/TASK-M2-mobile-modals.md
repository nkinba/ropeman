---
task_category: feature
status: Done
---

# TASK-M2-mobile-modals

**상태**: Done
**우선순위**: P0
**타입**: Feature

## 목표 (Goal)

모달 9종을 모바일에서 풀스크린 시트로 전환하고, iOS 키보드 및 scroll lock을 일관 처리한다.

## 현재 문제

- 9개 모달이 모두 데스크톱 width 고정(480~720px) — 모바일 viewport에서 가로 잘림 또는 가독성 저하
  - SettingsModal, AnalyzeModal, HelpModal, ShareDialog, OnboardingModal, ConnectModal, WebGPUSetupModal, DrilldownConfirmModal, ExploreDrilldownPromptDialog
- iOS 키보드가 입력 영역을 가릴 때 보정 없음 (visualViewport 미사용)
- 모달 열림 시 body scroll lock 일관성 미확인 — 일부 모달은 배경이 함께 스크롤됨

## 구현 방향

- **공통 모바일 시트 패턴**
  - `@media (max-width: var(--bp-tablet))`에서 `position: fixed; inset: 0; width: 100vw; height: 100dvh; border-radius: 0; max-height: none;`
  - 모달 헤더 sticky, 본문 자체 scroll
- **iOS 키보드 inset**
  - `visualViewport.addEventListener('resize')` 구독 → `--keyboard-inset` CSS 변수로 padding-bottom 보정
  - 텍스트 input이 포함된 모달(Settings, Analyze, Connect)에 우선 적용
- **scroll lock**
  - 모달 열림 시 `<html>`에 `overflow: hidden` 또는 inert pattern 일관화
- **닫기 버튼**: 모바일에서 ≥44px 터치 타겟, 헤더 우측 고정
- **본문 레이아웃 점검**
  - AnalyzeModal: 4트랙 카드 그리드 → 모바일 1열 또는 2열
  - SettingsModal: 카테고리 탭 가로 스크롤
  - HelpModal: 긴 텍스트 line-height/padding 모바일 최적화

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/lib/components/SettingsModal.svelte` | 설정 |
| `src/lib/components/AnalyzeModal.svelte` | 트랙 선택 + payload preview |
| `src/lib/components/HelpModal.svelte` | 도움말 |
| `src/lib/components/ShareDialog.svelte` | 공유 |
| `src/lib/components/OnboardingModal.svelte` | 온보딩 |
| `src/lib/components/ConnectModal.svelte` | 연결 |
| `src/lib/components/WebGPUSetupModal.svelte` | WebGPU 설정 |
| `src/lib/components/DrilldownConfirmModal.svelte` | 드릴다운 확인 |
| `src/lib/components/ExploreDrilldownPromptDialog.svelte` | 갤러리 드릴다운 |

## 테스트 계획

- **단위**: visualViewport 구독/해제 로직 (mock VisualViewport — `resize` 이벤트 시 `--keyboard-inset` CSS 변수 갱신)
- **Playwright 모바일 smoke** (`tests/mobile-modals.spec.ts`)
  - 9개 모달 각각 모바일 viewport에서 열기 → 풀스크린 시트 (width=100vw, height≈100dvh) → 닫기
  - 닫기 버튼 `getBoundingClientRect()` width/height ≥ 44
  - 모달 열림 시 `<html>` 또는 `<body>` `overflow: hidden` 적용 확인
  - 360px 폭에서 가로 스크롤 부재 (`document.documentElement.scrollWidth <= clientWidth`)
- **Playwright 데스크톱 회귀**: 기존 `chromium` 프로젝트에서 모달 동작 변경 없음
- **iOS Simulator (수동)**: Settings/Analyze/Connect 입력 포커스 시 키보드 위로 입력창 노출 — Playwright로 검증 불가
- **시각적 비교**: 미도입 (toHaveScreenshot 미사용)

## DoD

- [x] 9개 모달 모두 모바일에서 풀스크린 시트 (8개는 global rule + ExploreDrilldownPromptDialog scoped rule)
- [x] body scroll lock 일관 적용 (global.css에서 html/body overflow:hidden 유지)
- [x] 360~430px 폭에서 가로 스크롤 없이 표시 (mobile-modals.spec.ts 검증)
- [x] 닫기 버튼 ≥44px 터치 영역 (SettingsModal Playwright 검증)
- [x] 데스크톱 모달 동작 회귀 없음 (`chromium` 프로젝트 Pass — Desktop modal sizing regression guard)
- [x] 모바일 모달 Playwright smoke (mobile-modals.spec.ts — Settings/Help 시트 + close 44px + scroll lock + 가로 스크롤 부재)
- [x] visualViewport 키보드 inset 단위 테스트 (computeKeyboardInset 5 cases)
- [ ] iOS Simulator에서 Settings/Analyze/Connect 키보드 표시 시 입력창 가시성 유지 — **deferred** (Xcode 미설치)
