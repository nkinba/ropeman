---
task_category: infra
status: Done
---

# TASK-DEPLOY-2-production-recovery

**상태**: Done (2026-11-08, 스프린트 2026-11-07-01. 단, 자동 배포와 워커 배포는 main 병합 후 첫 실행에서 확인)
**우선순위**: P0 (스프린트 중 신설)
**타입**: Infra / Bug
**맥락**: [`../metrics/2026-11-09-baseline.md`](../../metrics/2026-11-09-baseline.md) — Cloudflare 메트릭으로 실사용과 장애를 처음 확인한 기록

## 배경

Cloudflare GraphQL Analytics로 실사용을 조회해 보니 다음이 드러났다.

- Demo가 10/23부터 Gemini 402(선불 크레딧 소진)로 실패. 11일에 걸쳐 38건 실패, 신고는 없었다
- `ropeman.pages.dev`로 온 방문자(페이지 로드의 약 14%)는 분석이 403
- 운영 앱은 2026-04-22 배포본. 6월 모바일 지원(PR #26)은 main에만 있고 배포된 적이 없다
- BYOK 모델 목록이 낡았다(Anthropic 4.x, OpenAI 4.x 계열). Google 기본 모델이 테스트용 `fault-test`였다
- BYOK 안내문 "키를 서버로 보내지 않는다"가 사실과 달랐다(Anthropic·OpenAI는 proxy 경유)

## 범위 (사용자 결정 2026-11-08, 0~5번)

0. Qdrant 작업은 stash, 문서 이동(docs/ARCH, ADR)만 커밋
1. Demo를 Gemini 무료 등급 키로 전환 (키는 사용자가 결제 없는 새 프로젝트에서 발급, 워커 시크릿 등록 완료)
2. pages.dev 리다이렉트 수정
3. Demo 실패 시 안내
4. 모델 목록 동적 조회
5. 일일 헬스 체크와 알림
6. (추가 결정) 배포 자동화

## DoD

- [x] `docs/ARCH.md`, `docs/adr/` 이동 커밋 (`c7a9415`). Qdrant 관련은 stash `wip(agent): replace pgvector with Qdrant (ADR-20, index row included)`
- [x] pages.dev: `app.html` 인라인 리다이렉트, 빌드 산출물(index.html, explore.html)에 포함 확인 (`c27a0de`)
- [x] 헬스 체크: `scripts/health-check.mjs` + `.github/workflows/health-check.yml` 매일 00:00 UTC. 로컬 실행으로 6항목 중 미배포 2항목(pages.dev, demo)을 정확히 FAIL로 잡음 확인 (`64f8581`)
- [x] Demo: 오류 코드만 반환, 모델 폴백, `DEMO_UNAVAILABLE` 안내(ko/en), 무료 등급 데이터 사용 안내(모달·온보딩·문서), 402 회귀 테스트 (`5ba8ca7`)
- [x] 모델 목록: `modelCatalogService`/`modelCatalogStore` + proxy `action: 'models'`, 기본 목록 갱신, `fault-test` 제거, OpenAI `max_completion_tokens`, BYOK 안내문 수정 (`0b3b059`)
- [x] 배포 자동화: `ci.yml` deploy job(앱 → 바뀐 워커 → 헬스 체크), `scripts/changed-workers.mjs` (`bd36507`)
- [x] unit 710 tests (692 → 710), svelte-check 0 errors, lint 0 errors(src/scripts/tests), build 통과. 커밋 4 단독 상태도 699 tests·타입 검사 통과
- [x] 운영 반영 확인: main 병합(`8f5a3e5`) → deploy job 첫 실행(run 42513186262)에서 앱(Pages)·ropeman-demo·ropeman-proxy 배포 성공, 헬스 체크 6항목 중 5개 통과. demo 1건이 60초 타임아웃 (2026-11-08 19:10 UTC). 직후 수동 호출은 `gemini-flash-latest` 503(고부하) → `gemini-flash-lite-latest`(3.5 Flash-Lite) 폴백으로 200, 1.2초. 타임아웃 요청은 워커 로그에 남지 않음(클라이언트가 끊으면서 호출 취소로 추정). → 스프린트 2026-11-08-01에서 모델별 대기 40초 추가(`b691f13`), 순서는 품질 우선 유지(사용자 결정). 같은 스프린트 리뷰에서 deploy job의 배포 대상 선택을 `production` 태그 기준으로 고침(AP-18)

## 남은 것

- 코드 리뷰: 이번 스프린트는 생략 (사용자 결정 2026-11-08)
- D1 메트릭 보관(ADR-21): 설계 제안 후 승인 대기
- 앱 이벤트 계측(퍼널): 미착수
- 임시 전체 읽기 분석 토큰 정리: 사용자 작업
- `scripts/check-sprint-completion.mjs` 주석은 unit test를 검사한다고 하지만 코드에는 없음 (정리 여부 미정)
