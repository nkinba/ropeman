---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-F2: AI 인증 및 채팅

**상태**: Done
**우선순위**: —
**요구사항 ID**: F2

## 목표 (Goal)
BYOK(Gemini/Anthropic) 및 Local Bridge WebSocket을 통한 AI 인증과 코드 컨텍스트 기반 채팅 기능 구현.

## DoD (Definition of Done)

### 기능 기준
- [x] F2-1: BYOK — Gemini API
- [x] F2-2: BYOK — Anthropic API
- [x] F2-3: Local Bridge WebSocket 연결
- [x] F2-4: 온보딩 모달 (트랙 선택)
- [x] F2-5: AI 채팅 팝업
- [x] F2-6: 스켈레톤 기반 코드 컨텍스트 전송

### 흐름 기준
- [x] BYOK 모드에서 API 키 입력 후 AI 분석이 동작한다
- [x] Bridge 모드에서 WebSocket 연결 후 AI 분석이 동작한다
- [x] 채팅 팝업에서 코드 관련 질문에 AI가 답변한다
- [x] 코드 컨텍스트(스켈레톤)가 API 페이로드에 포함된다
- [x] 잘못된 API 키 입력 시 명확한 에러 메시지가 표시된다
- [x] API 키 저장 → 페이지 새로고침 후에도 키가 유지된다 (localStorage)
- [x] BYOK ↔ Bridge 모드 전환 시 이전 모드의 연결이 정리된다
- [x] Bridge 연결 실패 시 사용자에게 피드백이 표시되고 BYOK fallback이 가능하다

## 참고 사항
| 항목 | 위치 |
|------|------|
| AI 서비스 | `src/lib/services/aiService.ts` |
| Bridge 서비스 | `src/lib/services/bridgeService.ts` |
| 스켈레톤 추출 | `src/lib/services/skeletonExtractor.ts` |
| 컨텍스트 빌더 | `src/lib/utils/contextBuilder.ts` |
| 인증 스토어 | `src/lib/stores/authStore.svelte.ts` |
| 연결 모달 | `src/lib/components/ConnectModal.svelte` |
| 온보딩 모달 | `src/lib/components/OnboardingModal.svelte` |
| 채팅 팝업 | `src/lib/components/ChatPopup.svelte` |
| 채팅 메시지 | `src/lib/components/ChatMessage.svelte` |
| 채팅 스토어 | `src/lib/stores/chatStore.ts` |
