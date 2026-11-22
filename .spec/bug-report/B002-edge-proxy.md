# B002: Edge Proxy 오류

## 증상

- `Edge proxy error: HTTP 4xx/5xx`
- `Proxy error: HTTP 4xx/5xx`
- `Gemini API error: 400` — `"User location is not supported for the API use."`
- `API key not valid`
- `Rate limit exceeded`
- `TypeError: Failed to fetch` (CORS)
- `Gemini API error: 402` / `404` — 사용자가 신고하지 않고 조용히 실패 (2026-11)
- `ropeman.pages.dev`에서만 Demo·BYOK·공유가 403

## 원인 분류

### 1. Gemini 지역 제한 (400 FAILED_PRECONDITION)

- Worker가 Gemini API 미지원 지역(한국 등)에서 실행됨
- **증거 (2026-03-18)**: `ropeman-api` → `ropeman-demo`로 Worker 이름 변경 후 새 리전에 배치되어 발생
- **해결**: `wrangler.demo.toml`에 `[placement] mode = "smart"` + `hint = "wnam"` 추가
- `mode = "smart"`: Worker를 백엔드 API 서버에 가까운 리전에서 실행
- `hint = "wnam"`: Western North America 리전 힌트

### 2. API Key 무효 (400 INVALID_ARGUMENT)

- Worker의 `GEMINI_API_KEY` secret 미설정 또는 만료
- **증거 (2026-03-18)**: 새 `ropeman-demo` Worker에 기존 `ropeman-api`의 secret이 없었음
- **해결**: `wrangler secret put GEMINI_API_KEY -c wrangler.demo.toml`

### 3. CORS 오류 (Failed to fetch)

- `ALLOWED_ORIGINS`에 현재 도메인/포트 미포함
- **증거 (2026-03-18)**: dev 서버가 5174 포트로 실행되었는데 ALLOWED_ORIGINS에 5173만 있었음
- **해결**: `wrangler.demo.toml`과 `wrangler.proxy.toml`의 `ALLOWED_ORIGINS`에 5174 추가

### 4. Rate Limit (429)

- Demo Worker 자체 rate limit (IP당 분당 10회, 일일 200회)
- 또는 Gemini 무료 tier TPM/RPM 제한
- **구분 방법**: 응답 body에 `"Rate limit exceeded"` → Worker 제한, Gemini 형식 에러 → Gemini 제한

### 5. BYOK Proxy 오류 (ropeman-proxy)

- Anthropic/OpenAI API 키가 유효하지 않거나 잔액 부족

### 6. 업스트림 계정·모델 변화 (402 → 404) — 조용한 장애

- **증상**: Demo가 `Gemini API error: 402`(선불 크레딧 소진)로 16일간 실패. 키를 무료 등급으로 바꾸자 `404`(고정해 둔 `gemini-2.5-flash` 퇴역)
- **왜 몰랐나**: 실패 화면이 원문 오류를 그대로 보여 주고, 사용자는 찾아오지 않았다. 그 사이 11일에 걸쳐 38건이 실패했다
- **진단 경로**: GraphQL `httpRequestsAdaptiveGroups`를 호스트·메서드·상태 코드로 나누면 실제 앱 호출(200·402)과 봇(403)이 갈린다. 자세한 수치는 [`metrics/2026-11-09-baseline.md`](../metrics/2026-11-09-baseline.md)
- **해결 (스프린트 2026-11-07-01)**:
  - 무료 등급 키 + `DEMO_MODEL` 쉼표 목록 폴백 (`gemini-flash-latest` → `gemini-flash-lite-latest` → `gemini-2.5-flash`)
  - 실패 응답은 오류 코드만, 화면은 `DEMO_UNAVAILABLE` 안내
  - 매일 `scripts/health-check.mjs`가 demo를 실제로 호출 (예약 워크플로 + 배포 직후)
- **재발 조건**: 모델 퇴역, 할당량 소진, 키 만료. 헬스 체크 실패 메일이 첫 신호

### 7. 허용되지 않은 Origin (403) — pages.dev 별칭

- **증상**: `ropeman.pages.dev`로 들어온 방문자(페이지 로드의 약 14%)는 크레딧과 관계없이 분석이 403
- **원인**: 루트 `+layout.ts`의 `prerender = true`로 모든 페이지가 정적 파일이 되어 `hooks.server.ts`의 리다이렉트가 실행되지 않았다. 이 주소는 `ALLOWED_ORIGINS`에 없다
- **진단 경로**: `curl -s -o /dev/null -w "%{http_code}" https://ropeman.pages.dev/` 가 301이 아니라 200
- **해결**: `app.html` 인라인 스크립트로 production 별칭만 `location.replace`. 서버 훅은 prerender되지 않는 `/share/[slug]`에만 남김
- **교훈**: prerender되는 앱에서 서버 훅은 정적 페이지에 적용되지 않는다

## 관련 파일

| 파일                             | 역할                                        |
| -------------------------------- | ------------------------------------------- |
| `edge-proxy/src/demo.ts`         | Demo Worker (서버키 + rate limit)           |
| `edge-proxy/src/proxy.ts`        | BYOK Proxy Worker (pass-through)            |
| `edge-proxy/src/shared.ts`       | 공통 CORS, callGemini, maxOutputTokens      |
| `edge-proxy/wrangler.demo.toml`  | Demo 배포 설정 (placement, ALLOWED_ORIGINS) |
| `edge-proxy/wrangler.proxy.toml` | Proxy 배포 설정                             |
| `src/lib/config.ts`              | 프론트엔드 URL 상수 (DEMO_URL, PROXY_URL)   |

## 해결 이력

| 날짜       | 문제                                        | 해결                                               |
| ---------- | ------------------------------------------- | -------------------------------------------------- |
| 2026-03-18 | Worker 이름 변경 후 지역 제한 발생          | `[placement] mode = "smart"`, `hint = "wnam"` 추가 |
| 2026-03-18 | 새 Worker에 GEMINI_API_KEY secret 미설정    | `wrangler secret put` 실행                         |
| 2026-03-18 | dev 서버 포트 변경 시 CORS 에러             | `ALLOWED_ORIGINS`에 `localhost:5174` 추가          |
| 2026-03-18 | maxOutputTokens 4096 부족 → 응답 truncation | `shared.ts`에서 16384로 상향                       |
| 2026-11-08 | Demo 선불 크레딧 소진(10/23~) 후 모델 퇴역 404 | 무료 등급 키, 모델 폴백, 오류 코드 + 안내, 일일 헬스 체크 |
| 2026-11-08 | ropeman.pages.dev에서 분석 403 (prerender가 훅 우회) | app.html 클라이언트 리다이렉트 |
