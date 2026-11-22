---
task_category: seo
status: To-Do
---

# TASK-SEO1: 블로그 섹션 (/blog)

**상태**: To-Do
**우선순위**: P1
**요구사항 ID**: SEO1

## 목표 (Goal)
`/blog` 섹션을 추가하여 SEO 키워드 기반의 콘텐츠를 발행하고, 구글 검색으로부터 유기적 유입을 확보한다.

## 배경
- 현재 ropeman.dev는 SPA 랜딩 페이지 하나뿐 → 구글에 색인될 콘텐츠가 거의 없음
- "code visualization tool", "architecture diagram generator" 등 키워드로 검색 유입 가능
- 기술 블로그는 개발자 커뮤니티의 신뢰도도 높임

## DoD (Definition of Done)

- [ ] SEO1-1: `src/routes/blog/+page.svelte` — 블로그 목록 페이지
- [ ] SEO1-2: `src/routes/blog/[slug]/+page.svelte` — 개별 글 페이지
- [ ] SEO1-3: MDX 또는 frontmatter + Markdown 기반 콘텐츠
- [ ] SEO1-4: 정적 생성 (SvelteKit prerender)
- [ ] SEO1-5: 각 글마다 고유 title/description/OG 이미지
- [ ] SEO1-6: Schema.org Article 구조화 데이터
- [ ] SEO1-7: 초기 글 3-5개 작성
  - "React 프로젝트 구조를 5분 만에 이해하는 방법"
  - "오픈소스 기여 전 코드베이스 파악 가이드"
  - "Ropeman을 만들며 배운 것들 (개발 후기)"
  - "AI를 활용한 코드 아키텍처 분석"
- [ ] SEO1-8: RSS feed (`/blog/rss.xml`)
- [ ] SEO1-9: sitemap.xml에 블로그 글 포함
- [ ] SEO1-10: 내부 링크 — 블로그 → Ropeman 사용 CTA

## 참고 사항
| 항목 | 위치 |
|------|------|
| SvelteKit prerender | https://kit.svelte.dev/docs/page-options#prerender |
| MDX svelte | mdsvex 플러그인 |
| SEO 전략 | hreflang, robots.txt, sitemap.xml |
