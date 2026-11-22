---
task_category: feature
status: Done
---

# TASK-AG1-rag-baseline

**상태**: Done (2026-10-28, 스프린트 2026-10-26-01. 1·2단계 완료, 3단계 생략)
**우선순위**: P0 (W1 재조정: 2026-10-26 ~ 10-29)
**타입**: Feature
**맥락**: [`../strategy/2026-10-ai-agent-extension.md`](../../strategy/2026-10-ai-agent-extension.md) 4-0b절(10/26 재산정, Gold Set을 SWE-QA로 교체)

## 목표 (Goal)

`agent/` Python 서비스를 세우고, 코드베이스 질문에 대해 **어떤 검색 전략이 근거를 잘 찾는지**를 Gold Set으로 측정할 수 있는 baseline을 만든다.

## 단계 (먼저 끝나는 단위로 쪼갬)

한 번에 DoD 전체를 노리다 시작을 못 했다. 단계마다 커밋으로 끊는다.

| 단계 | 목표일 | 범위 | 완료 기준 |
|---|---|---|---|
| **1. 뼈대** | **10/27 (화)** | 아래 "스캐폴드 명세" 전체, `psf/requests@46e939b` 색인, BM25와 벡터 검색 각각 동작, LLM 답변(인용 필드 포함) | `POST /query` 응답 + pytest 통과 + **첫 커밋** |
| 2. 측정 | 10/29 (목) | **SWE-QA requests + flask 96문항** 로더, 답안 속 파일 경로로 정답 파일 자동 추출 + 표본 10문항 검수, 하이브리드(RRF) 추가, 전략 3종 비교 | `agent/eval/reports/W1.md`에 Recall@5, MRR, paired bootstrap 95% 신뢰구간 표 |
| 3. 확장 | 생략 가능 | 스켈레톤 전용 대 원문 포함 색인 비교(H2), 청킹 2종 비교, SSE 스트리밍 | 시간이 남을 때만. W2를 먼저 한다 |

## 결정된 기본값 (바꾸고 싶으면 그때 바꾼다, 시작을 막지 않는다)

| 항목 | 결정 | 이유 |
|---|---|---|
| 스켈레톤 입력 | **Python 색인기가 공개 OSS 레포에서 직접 추출** (py-tree-sitter). 출력 스키마는 앱의 `src/lib/types/skeleton.ts`(`SkeletonPayload`)와 같은 모양으로 맞춘다 | 앱에는 스켈레톤 JSON 내보내기가 없다(`exportService`는 MD/HTML/PDF). Node에서 Web Worker 파서를 돌리는 것보다 빠르고, Python 서비스 증거도 된다. 대상이 공개 레포라 Local-First 제약(사용자 코드는 서버에 안 보냄)과 충돌하지 않는다. 원문은 색인하지 않고 심볼, 시그니처, import만 |
| 언어 | 1단계는 Python 대상 레포 1개(파서 하나만 필요). TS는 2단계 이후 | 범위 축소 |
| 임베딩 | API 임베딩 1종. 모델명과 차원을 설정에 고정 | 재현성은 버전 고정으로. 로컬 모델 비교는 안 한다 |
| LLM | Anthropic SDK (구조화 출력으로 `answer`, `citations[]`). 키는 `.env`(커밋 금지) | 기존 BYOK 구성과 맞춤 |
| 벡터 DB | Postgres + pgvector (Docker Compose) | DB 비교는 안 한다 |
| BM25 | 1단계는 `rank-bm25`(메모리), 2단계에서 Postgres FTS와 비교할지 판단 | 가장 빨리 동작 |
| 청킹 | 1단계는 심볼 단위(함수, 클래스, 메서드) 1종. 파일 요약 단위는 3단계 | |
| Gold Set (10/26 변경) | **SWE-QA**(`github.com/peng-weihan/SWE-QA-Bench`, Apache-2.0) `Benchmark/requests.jsonl`, `flask.jsonl` 각 48문항. 레포는 `repo_commit.txt`의 커밋(requests 46e939b, flask 85c5d93)으로 고정 | 직접 쓴 10문항은 오차 ±31%p라 결론을 못 내고 작성 시간이 시작을 막았다. 96문항이면 ±10%p. 문항 필드는 `question`, `answer`뿐이라 정답 파일은 답안의 `*.py` 경로를 정규식으로 뽑는다(96문항 중 95개에 경로 있음, 10/26 확인). 경로가 없는 문항은 제외하고 리포트에 적는다 |

## 스캐폴드 명세 (1단계)

