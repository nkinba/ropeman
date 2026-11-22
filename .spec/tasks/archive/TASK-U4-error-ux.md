---
task_category: improvement
cover: "[[task-cover-ux.png]]"
status: Done
---

# TASK-U4: AI 에러 메시지 UX 개선

**상태**: Done
**우선순위**: P2
**요구사항 ID**: U4

## 목표 (Goal)
AI 분석 실패 시 에러 유형에 맞는 구체적 안내와 액션을 제공하여, 사용자가 스스로 문제를 해결할 수 있도록 유도한다.

## 배경
- 벤더사/모델별 TPM(Token Per Minute) 한도가 다름 (예: GPT-4.1은 30K TPM, Mini는 더 높음)
- 현재는 에러 토스트에 원시 에러 메시지만 표시되어 사용자가 대응하기 어려움
- Skeleton 크기 축소, 모델 변경, 크레딧 충전 등 에러별 해결책이 다름

## DoD (Definition of Done)

### 기능 기준
- [ ] U4-1: 에러 유형 분류 — rate_limit(TPM), insufficient_quota, auth_error, network_error 등
- [ ] U4-2: 에러 토스트에 유형별 맞춤 메시지 표시 (원시 API 에러가 아닌 사용자 친화적 안내)
- [ ] U4-3: 에러 토스트에 액션 버튼 — "Skeleton 크기 줄이기", "모델 변경", "API Key 확인" 등
- [ ] U4-4: 액션 버튼 클릭 시 AnalyzeModal 또는 SettingsModal로 이동

### 에러 유형별 안내 예시
| 에러 유형 | 메시지 | 액션 |
|-----------|--------|------|
| TPM 초과 (429 tokens) | "요청이 모델의 토큰 한도를 초과했습니다. Skeleton 크기를 줄이거나 다른 모델을 선택하세요." | Skeleton 설정 / 모델 변경 |
| Rate limit (429) | "요청 빈도 한도 초과. 잠시 후 다시 시도됩니다." | 자동 재시도 |
| 크레딧 부족 (402/429 quota) | "API 크레딧이 부족합니다. Provider 대시보드에서 충전하세요." | 없음 (외부 링크) |
| 인증 실패 (401/403) | "API Key가 유효하지 않습니다." | API Key 재입력 |
| 네트워크 에러 | "네트워크 연결을 확인하세요." | 재시도 |

## 참고 사항
| 항목 | 위치 |
|------|------|
| 에러 토스트 | `src/routes/+page.svelte` (analysisError 영역) |
| AI Adapter | `src/lib/services/aiAdapter.ts` |
| Proxy Worker | `edge-proxy/src/proxy.ts` |
| AIResult 타입 | `src/lib/types/ai.ts` |
