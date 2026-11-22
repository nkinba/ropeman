---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-B1: Bridge 서버 완성

**상태**: Done
**우선순위**: P1
**요구사항 ID**: B1

## 목표 (Goal)
Claude Code와의 로컬 연동을 위한 WebSocket 중개 서버를 npm 패키지로 배포하고, 자동 재연결 및 상태 표시 기능을 완성.

## DoD (Definition of Done)

### 기능 기준
- [x] B1-1: Bridge 서버 패키지 (`npx @ropeman/bridge`) — WebSocket ↔ Claude Code 중개 서버, npm 배포
- [x] B1-2: 자동 재연결 (exponential backoff) — 연결 끊김 시 최대 5회 시도
- [x] B1-3: 연결 상태 표시 (글로벌) — 헤더에 연결 상태 아이콘 (green/yellow/red dot)

### 흐름 기준
- [x] `npx @ropeman/bridge` 실행 시 WebSocket 서버가 기동된다
- [x] 클라이언트에서 연결 끊김 후 자동 재연결이 시도된다 (exponential backoff)
- [x] UI에서 연결 상태(연결됨/끊어짐/재연결 중)가 실시간으로 표시된다

## 참고 사항
| 항목 | 위치 |
|------|------|
| Bridge 서비스 (클라이언트) | `src/lib/services/bridgeService.ts` |
| 연결 모달 | `src/lib/components/ConnectModal.svelte` |
| 헤더 | `src/lib/components/Header.svelte` |
