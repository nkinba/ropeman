---
task_category: feature
status: To-Do
---

# TASK-AG2-agentic-rag-eval

**상태**: To-Do
**우선순위**: P2 (2026-11-11: 로드맵이 피벗 분석 B절로 바뀌어 백로그로 이동. 이전 P1, 2026-11-07 결정: LangGraph는 뒤로 연기. 원래 W2: 2026-10-30 ~ 11-05, 범위는 전략 문서 4-0b절)
**타입**: Feature
**맥락**: [`../strategy/2026-10-ai-agent-extension.md`](../strategy/2026-10-ai-agent-extension.md) 4-0b절(10/26 재산정). 개념은 `../knowledge/rag-evolution.html` §5, `eval-basics.html` §5

## 목표 (Goal)

LangGraph로 검색을 스스로 보정하는 에이전트를 만들고, 답변 품질을 자동으로 채점하는 Eval 파이프라인을 붙인다. Gold Set은 AG1과 같은 SWE-QA 96문항.

## 범위 (10/26 확정)

1. LangGraph 그래프: 질문 분류 → 검색(AG1 하이브리드) → 근거 충분성 판단 → (부족 시) 질의 재작성·재검색, 최대 3회 → 답변 → 인용 검증
2. 인용 검증은 결정론으로: 인용된 path, symbol이 색인에 실제로 있는지 코드로 확인. LLM은 근거 충분성 판단과 답변에만 쓴다
3. 그래프 도구 1개: 호출자 조회(`get_callers`). AG1 스켈레톤의 호출·import 관계로 만든다. 에이전트가 검색 대신 고를 수 있게 노드에 연결 (H1 축소판: 토큰, 도구 호출 수 비교)
4. 체크포인트 저장, 반복 상한, 타임아웃
5. Eval: LLM-as-a-Judge(SWE-QA 모범 답안 대비 정답성, 0/1 또는 3단계 rubric, temperature 0), Faithfulness, Context Precision. **"검색 없이 LLM만" 기준선** 1줄(오염 확인)
6. 비교 대상 3종: AG1 하이브리드 단발 RAG / Agentic RAG / Agentic RAG + 그래프 도구

**뺀 것**: 의존 그래프 1~2 hop 확장 노드, 툴 탐색 전용 조건, Answer Relevancy, Context Recall, Pairwise 비교. 계층 지도 시드(H3)는 이번 일정 밖

## DoD

- [ ] 그래프 실행 경로를 테스트로 고정 (재검색 분기, 반복 상한, 인용 검증 실패 처리)
- [ ] `agent/eval/run.py`로 Gold Set 전체 자동 채점, 명령 한 줄로 재실행
- [ ] 리포트 1장 (`agent/eval/reports/W2.md`): 방식 3종 × 지표(정답성, Faithfulness, Context Precision) + 질의당 평균 토큰·도구 호출·지연 + 짝 비교 신뢰구간 + LLM 단독 기준선
- [ ] 그래프 도구가 이긴 문항과 진 문항 각 3개 사례 분석 (어떤 질문 유형에서 구조가 도움이 되는가)
- [ ] 채점자 신뢰도: **30문항**을 직접 채점해 Judge와 Cohen's kappa 기록 (0.6 미만이면 rubric 수정 후 재측정)
- [ ] 전략 문서 7절에 W2 결과 한 줄
