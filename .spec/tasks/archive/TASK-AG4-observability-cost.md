---
task_category: feature
status: To-Do
---

# TASK-AG4-observability-cost

**상태**: To-Do
**우선순위**: P1 (W4 2026-11-04~10)
**타입**: Feature
**맥락**: [`../strategy/2026-10-ai-agent-extension.md`](../../strategy/2026-10-ai-agent-extension.md)

## 목표 (Goal)

에이전트 실행을 추적하고 질의당 비용을 측정하며, 기존 앱에 질의 진입점을 연결해 배포한다.

## 범위

1. Langfuse(셀프호스트) 또는 OTEL로 그래프 노드·툴 호출·LLM 호출 추적
2. 질의당 입력·출력 토큰, 비용, 프롬프트 캐시 적중률, 지연 p50/p95 표
3. 비용 최적화 1건 이상 실측 (예: 프롬프트 캐싱, 작은 모델로 분류 노드 교체)
4. 앱 연결: 시맨틱 노드 상세 패널에 "이 모듈에 질문" → `agent/` SSE (BYOK 키 전달 규약 포함)
5. 배포 (대상 미결정: 홈서버 / 컨테이너 호스팅)
6. (선택, W2 뒤 여유가 있을 때 1~2시간) **HNSW 대 정확 검색 실험** (10/28 추가)
   - 지금은 pgvector 정확 검색(색인 없음). 청크 수천 개 규모라 빠르고, 결과가 재현돼 W1-2 비교 실험에 맞다
   - 같은 테이블에 HNSW 색인을 만들고 `m`, `ef_search`를 바꿔 가며 정확 검색 대비 재현율(진짜 top-5 중 찾은 비율)과 지연 p50/p95를 표 1장으로
   - 함정: `WHERE repo_id = ...` 필터는 HNSW 후보를 뽑은 뒤 적용돼 결과가 k개보다 적을 수 있다. pgvector 0.8 `hnsw.iterative_scan` 또는 레포별 파티션으로 확인
   - 목적: "왜 HNSW를 안 썼나"에 수치로 답하기
   - 배경: `../knowledge/retrieval-basics.html` 1장 §4, `rag-evolution.html` §3 설명 상자

## DoD

- [ ] 트레이스 화면 캡처 1장
- [ ] 비용 표와 최적화 전후 비교 (`agent/eval/reports/W4.md`)
- [ ] 앱에서 질의 → 답변·인용 표시 E2E 1개
- [ ] 공개 URL에서 동작
- [ ] 전략 문서 7절에 W4 결과 한 줄
- [ ] (선택) HNSW 대 정확 검색 재현율·지연 표 (범위 6)
