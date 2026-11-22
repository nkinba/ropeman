---
task_category: feature
status: Done
---

# TASK-SH4: 공개 갤러리 (/explore)

**상태**: Done (2026-04-16)
**우선순위**: P0
**요구사항 ID**: SH4

## 목표 (Goal)
인기 오픈소스 프로젝트의 분석 결과를 공개 갤러리(`/explore`)에서 탐색할 수 있도록 하고, 각 결과를 SEO 친화적인 URL(`/explore/{owner}/{repo}`)로 노출한다.

## 배경
- 검색 엔진(구글)이 색인할 수 있는 정적 페이지가 필요
- "React architecture diagram" 등 검색 키워드로 유입 가능
- 초기 방문자에게 데모 역할도 수행

## DoD (Definition of Done)

- [ ] SH4-1: `src/routes/explore/+page.svelte` — 갤러리 목록 페이지
- [ ] SH4-2: 큐레이션된 인기 오픈소스 목록 (정적 JSON 또는 KV)
  - facebook/react, vuejs/vue, sveltejs/svelte, tailwindlabs/tailwindcss 등
- [ ] SH4-3: `src/routes/explore/[owner]/[repo]/+page.svelte` — 개별 프로젝트 페이지
- [ ] SH4-4: 각 페이지는 서버 측에서 OG 메타태그 + 구조화 데이터(Schema.org SoftwareApplication) 주입
- [ ] SH4-5: 갤러리 썸네일 — 다이어그램 스냅샷 이미지
- [ ] SH4-6: 필터/정렬 — 언어별, 인기순
- [ ] SH4-7: 검색 기능 (레포 이름)
- [ ] SH4-8: sitemap.xml 자동 생성에 explore 페이지 포함
- [ ] SH4-9: robots.txt에 /explore 허용

## 참고 사항
| 항목 | 위치 |
|------|------|
| SvelteKit 동적 라우트 | src/routes/explore/[owner]/[repo] |
| 공유 API | TASK-SH1 |
| 큐레이션 데이터 | static/explore-curated.json (신규) |
| SEO 전략 | Schema.org, OG, hreflang |

## 결정 필요 사항
- 큐레이션 목록 관리 방법 (JSON 파일 vs KV vs DB)
- 분석 결과 자동 갱신 주기 (수동 vs 주간 CI)
