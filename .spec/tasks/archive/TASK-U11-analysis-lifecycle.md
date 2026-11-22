---
task_category: feature
status: Done
---

# TASK-U11-analysis-lifecycle

**상태**: Done
**우선순위**: —
**타입**: Feature

## 목표 (Goal)

Top-level 분석의 생명주기(시작/진행/취소/성공/실패)를 전역 수준에서 관리하여, 어떤 페이지에 있든 사용자가 분석 상태를 인지하고 제어할 수 있도록 한다.

## 현재 문제

1. **분석 중 라우트 이동 시 상태 소실** — `/explore`, `/docs` 등으로 이동하면 분석 진행 여부·성공/실패를 알 수 없음
2. **취소 불가** — Top-level 분석은 시작 후 중단할 수 없음 (Bridge 5분 timeout까지 대기)
3. **상태 UI가 페이지 컴포넌트 로컬** — `+page.svelte`의 `semanticStore.isAnalyzing`에 묶여 있어 다른 라우트에서 접근 불가

## 미결정 사항

아래 항목은 설계가 확정되지 않았으며, 구현 전 사용자와 논의가 필요하다.

### 전역 상태 관리 방식
- 별도 `analysisStore` 신설 vs `semanticStore` 확장
- AbortController 소유 주체 (스토어 vs 서비스)
- 라우트 이동 시 분석 유지 정책 (항상 유지 / 경고 후 유지 / 자동 취소)

### 알림 UI 위치·형태
- Header 내 인라인 (ANALYZE 버튼 전환) vs 별도 상태 영역
- 토스트 알림 vs 헤더 배지 vs 플로팅 패널
- `/explore`, `/docs` 등 비메인 라우트에서의 표시 방식

### 취소 메커니즘
- 어떤 AI 트랙이 취소를 지원하는지 (Bridge WebSocket close, fetch AbortController, WebGPU 중단)
- 취소 후 부분 결과 보존 여부
- 취소 시 사용자에게 어떤 피드백을 줄 것인지

### 분석 완료 후 동작
- 다른 페이지에 있을 때 성공 시: 자동 이동 제안 vs 토스트만
- 실패 시: 재시도 옵션 제공 방식
- Browser Notification API 활용 여부 (탭 비활성 시)

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/routes/+page.svelte` | 현재 분석 상태 UI (progress pill, error toast) |
| `src/lib/stores/semanticStore.svelte.ts` | `isAnalyzing`, `analysisError` 상태 |
| `src/lib/services/semanticAnalysisService.ts` | `analyzeTopLevel()` 호출 |
| `src/lib/services/bridgeService.ts` | Bridge WebSocket + 5분 timeout |
| `src/lib/services/aiService.ts` | fetch 기반 AI 호출 |
| `src/lib/components/Header.svelte` | 전역 헤더 (ANALYZE 버튼, 파싱 진행률) |
