---
task_category: quality
cover: "[[task-cover-qa.png]]"
status: Done
---

# TASK-QA1: 유저 스토리 기반 전체 테스트 및 버그 수정

**상태**: Done
**우선순위**: P0
**요구사항 ID**: QA1

## 목표 (Goal)
제품의 모든 기능을 파악하여 기능 명세서를 작성한다. 
이를 기반으로, 실제 사용자 관점에서 유저 스토리를 작성하고, 각 스토리에 대해 E2E 수준의 브라우저 테스트를 수행하여 잠재적 버그를 발견하고 수정한다.

## 배경
- 기능 개발이 대부분 완료된 시점에서, 개별 기능 단위가 아닌 사용자 흐름 관점의 통합 테스트가 필요
- 기존 단위 테스트 393개는 서비스/스토어 레벨 — UI 흐름 및 모달 간 상호작용은 미검증
- 알려진 미해결 버그: WebGPU "Start with WebGPU" 시 `Maximum call stack size exceeded`

## DoD (Definition of Done)

### 최신 기능 명세서 작성
- [x] QA1-1: 비즈니스적 기능, UI/UX 제공 기능, 백그라운드 동작 기능 등 모든 기능을 수집하여 명세서를 작성. 내부적으로 카테고리를 분류
### 유저 스토리 작성
- [x] QA1-2: 핵심 유저 스토리 12개 작성 (.spec/references/user-stories.md)
  - 신규 사용자: 첫 접속 → 폴더 선택 → Demo 분석 → 다이어그램 확인
  - API Key 사용자: BYOK 설정 → 분석 → 드릴다운 → 코드 확인
  - WebGPU 사용자: 모델 선택 → 다운로드 → 로딩 → 분석
  - 재방문 사용자: 캐시 확인 → 즉시 드릴다운 → 재분석
  - 설정 변경: Skeleton 크기, 언어, 테마, 모델 변경
  - 에러 복구: API 키 오류 → 안내 → 재설정 → 재시도
  - 내보내기: PNG/SVG 다이어그램 내보내기

### 브라우저 테스트
- [x] QA1-3: 각 유저 스토리에 대해 브라우저 테스트 수행 (Chrome in Claude 활용)
- [x] QA1-4: 발견된 버그를 .spec/bug-report/에 기록 — 신규 버그 0건

### 버그 수정
- [x] QA1-5: 알려진 버그 수정 — WebGPU generate 시 stack overflow → 입력 크기 검증 + queueMicrotask
- [x] QA1-6: 테스트 중 발견된 Critical/Major 버그 수정 — 신규 Critical 없음
- [x] QA1-7: 수정된 버그에 대한 regression 테스트 — 기존 393 tests 유지

### 품질 기준
- [x] 모든 유저 스토리가 에러 없이 완료 가능
- [x] `npm run test:unit` 전체 통과 (393 tests)
- [x] `npm run build` 성공 + a11y 경고 0

## 추가 — 모바일 시나리오 (스프린트 2026-06-02-01 / M4 연계)

읽기 전용 흐름 5개를 모바일에서 검증한다. Playwright `mobile-chromium` (Pixel 5) + `tablet-chromium` (iPad Pro 11)은 자동, iOS Simulator는 수동.

- [ ] M-S1 모바일 신규 사용자: `/` 진입 → 폴더 CTA가 노출되지 않고 `mobile-folder-hint` + GitHub URL 입력만 노출됨
- [ ] M-S2 모바일 explore 인덱스: `/explore` → 카드 그리드가 가로 스크롤 없이 1열로 표시 → 카드 탭 → `/explore/[slug]` 이동
- [ ] M-S3 모바일 explore 드릴다운: `/explore/[slug]` → 노드 탭 → DetailPanel이 bottom sheet(50dvh)로 슬라이드 인 → 닫기
- [ ] M-S4 모바일 share 뷰어: `/share/[slug]` → 다이어그램 가로 스크롤 없이 표시 → MiniMap 비표시 + Controls 버튼 ≥ 44px
- [ ] M-S5 모바일 docs drawer: `/docs/{ko|en}/getting-started` → 햄버거 탭 → 사이드바 슬라이드 인 → 항목 탭 → drawer 닫힘
- [ ] iOS Simulator (iPhone 14 Pro + iPad Pro 11) 위 5개 시나리오 통과 — **deferred** (스프린트 2026-06-02-01 머신에 Xcode 미설치. 다음 세션 Xcode 설치 후 또는 실기기 확보 시 수행)

## 참고 사항
| 항목 | 위치 |
|------|------|
| 기존 단위 테스트 | src/**/*.test.ts (393 tests) |
| 버그 리포트 | .spec/bug-report/ |
| 에러 UX | src/lib/types/ai.ts (classifyAIError) |
| WebGPU 버그 | webllmService.ts handleMessage stack overflow |
