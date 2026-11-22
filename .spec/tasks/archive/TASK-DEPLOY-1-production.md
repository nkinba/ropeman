---
task_category: feature
status: To-Do
---

# TASK-DEPLOY-1: 최종 서비스 배포

**상태**: To-Do
**우선순위**: P0
**요구사항 ID**: DEPLOY-1

## 목표 (Goal)
Ropeman MVP를 프로덕션 환경에 배포하여 외부 접근 가능한 상태로 만든다.

## DoD (Definition of Done)

- [ ] DEPLOY-1-1: Cloudflare Pages 또는 Workers Sites에 프로덕션 배포
- [ ] DEPLOY-1-2: 커스텀 도메인 연결 (예: ropeman.dev)
- [ ] DEPLOY-1-3: Edge Workers(demo, proxy) 프로덕션 배포 확인
- [ ] DEPLOY-1-4: README.md 작성 (프로젝트 소개, 기능, 기술 스택, 스크린샷)
- [ ] DEPLOY-1-5: 브라우저 E2E 테스트 (프로덕션 환경)

## 참고 사항
| 항목 | 위치 |
|------|------|
| 빌드 설정 | svelte.config.js (adapter-cloudflare) |
| Wrangler 설정 | wrangler.jsonc |
| Edge proxy | edge-proxy/ |
