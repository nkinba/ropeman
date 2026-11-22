---
task_category: infra
status: Done
---

# TASK-M1-mobile-foundation

**상태**: Done
**우선순위**: P0
**타입**: Infrastructure

## 목표 (Goal)

모바일/태블릿 폼팩터 지원의 기반을 정비한다 — viewport 메타, breakpoint 토큰, safe-area 적용, matchMedia 헬퍼.

## 현재 문제

- 단일 breakpoint `(max-width: 768px)`만 사용 — 폰(360~430px)과 태블릿(768~1024px) 분기가 어려움
- iOS `safe-area-inset-*` 미고려 — notch/홈 인디케이터 영역에 컨텐츠가 가려질 수 있음
- viewport meta에 `viewport-fit=cover`가 없어 safe-area 변수가 활성화되지 않음
- `AnalysisStatus.svelte` bottom pill은 `bottom: 24px` 고정 — iPhone 홈 인디케이터에 겹칠 수 있음
- `+page.svelte`에 inline `isMobile = matchMedia(...)` — 다른 컴포넌트에서 재사용 불가

## 구현 방향

- **viewport meta**: `src/app.html`에 `viewport-fit=cover` 추가
- **breakpoint 토큰** (CSS 변수)
  - `--bp-mobile: 430px` (iPhone 14 Pro Max 폭)
  - `--bp-tablet: 768px` (기존 경계 유지)
  - `--bp-desktop: 1024px`
- **`useBreakpoint` 헬퍼** (`src/lib/utils/responsive.svelte.ts`)
  - matchMedia 기반 reactive `{ isMobile, isTablet, isDesktop }` 노출
  - SSR 안전 (window guard)
  - `+page.svelte`의 inline 로직을 이전
- **safe-area 적용**
  - `AnalysisStatus` pill: `padding-bottom: max(24px, env(safe-area-inset-bottom))`
  - 그 외 fixed bottom/top 요소(Header, 모바일 sidebar overlay) 점검
- **단위 테스트**: `useBreakpoint`에서 matchMedia mock + change 이벤트 처리

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/app.html` | viewport meta |
| `src/lib/styles/` (글로벌 CSS) | breakpoint 토큰 정의 위치 |
| `src/routes/+page.svelte` | 현재 inline `isMobile` |
| `src/lib/components/AnalysisStatus.svelte` | bottom pill (safe-area 필요) |
| `src/lib/components/Sidebar.svelte` | 모바일 overlay (safe-area 점검) |
| `src/lib/components/Header.svelte` | top fixed (notch 점검) |

## 테스트 계획

- **단위**: `useBreakpoint` matchMedia mock + change 이벤트 + SSR 가드
- **Playwright 모바일 프로젝트 추가** (`playwright.config.ts`)
  - `mobile-chromium`: `devices['Pixel 5']` (393×851, DPR 2.75)
  - `tablet-chromium`: `devices['iPad Pro 11']` (834×1194)
  - 기존 `chromium` 프로젝트 유지 — 데스크톱 회귀 보호
  - CI에서 3개 프로젝트 병렬 실행 (소요 +30~50초 예상)
- **Playwright smoke** (`tests/mobile-foundation.spec.ts`)
  - 모바일 viewport에서 AnalysisStatus pill이 safe-area 아래로 잘리지 않음 (`getBoundingClientRect`로 화면 내 여부 검증)
  - viewport meta `viewport-fit=cover` 존재 확인
- **iOS Simulator (수동)**: iPhone 14 Pro (notch) + iPhone SE (notch 없음) Safari에서 홈 인디케이터/노치 영역 침범 없음

## DoD

- [x] viewport meta에 `viewport-fit=cover`
- [x] breakpoint 토큰 정의 + 1곳 이상에서 사용 (global.css + +page.svelte useBreakpoint)
- [x] `useBreakpoint` 헬퍼가 mobile/tablet/desktop을 reactive하게 노출
- [x] `+page.svelte`가 헬퍼로 전환 (inline matchMedia 제거)
- [x] AnalysisStatus pill에 safe-area 적용 (Header/Sidebar mobile도 함께 처리)
- [x] `useBreakpoint` 단위 테스트 — `computeBreakpoint` 순수 함수 9 cases
- [x] `playwright.config.ts`에 `mobile-chromium`(Pixel 5), `tablet-chromium`(Galaxy Tab S9) 프로젝트 추가
- [x] 모바일 foundation Playwright smoke (tests/mobile-foundation.spec.ts)
- [ ] iOS Simulator (iPhone 14 Pro + iPhone SE) Safari에서 notch/홈 인디케이터 침범 없음 — **deferred** (이 머신에 Xcode 미설치, Command Line Tools만 사용 가능. 다음 세션에 Xcode 설치 시 또는 실기기 확보 시 수행)
