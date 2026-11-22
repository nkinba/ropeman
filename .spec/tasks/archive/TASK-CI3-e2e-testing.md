---
task_category: quality
cover: "[[task-cover-quality.png]]"
status: Done
---

# TASK-CI3: E2E 테스트

**상태**: Done
**우선순위**: P0
**요구사항 ID**: CI3

## 목표 (Goal)
Playwright 기반 E2E 테스트로 핵심 사용자 플로우(폴더 드롭 → 분석 → 다이어그램)를 자동 검증.

## DoD (Definition of Done)

### 기능 기준
- [x] CI3-1: Playwright 설정 (`playwright.config.ts` + Chromium 전용)
- [x] CI3-2: 랜딩 페이지 로딩 테스트 (7 tests 통과)
- [x] CI3-3: 폴더 드롭 → 파싱 → 다이어그램 플로우 (playwright webServer를 vite dev로 전환하여 해결, 5 tests)
- [x] CI3-4: 설정 변경 → 저장 → 유지 플로우 (7 tests 통과)
- [x] CI3-5: 코드 뷰어 → 파일 선택 → 하이라이팅 플로우 (CI3-3 내 테스트에 포함)
- [x] CI3-6: `npm run test:e2e` 스크립트 (package.json에 명령 추가)

### 흐름 기준
- [x] `npm run test:e2e` 실행 시 Playwright가 Chromium에서 E2E 테스트를 수행한다 (22 passed)
- [x] 핵심 사용자 플로우(폴더 드롭 → 분석 → 다이어그램)가 E2E로 검증된다
- [x] Dev 테스트 모드(`?testDir=`)를 활용하여 파일 시스템 접근 없이 테스트한다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 현재 상태 | Playwright devDependency만 설치됨 |
| 설정 파일 (예정) | `playwright.config.ts` |
| Dev 테스트 모드 | `?testDir=` URL 파라미터 |
