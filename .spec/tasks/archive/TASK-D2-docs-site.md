---
task_category: docs
status: Done
---

# TASK-D2: 공식 문서 사이트 (/docs)

**상태**: Done
**우선순위**: —
**요구사항 ID**: D2

## 목표 (Goal)
SvelteKit 내장 라우트(`/docs`)에 mdsvex 기반의 공식 문서 사이트를 구축하여 사용자가 Ropeman의 사용법, AI 모드, 보안, FAQ, API 등을 체계적으로 학습할 수 있도록 한다.

## 배경
- 현재 사용자 도움말은 Help 모달(4탭) 하나뿐 — 깊이 있는 정보 제공 한계
- 신규 기능(GitHub URL, 공유 링크, CI 연동 등)이 추가될수록 별도 문서 페이지가 필요
- 검색 엔진 노출(SEO) 강화 — `ropeman.dev/docs/*` 페이지가 색인되어 유기적 유입 확보
- 별도 도메인/인프라 없이 기존 SvelteKit 프로젝트에 통합 (Svelte 공식 사이트 방식)

## 결정 사항 (ADR-0010)
**옵션 A: SvelteKit `/docs` 라우트 + mdsvex** 채택
- 옵션 B(Starlight 별도 도메인)는 디자인 불일치, 별도 배포 부담으로 기각
- Mintlify는 SaaS 락인 우려로 기각
- 같은 코드베이스 + 동일 디자인 시스템(Stitch) + 단일 배포 파이프라인의 이점

## DoD (Definition of Done)

### 인프라
- [x] D2-1: `mdsvex` + `rehype-slug` 플러그인 설치 + svelte.config.js 통합
- [x] D2-2: `src/routes/docs/[lang]/[...slug]/+page.svelte` 동적 라우트 + `entries()` prerender + `+layout.ts`에서 ssr=true override
- [x] D2-3: `src/content/docs/` 디렉토리 구조 (locale별 분리: ko/, en/)
- [x] D2-4: Markdown 파일 → 라우트 자동 매핑 (`docsService.ts` + `import.meta.glob` + frontmatter)
- [x] D2-5: sitemap.xml 라우트(`src/routes/sitemap.xml/+server.ts`)에 docs 페이지 자동 포함

### 레이아웃
- [x] D2-6: docs 전용 레이아웃 (`src/routes/docs/+layout.svelte`) — 좌측 사이드바, 본문, 우측 TOC, 자체 스크롤 컨테이너
- [x] D2-7: 사이드바 네비게이션 (`DocsSidebar.svelte`, `buildSidebar()`로 카테고리 자동 그룹화)
- [x] D2-8: 본문 영역 — mdsvex 컴파일된 Svelte 컴포넌트 동적 렌더링 + 풍부한 prose 스타일
- [x] D2-9: 우측 TOC (`DocsTOC.svelte`) — h2/h3 자동 추출 + scroll listener 기반 active 강조
- [x] D2-10: Prism 코드 하이라이팅 — mdsvex 기본 highlighter + 기존 syntax theme 재활용
- [x] D2-11: 다크/라이트 모드 지원 (themeStore 자동 연동)
- [x] D2-12: 모바일 반응형 — 사이드바 햄버거 토글 + backdrop

### 콘텐츠 (초기 문서)
- [x] D2-13: `getting-started.md` — 30초 만에 시작하기 (한/영, 14개 언어)
- [x] D2-14: `ai-modes.md` — Demo / API Key / Bridge / WebGPU 상세 비교 + 코드 구조 요약 크기 가이드
- [x] D2-15: `security.md` — 데이터 흐름, 모드별 전송 경로, 개인정보 처리 (내부 기술 스택 익명화)
- [x] D2-16: `faq.md` — HelpModal 4개 항목 + 9개 확장
- [x] D2-17: `keyboard-shortcuts.md` — 전체 단축키 표 (Mac/Windows 병기)
- [x] D2-18: `bridge-setup.md` — npx 우선 안내 + 옵션 + 트러블슈팅
- [x] D2-19: `troubleshooting.md` — 파싱/AI/캐시/브라우저 호환성, 자동 제외 안내
- [x] D2-20: `changelog.md` — 최근 5개 시점 사용자 시각 요약

