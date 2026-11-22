---
task_category: infra
status: Done
---

# TASK-G4: Edge Worker GitHub 프록시 + 캐시

**상태**: Done
**우선순위**: P0
**요구사항 ID**: G4

## 목표 (Goal)
GitHub API의 rate limit 우회와 성능 향상을 위해 Cloudflare Worker를 통한 GitHub 프록시를 구축하고, 파일 트리를 KV에 캐싱한다.

## 배경
- GitHub API 미인증 rate limit: IP당 60 req/hr — 인기 있는 프로젝트가 될수록 한계
- 브라우저에서 직접 호출 시 사용자 IP로 카운트되어 쉽게 소진
- Cloudflare Worker에서 서버 측 PAT로 호출 + KV 캐싱 → 5000 req/hr + 24h 캐시 효과
- 공개 오픈소스 레포의 파일 트리는 자주 변하지 않음 (24h TTL 적합)

## DoD (Definition of Done)

- [x] G4-1: `edge-proxy/src/github.ts` 추가 (기존 demo.ts, proxy.ts와 동일 구조)
- [x] G4-2: 라우트 추가 — `GET /github/tree/{owner}/{repo}/{ref}` → GitHub tree API 프록시
- [x] G4-3: 라우트 추가 — `GET /github/file/{owner}/{repo}/{ref}/{path}` → raw 파일 콘텐츠 프록시
- [x] G4-4: Cloudflare KV 바인딩 추가 (`GITHUB_CACHE`) — 파일 트리 24h 캐시
- [x] G4-5: wrangler.toml 바인딩 + Secret (GITHUB_PAT) 설정 가이드 문서화
- [x] G4-6: CORS 헤더 (기존 ALLOWED_ORIGINS 재사용)
- [x] G4-7: Rate limit (IP 분당 30, 일일 300 — demo보다 관대)
- [x] G4-8: githubLoader.ts가 이 프록시를 경유하도록 config.ts에 GITHUB_PROXY_URL 추가

## 참고 사항
| 항목 | 위치 |
|------|------|
| 기존 Edge Workers | edge-proxy/src/{demo,proxy,shared}.ts |
| wrangler 설정 | wrangler.toml |
| config | src/lib/config.ts |
| Cloudflare KV 문서 | https://developers.cloudflare.com/kv/ |
