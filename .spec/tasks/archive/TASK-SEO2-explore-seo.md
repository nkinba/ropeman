---
task_category: seo
status: To-Do
---

# TASK-SEO2: 공개 갤러리 SEO 강화

**상태**: To-Do
**우선순위**: P1
**요구사항 ID**: SEO2

## 목표 (Goal)
`/explore/{owner}/{repo}` 페이지를 정적 생성하여 구글 검색에 노출되도록 하고, 각 페이지에 구조화 데이터와 고유 메타태그를 주입한다.

## 배경
- TASK-S4에서 갤러리 자체는 구축됨
- 검색 엔진이 유효한 콘텐츠로 인식할 수 있도록 SEO 최적화 필요
- "react architecture diagram", "vue codebase overview" 같은 longtail 키워드 공략

## DoD (Definition of Done)

- [ ] SEO2-1: `/explore/[owner]/[repo]` 페이지 prerender 설정
- [ ] SEO2-2: 고유 title — "{프로젝트명} Architecture Diagram | Ropeman"
- [ ] SEO2-3: 고유 description — 도메인 수, 주요 도메인 이름, 파일 수 포함
- [ ] SEO2-4: Schema.org SoftwareSourceCode 또는 CreativeWork 구조화 데이터
- [ ] SEO2-5: OG 이미지 — 다이어그램 스냅샷 1200x630
- [ ] SEO2-6: 본문에 텍스트 콘텐츠 — 도메인별 설명 (AI 생성 텍스트)
- [ ] SEO2-7: 내부 링크 — 다른 갤러리 아이템, 블로그
- [ ] SEO2-8: sitemap.xml에 모든 갤러리 페이지 포함
- [ ] SEO2-9: Google Search Console 등록 + 색인 요청
- [ ] SEO2-10: 페이지 로딩 성능 최적화 (LCP < 2.5s, CLS < 0.1)

## 참고 사항
| 항목 | 위치 |
|------|------|
| TASK-S4 | 공개 갤러리 기본 |
| Schema.org | https://schema.org/SoftwareSourceCode |
| Google Search Console | https://search.google.com/search-console |
| Core Web Vitals | https://web.dev/vitals/ |