### i18n
- [x] D2-21: 한국어/영어 별도 콘텐츠 디렉토리 (`docs/ko/`, `docs/en/`)
- [x] D2-22: 라우트 locale → i18nStore.locale 자동 동기화 + 언어 토글 시 동일 slug 유지
- [x] D2-23: hreflang ko/en/x-default 메타태그

### SEO
- [x] D2-24: 각 페이지 고유 title/description (frontmatter), `transformPageChunk`로 app.html 정적 title dedup
- [~] D2-25: OG 이미지 — 페이지별 OG 정적 fallback (자동 생성은 후속)
- [x] D2-26: Schema.org TechArticle JSON-LD
- [x] D2-27: robots.txt에 sitemap 명시

### 통합
- [x] D2-28: Header에 "Docs" 링크 추가 (menu_book 아이콘, app Header 스타일과 통일)
- [x] D2-29: HelpModal FAQ 답변에 "자세히 보기 →" docs 링크 추가 (4개 항목 → security/getting-started/troubleshooting)
- [x] D2-30: Dropzone 랜딩 푸터에 Docs 링크 추가

### 검색 (이월)
- [ ] D2-31: Algolia DocSearch 무료 신청 — 콘텐츠 누적 후 별도 진행

## 추가 처리 사항 (스프린트 중 발견)

- **다이어그램 노드 크기 일관성** — `SecondarySemanticNode` 컴포넌트 제거, 항상 `SemanticNode` 타입으로 렌더링하여 노드 클릭 시 엣지 단절 현상 해소.
- **Tier 1/Tier 2 구분 제거** — 실제 구현은 3단계 그라데이션이고, 사용자에게는 의미 없는 내부 카테고리이므로 14개 언어 한 묶음으로 통합. ko 누락 1건(Scala) 동시 수정.
- **Bridge 포트 통일** — docs의 8787/3939 → 9876 (`authStore.bridgePort` 기본값과 일치).
- **콘텐츠 보안 감사** — 16개 페이지 전체에서 내부 기술 스택(`web-tree-sitter`, `SvelteFlow`, `Cloudflare Workers`, `Cache API`, `IndexedDB`, `Orama`, `@mlc-ai/web-llm`), 내부 도메인(`demo.ropeman.dev`, `proxy.ropeman.dev`, `pages.dev`), 코드 식별자(`semanticStore`, `authStore`, `skeletonExtractor`), 개발 환경 URL(`localhost:5173`), 저장소 경로(`.spec/history/`) 0건 노출 확인.
- **DocsHeader 스타일 통일** — app `Header.svelte`와 동일한 height/배경/타이포그래피로 재작성.
- **Title duplication fix** — `app.html`의 정적 `<title>`과 `<svelte:head>` title 중복을 `hooks.server.ts`의 `transformPageChunk`로 deduplicate.

## 디렉토리 구조 예시

```
src/
  routes/
    docs/
      +layout.svelte         (사이드바 + TOC)
      +layout.ts             (load: 사이드바 트리)
      [...slug]/
        +page.svelte         (Markdown 렌더링)
        +page.ts             (slug → mdsvex 모듈 동적 import)

  content/
    docs/
      ko/
        getting-started.md
        ai-modes.md
        security.md
        faq.md
        keyboard-shortcuts.md
        bridge-setup.md
        troubleshooting.md
      en/
        getting-started.md
        ...
```

## 참고 사항
| 항목 | 위치/링크 |
|------|----------|
| mdsvex | https://mdsvex.pngwn.io/ |
| Svelte 공식 사이트 (참고 구현) | https://github.com/sveltejs/svelte/tree/main/sites/svelte.dev |
| 기존 디자인 시스템 | src/lib/styles/global.css (Stitch) |
| 코드 하이라이팅 | src/lib/services/syntaxThemeService.ts |
| 테마 스토어 | src/lib/stores/themeStore.svelte.ts |
| i18n 스토어 | src/lib/stores/i18nStore.svelte.ts |

## 결정 필요 사항
- 콘텐츠 작성 언어 — 한/영 동시 vs 한국어 우선 → 영어 후속
- TOC 표시 깊이 — h2까지 vs h2-h3
- Algolia DocSearch 신청 시점 — MVP 직후 vs 콘텐츠가 충분히 누적된 후
