---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-B2: Bridge 서버 동작 검증 및 Gemini CLI 지원

**상태**: Done
**우선순위**: P1
**요구사항 ID**: B2

## 목표 (Goal)
B1에서 구현된 Bridge 서버가 Claude Code CLI / Gemini CLI와 실제로 정상 동작하는지 검증하고, 필요 시 수정. Gemini CLI 비대화형 모드 지원 추가.

## 배경
- B1은 Done 상태이나 실제 CLI 연동 테스트가 필요
- Claude Code: `claude -p` subprocess 호출 — ToS 허용 (토큰 추출은 금지)
- Gemini CLI: `-p` 비대화형 모드 — ToS 허용 (내부 API 추출은 금지)
- 구독 플랜 대량 호출은 회색 지대 — 문서에 개인 사용 권장 명시

## DoD (Definition of Done)

### 기능 기준
- [x] B2-1: Claude Code CLI 연동 검증 — `claude -p` 또는 Claude Code SDK로 분석 요청/응답 확인
- [x] B2-2: Gemini CLI 연동 추가 — `gemini -p` 비대화형 모드 지원
- [x] B2-3: CLI 선택 UI — ConnectModal에서 Bridge 모드 선택 시 CLI 종류 선택 가능
- [x] B2-4: 에러 처리 — CLI 미설치, 인증 실패, 타임아웃 등 사용자 친화적 에러 메시지

### 흐름 기준
- [x] Bridge 서버 실행 → 브라우저에서 연결 → CLI를 통한 AI 분석이 정상 동작한다
- [x] Claude Code / Gemini CLI 중 하나만 설치되어 있어도 사용 가능하다

## 참고 사항
| 항목 | 위치 |
|------|------|
| Bridge 서비스 (클라이언트) | `src/lib/services/bridgeService.ts` |
| Bridge 서버 | 별도 패키지 (`@ropeman/bridge`) |
| 연결 모달 | `src/lib/components/ConnectModal.svelte` |
| ToS 참고 | Claude: subprocess OK, 토큰 추출 금지. Gemini: 비대화형 OK, 내부 API 추출 금지 |
