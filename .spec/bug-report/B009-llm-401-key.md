# B009: Claude 호출이 401 `invalid x-api-key`

**발견일**: 2026-10-27 ~ 10-28 (Sprint 2026-10-26-01)
**상태**: 해결
**관련 태스크**: [`TASK-AG1-rag-baseline`](../tasks/archive/TASK-AG1-rag-baseline.md)

## 증상
- `agent/`의 `/query`가 Anthropic API에서 `401 authentication_error: invalid x-api-key`
- 크레딧을 충전해도 같은 401 (크레딧 부족이면 401이 아니라 400 `credit balance is too low`)

## 원인 (두 가지가 겹침)
1. **`.env`가 SDK까지 가지 않는 구조** (코드 버그, 10/27 수정)
   - pydantic-settings는 `.env`를 읽어 `Settings` 객체에만 넣고, `os.environ`에는 **내보내지 않는다**
   - `anthropic.Anthropic()`은 인자가 없으면 `os.environ["ANTHROPIC_API_KEY"]`를 본다 → 키가 없다
   - 수정: `Settings.anthropic_api_key`를 두고 `AnthropicAnswerer(model, api_key)`로 명시 전달
2. **`.env`에 들어간 키 값 자체가 잘못됨** (사용자 확인, 10/28 해결)
   - 셸 환경변수가 `.env`를 덮어쓰는 경우는 아니었다(pydantic-settings는 환경변수가 `.env`보다 우선)
   - 키를 새로 넣은 뒤 정상 동작
   - 부수 문제: 키를 바꾸며 `.env`를 다시 쓰는 과정에서 임베딩 설정이 옛 Gemini 값으로 돌아가 `ValueError: Model gemini-embedding-001 is not supported in TextEmbedding`. 비밀이 아닌 줄만 복구

## 진단 가이드 (키 값은 출력하지 않는다)
| 순서 | 확인 | 방법 |
|---|---|---|
| 1 | 코드가 키를 SDK에 넘기나 | `Anthropic(api_key=...)` 명시 여부. pydantic-settings만 쓰면 자동으로 안 넘어간다 |
| 2 | 셸 환경변수가 덮어쓰나 | `[ -n "${ANTHROPIC_API_KEY+x}" ] && echo set` |
| 3 | `.env` 줄 형식 | 따옴표, 앞뒤 공백, `sk-ant-api` 접두사 여부만 참/거짓으로 출력 |
| 4 | 키 종류 | `sk-ant-oat…`는 OAuth 토큰이라 API에서 거절된다. Console에서 API 키 발급 |
| 5 | 워크스페이스 | 충전한 워크스페이스와 키를 만든 워크스페이스가 같은가 |
| 6 | 401 vs 400 | 401 = 키 문제, 400 `credit balance` = 크레딧 문제 |
