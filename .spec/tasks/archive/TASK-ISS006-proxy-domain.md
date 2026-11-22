---
task_category: feature
status: To-Do
---

# TASK-ISS006: Cloudflare Workers 커스텀 도메인 프록시

**상태**: To-Do
**우선순위**: P0
**요구사항 ID**: ISS006

## 목표 (Goal)
Cloudflare Workers의 개인 도메인(`<account>.workers.dev`)이 브라우저 Network 탭에 노출되지 않도록 커스텀 도메인으로 프록시를 설정한다.

## 배경
- 현재 Demo/BYOK 모드에서 `ropeman-demo.<account>.workers.dev`, `ropeman-proxy.<account>.workers.dev` 도메인이 네트워크 요청에 노출됨
- 소스 코드에는 `src/lib/config.ts`에 하드코딩

## DoD (Definition of Done)

- [ ] ISS006-1: 커스텀 도메인 설정 (예: api.ropeman.dev)
- [ ] ISS006-2: Cloudflare Workers Custom Domain 연결
- [ ] ISS006-3: config.ts 도메인 교체
- [ ] ISS006-4: 기존 workers.dev 도메인 비활성화 또는 리다이렉트

## 참고 사항
| 항목 | 위치 |
|------|------|
| 현재 설정 | src/lib/config.ts |
| Edge Workers | edge-proxy/ |
