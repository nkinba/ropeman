# B008: 로컬 임베딩 색인 중 프로세스가 exit 137로 종료

**발견일**: 2026-10-27 (Sprint 2026-10-26-01)
**상태**: 해결
**관련 태스크**: [`TASK-AG1-rag-baseline`](../tasks/archive/TASK-AG1-rag-baseline.md)

## 증상
- `POST /index`로 `requests@46e939b`(청크 675개)를 색인하던 uvicorn 프로세스가 응답 없이 사라진다
- 종료 코드 **137** (= 128 + 9, SIGKILL). 파이썬 traceback이 없다
- 24GB Mac에서 발생. 메모리 사용량이 몇 초 만에 급증

## 원인
1. fastembed `passage_embed`의 기본 `batch_size`가 **256**이다
2. 한 묶음은 그 안에서 가장 긴 텍스트 길이로 패딩된다. 청크 중 가장 긴 것이 6,546자였다(긴 docstring을 가진 클래스)
3. 트랜스포머의 attention 메모리는 길이의 제곱에 비례한다. 256개 × 긴 패딩 길이에서 메모리가 폭증하고, macOS가 프로세스를 강제 종료했다

exit 137에 traceback이 없으면 파이썬 오류가 아니라 **OS의 메모리 부족 종료(OOM kill)**를 먼저 의심한다.

## 해결
- `agent/src/agent/retrieval/vector.py` `LocalEmbedder`
  - `BATCH_SIZE = 8`
  - `MAX_CHARS = 2000`: 임베딩 입력만 자른다(약 512토큰). 청크 텍스트는 파일 경로, 심볼, 시그니처, docstring 순서라 앞부분에 핵심 정보가 있다. BM25와 LLM에는 잘리지 않은 원문 청크가 그대로 간다
- 결과: 색인 75초(모델 첫 다운로드 포함), 메모리 안정

## 진단 가이드
| 관찰 | 의심 |
|---|---|
| exit 137, traceback 없음 | OOM kill. 배치 크기와 최대 입력 길이 확인 |
| 색인 시간이 청크 수가 아니라 가장 긴 청크에 따라 튐 | 패딩. 길이별로 정렬해 묶거나 입력 길이를 자른다 |
| 다른 임베딩 모델로 바꾼 뒤 재발 | 모델의 최대 길이와 `MAX_CHARS`를 다시 맞춘다 |

## 남은 일
- 2,000자로 자른 영향(긴 docstring 뒷부분 손실)은 W1-2 실패 분석에서 확인
