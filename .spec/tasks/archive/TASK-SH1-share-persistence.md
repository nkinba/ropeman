---
task_category: feature
status: Done
---

# TASK-SH1: 분석 결과 영속화 + 공유 slug

**상태**: Done
**우선순위**: P0
**요구사항 ID**: SH1

## 목표 (Goal)
사용자가 분석한 결과를 Cloudflare KV에 저장하고, 고유 slug를 발급하여 공유 URL의 기반을 마련한다.

## 배경
- 현재 분석 결과는 브라우저 localStorage에만 존재 → 다른 사람에게 공유 불가
- 공유 가능한 URL이 있어야 HN/Reddit/Slack에서 바이럴 확산이 가능
- 저장 대상: projectName, semanticLevels, filePaths, metadata

## DoD (Definition of Done)

- [x] SH1-1: Cloudflare KV 바인딩 추가 (`ROPEMAN_SHARE_STORE`)
- [x] SH1-2: `edge-proxy/src/share.ts` 생성 — POST/GET 엔드포인트
- [x] SH1-3: `POST /share` — 분석 결과 JSON 수신 → slug 생성 → KV 저장
- [x] SH1-4: `GET /share/{slug}` — KV 조회 → JSON 반환
- [x] SH1-5: slug 생성 — 8자 base62
- [x] SH1-6: 저장 데이터 스키마 — projectName, semanticLevels, filePaths, metadata, createdAt
- [x] SH1-7: 크기 제한 — 단일 snapshot 1MB 이내
- [x] SH1-8: TTL — 14일 자동 만료
- [x] SH1-9: Rate limit (POST IP당 시간당 10회)
- [x] SH1-10: 커스텀 도메인 배포 (`share.ropeman.dev`)

## 참고 사항
| 항목 | 위치 |
|------|------|
| Share Worker | edge-proxy/src/share.ts |
| wrangler 설정 | edge-proxy/wrangler.share.toml |
| semanticStore 데이터 | src/lib/stores/semanticStore.svelte.ts |
| 클라이언트 config | src/lib/config.ts (SHARE_URL) |
