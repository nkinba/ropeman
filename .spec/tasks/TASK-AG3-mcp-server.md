---
task_category: feature
status: To-Do
---

# TASK-AG3-mcp-server

**상태**: To-Do
**우선순위**: P2 (2026-11-11: 로드맵이 피벗 분석 B절로 바뀌어 백로그로 이동. 이전 P0, W3 2026-10-28~11-03)
**타입**: Feature
**맥락**: [`../strategy/2026-10-ai-agent-extension.md`](../strategy/2026-10-ai-agent-extension.md), 7월 피벗 문서 옵션 A

## 목표 (Goal)

Ropeman의 분석 결과를 코딩 에이전트가 호출할 수 있는 MCP 서버로 노출한다.

## 범위

1. 툴 최소 3개: `get_module_graph`, `find_dependents`, `search_symbols` (+ AG2 에이전트를 감싼 `ask_codebase` 선택)
2. 리소스: 시맨틱 다이어그램(모듈 라벨·설명) 읽기
3. 전송: stdio + Streamable HTTP
4. 입력 검증, 에러 응답 규약, 대용량 결과 페이지네이션
5. Claude Code에 등록해 실제 질의 시연 (화면 녹화 또는 로그)
6. 툴 보안(반나절): 입력 스키마 검증, 색인된 프로젝트 밖 경로 접근 차단, 결과 크기 상한, 색인 문서에 심은 프롬프트 인젝션 문자열이 툴 호출을 바꾸지 못하는지 테스트 1종
7. 선택(반나절): A2A로 분석 에이전트와 질의 에이전트 간 호출 데모

## DoD

- [ ] MCP Inspector로 툴 3개 호출 확인
- [ ] Claude Code 연동 시연 기록
- [ ] 툴 함수 단위 테스트
- [ ] 보안 테스트 1종 통과 기록 (인젝션 문자열 포함 문서 → 의도하지 않은 툴 호출 없음)
- [ ] 같은 툴 함수를 AG2 그래프와 MCP 서버가 공유 (중복 구현 없음)
- [ ] 전략 문서 7절에 W3 결과 한 줄

## 참고

- 2025-04 FastMCP 체험 프로토타입(`~/Documents/Projects/mcpsrvr-cost-opsnow-api/`, XML 코드 덤프 기반 프롬프트 반환 3툴)이 있다. 코드는 재사용하지 않고 설계 비교 소재로만 쓴다 (프롬프트 반환형 → 구조화 데이터 반환형)
