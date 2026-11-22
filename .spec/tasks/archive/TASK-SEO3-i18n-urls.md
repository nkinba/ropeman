---
task_category: seo
status: To-Do
---

# TASK-SEO3: i18n URL 분리

**상태**: To-Do
**우선순위**: P2
**요구사항 ID**: SEO3

## 목표 (Goal)
현재 클라이언트 측 언어 전환을 URL 기반(`/ko`, `/en`)으로 변경하여 언어별 SEO를 강화하고, `hreflang` 태그로 검색 엔진에 다국어 버전을 알린다.

## 배경
- 현재 i18n은 localStorage 기반 → 같은 URL에서 언어만 바뀜 → 구글이 언어별 색인 불가
- 한국어 검색 키워드("코드 시각화", "아키텍처 다이어그램")로 유입 가능한 페이지가 없음
- `/ko/blog/...`, `/en/blog/...` 같은 구조가 SEO에 유리

## DoD (Definition of Done)

- [ ] SEO3-1: SvelteKit 라우트 재구성 — `/[lang]/...` 동적 세그먼트
- [ ] SEO3-2: lang 파라미터 검증 (ko/en만 허용, 기타는 404)
- [ ] SEO3-3: i18nStore.locale을 URL 파라미터에서 동기화
- [ ] SEO3-4: 언어 전환 시 URL 변경 (리로드 없이 navigate)
- [ ] SEO3-5: 각 페이지에 hreflang 태그 — `<link rel="alternate" hreflang="ko" href="..."/>`
- [ ] SEO3-6: 기본 언어 fallback — `/` 접속 시 Accept-Language 헤더 기반 리다이렉트 또는 `/en` 기본
- [ ] SEO3-7: sitemap.xml에 언어별 URL 모두 포함
- [ ] SEO3-8: 기존 localStorage 설정과 호환성 유지

## 참고 사항
| 항목 | 위치 |
|------|------|
| i18nStore | src/lib/stores/i18nStore.svelte.ts |
| hreflang 가이드 | https://developers.google.com/search/docs/specialty/international/localized-versions |
| SvelteKit 라우팅 | https://kit.svelte.dev/docs/routing |

## 주의사항
- 공유 링크(/share/{slug})에도 언어가 반영되어야 함
- 기존 URL 호환성 — 301 리다이렉트로 이전 URL 처리