```
agent/
├── pyproject.toml          # uv. fastapi, uvicorn, pydantic-settings, psycopg[binary], pgvector, rank-bm25,
│                           # tree-sitter, tree-sitter-language-pack(또는 tree-sitter-python), anthropic, httpx
│                           # dev: pytest, ruff
├── .env.example            # ANTHROPIC_API_KEY, EMBEDDING_API_KEY, DATABASE_URL (실제 .env는 gitignore)
├── docker-compose.yml      # postgres + pgvector (pgvector/pgvector 이미지)
├── README.md               # 실행법 3줄 (uv sync, docker compose up, uv run ...). 개인 맥락 쓰지 않음
├── src/agent/
│   ├── main.py             # FastAPI 앱. GET /health, POST /index, POST /query
│   ├── config.py           # pydantic-settings
│   ├── models.py           # SkeletonPayload 호환 스키마, Chunk, QueryRequest/Response(citations)
│   ├── indexer/skeleton.py # 레포 경로 → SkeletonPayload (심볼, 시그니처, import)
│   ├── indexer/chunker.py  # 심볼 단위 청크
│   ├── retrieval/bm25.py
│   ├── retrieval/vector.py # pgvector 저장과 검색
│   ├── retrieval/hybrid.py # RRF (2단계)
│   └── llm.py              # 검색 결과 → 답변 + 인용
├── eval/
│   ├── swe_qa.py           # SWE-QA jsonl → goldset.jsonl (답안에서 정답 파일 경로 추출) (2단계)
│   ├── goldset.jsonl       # {id, repo, commit, question, expected: [{path}], reference_answer} (2단계)
│   ├── run.py              # 전략별 Recall@k, MRR, paired bootstrap 신뢰구간 (2단계)
│   └── reports/W1.md
└── tests/                  # 청킹, RRF 병합, 인용 파싱, 스켈레톤 추출
```

- 루트 `.gitignore`에 `agent/.env`, `agent/.venv/`, `__pycache__/` 추가
- 기존 TS 앱은 건드리지 않는다

## DoD (전체)

- [x] `agent/` 로컬 기동 + `POST /query` 응답 (1단계, 실제 Claude 호출로 확인)
- [x] pytest 통과: 스켈레톤 추출, 청킹, 인용 파싱 (1단계), RRF 병합 (2단계). 총 44개
- [x] SWE-QA 96문항에서 만든 `agent/eval/goldset.jsonl` + 표본 10문항 정답 검수 기록 (2단계, 10/10 정답. W1.md Spot check)
- [x] 전략 3종(BM25, 벡터, 하이브리드)의 Recall@5, MRR과 전략 쌍별 차이의 95% 신뢰구간 표 `agent/eval/reports/W1.md` (2단계). 리포트 머리에 커밋, 모델, k, 시드 기록
- [x] 전략 문서 7절에 W1 결과 한 줄 + 전환 트리거 1 판정 (모든 신뢰구간이 0을 포함하면 판정 보류)

## 결과 (2026-10-28)

- 커밋: `4598638` (W1-1 서비스 + 리뷰 수정), `54a1128` (W1-2 평가)
- Recall@5: BM25 0.685, 벡터 0.683, 하이브리드 0.661. 세 쌍 모두 신뢰구간이 0 포함 → **판정 보류**
- MRR@10: 0.806, 0.882, 0.862. 벡터 − BM25 +0.076 [+0.006, +0.149], 하이브리드 − BM25 +0.056 [+0.011, +0.104]. 하이브리드는 벡터보다 낫지 않음
- 결정 기본값과 달라진 것: 임베딩은 API 1종 대신 **로컬 모델 기본**(`jina-embeddings-v2-base-code`), Gemini는 설정으로 선택. 경위는 리뷰 보고서 임베딩 절과 B008
- 남은 것: 3단계(H2 원문 색인 비교, SSE) 생략. eval/ 코드는 코드 리뷰를 받지 않았다(테스트·ruff만)

## 세션 시작 체크리스트 (다음 세션용)

1. CLAUDE.md "Agent Onboarding" 순서대로 (`/catchup`, PRD, ARCH, tasks)
2. 이 파일과 `../strategy/2026-10-ai-agent-extension.md` 4-0b절을 읽는다. 용어가 낯설면 `../knowledge/ai-agent-guide.html`
3. 스프린트 브랜치 `sprint/2026-10-26-01` 생성. 커밋 A(feat)와 커밋 B(review) 분리, 리뷰 보고서 `.spec/reviews/2026-10-26-01-review.md` (기존 규칙)
4. 1단계 스캐폴드 → `uv run pytest`와 `uv run ruff check` 통과 → 커밋 A
5. Python 대상 레포 1개 색인해 `POST /query`로 질문 2~3개 확인
6. **커밋 메시지, README, 코드 주석에 개인 맥락을 쓰지 않는다** (레포 PUBLIC). 개인 맥락은 비공개 폴더에만
7. 기존 `npm run test:unit && npm run build`는 TS 앱을 안 건드렸다면 생략 가능
