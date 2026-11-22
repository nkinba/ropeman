---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-ISS001: Cloudflare Edge 체험 데모

**상태**: Done
**우선순위**: P0
**요구사항 ID**: ISS001

## 목표 (Goal)
Cloudflare Edge Function으로 AI 프록시를 배포하여 API 키 없이도 AI 분석을 즉시 체험할 수 있는 데모 환경 제공. 처음 온 사람이 가장 먼저 써 보는 기능.

## DoD (Definition of Done)

### 기능 기준
- [x] Cloudflare Edge Function으로 AI 프록시 배포 (ropeman-demo + ropeman-proxy)
- [x] Edge Proxy URL 입력 시 API 키 없이 AI 분석이 가능하다

### 흐름 기준
- [x] AnalyzeModal에서 Demo 모드 선택 가능하다
- [x] 프록시를 통한 AI 호출이 BYOK와 동일하게 동작한다
- [x] Demo 모드로 nanochat 프로젝트 분석 + 다이어그램 렌더링 검증 완료

## 완료 내역
- Worker 분리: `ropeman-demo` (rate limit + 서버키) + `ropeman-proxy` (BYOK pass-through)
- 공통 유틸 추출: `edge-proxy/src/shared.ts`
- 프론트엔드 URL 리팩토링: `src/lib/config.ts` (DEMO_URL, PROXY_URL)
- AnalyzeModal 통합 (ConnectModal + OnboardingModal → 단일 모달)
- Header AI 트랙 인디케이터 + 모드 전환 UX
- Drilldown 확인 팝업 + "다시 묻지 않기"
- Skeleton Size Limit 설정 UI (슬라이더 + Unlimited)
- JSON 파싱 복구 강화 (스택 기반 closeBrackets, progressive truncation)

## 참고 사항
| 항목 | 위치 |
|------|------|
| Demo Worker | `edge-proxy/src/demo.ts`, `wrangler.demo.toml` |
| Proxy Worker | `edge-proxy/src/proxy.ts`, `wrangler.proxy.toml` |
| Config | `src/lib/config.ts` |
| AnalyzeModal | `src/lib/components/AnalyzeModal.svelte` |
| Bug Report | `docs/bug-report/B002-edge-proxy.md` |
