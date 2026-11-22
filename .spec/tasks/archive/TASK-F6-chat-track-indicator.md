---
task_category: feature
status: To-Do
---

# TASK-F6-chat-track-indicator

**상태**: To-Do
**우선순위**: P1
**타입**: Feature

## 목표 (Goal)

ChatPopup이 현재 사용 중인 AI 연결(Demo / BYOK / Bridge / WebGPU)을 헤더에 시각적으로 노출하여, 사용자가 어떤 트랙으로 답변을 받고 있는지 즉시 파악하도록 한다.

## 배경 / 현재 문제

- `ChatPopup.svelte`는 `aiService.sendMessage()`를 호출하고, 내부적으로 `authStore.activeTrack`을 읽어 적절한 트랙으로 라우팅한다 — **기능은 이미 현재 연결을 반영**한다.
- 그러나 채팅 헤더에는 트랙 표시기가 없어, 사용자는 자신이 Demo로 채팅 중인지 BYOK Gemini로 채팅 중인지 즉시 알 수 없다.
- BYOK의 경우 provider/model까지 다양하므로 (Google Gemini / Anthropic / OpenAI), 트랙뿐 아니라 사용 중인 모델까지 보이는 게 바람직.
- `AnalyzeModal`은 이미 `track-info` 표시기를 헤더에 노출하므로 — 같은 패턴을 ChatPopup에도 적용.

## 구현 방향

- ChatPopup 헤더에 트랙 dot + 라벨 추가
  - 색상: `var(--track-{edge|byok|bridge|webgpu})`
  - 라벨: `Demo` / `Gemini (gemini-2.5-flash-lite)` / `Claude Sonnet 4.5` / `Local Bridge (Claude Code)` / `WebGPU (Phi-3-mini)` 등
- 미연결 상태("AI not connected") 경고는 기존 유지
- 트랙 변경 시 자동 갱신 (reactive `authStore.activeTrack` + `settingsStore.aiProvider/aiModel`)
- 클릭 시 AnalyzeModal 또는 ConnectModal 열기 (선택 — UX 일관성 위해)

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/lib/components/ChatPopup.svelte` | 채팅 팝업 UI |
| `src/lib/components/AnalyzeModal.svelte` | 기존 트랙 표시 패턴 참고 (`current-track`, `ct-dot`, `ct-label`) |
| `src/lib/stores/authStore.svelte.ts` | activeTrack, isReady |
| `src/lib/stores/settingsStore.svelte.ts` | aiProvider, aiModel |
| `src/lib/data/aiProviders.ts` | provider/model 메타데이터 |

## 테스트 계획

- 단위: 라벨 빌더 함수 (`getTrackLabel(track, provider, model)`)를 순수 함수로 분리 — 5~6 케이스
- Playwright: ChatPopup 열기 → 헤더에 트랙 dot/라벨 존재 확인 (chromium 1개 프로젝트면 충분)

## DoD

- [ ] ChatPopup 헤더에 트랙 표시기 (dot + 라벨)
- [ ] BYOK 트랙의 경우 provider + model 라벨 함께 표시
- [ ] `authStore.activeTrack` / `settingsStore.aiProvider/aiModel` 변경 시 reactive 갱신
- [ ] 트랙별 색상 토큰 (`--track-*`) 사용 — 디자인 일관성
- [ ] 라벨 빌더 단위 테스트
- [ ] Playwright smoke (트랙 표시기 노출 검증)
