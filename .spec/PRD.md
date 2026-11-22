# Ropeman — PRD (Living Document)

**최종 업데이트**: 2026-11-13

**버전**: 1.16.0

**상태**: 스프린트 2026-11-12-04 완료 — PR 9개(#71·#72·#74~#80): 2단계 Bridge 코드 전체와 1단계 완료 기준. T2-0 Bridge 시제품(Host 검사, file.read, 로컬 모드, ADR-23 Accepted), T2-1 `ropeman.json` 스키마 1.0(ADR-24), T2-2 Node 추출 코어(PASEO 6,171파일 6.5초), T2-3 결정론 검증기(변이 32/32), T1-12 PASEO 비교(graph.json은 보조 입력, A-10), T2-4 `ropeman serve` RPC(CLI 이름 붙이기, 프로세스 트리 종료), T2-5 뷰어 Bridge 모드(/bridge, 로컬 모드, 권한 안내, 옛 Bridge AI 트랙 삭제). 리뷰 0C/12W/32S. 남은 2단계: T2-6 SKILL.md, T2-7 설치·첫 사용 안내

---

## 1. 프로젝트 개요

Ropeman은 임의의 코드베이스를 브라우저에서 분석하여 **AI 기반 의미론적 아키텍처 다이어그램**으로 시각화하는 **Local-First 웹 애플리케이션**입니다.

**AI가 프로젝트의 역할과 구조를 분석하여 최상위 레벨의 의미론적 다이어그램을 생성**하고, 각 영역을 클릭하면 **동적으로 해당 영역의 하위 역할을 AI가 추가 분석**하는 재귀적 드릴다운 UX를 제공합니다.

### 핵심 가치

- **Semantic-First**: 메인 캔버스는 AI가 분석한 역할 기반 다이어그램 (파일 트리가 아님)
- **Recursive Drill-down**: 영역 클릭 → AI 추가 분석 → 하위 역할 다이어그램 동적 생성
- **Multi-Track AI**: Demo(무료) / API Key(BYOK) / Bridge(로컬) / WebGPU(브라우저 내장) 4가지 AI 모드
- **Zero Friction**: URL 접속 → 폴더 드롭 → AST 파싱 → AI 분석 → 다이어그램
- **Polyglot**: 단일 프로젝트 내 여러 프로그래밍 언어를 동시 분석
- **100% Local-First**: 소스 코드가 브라우저 밖으로 나가지 않음 (WASM 파싱, 스켈레톤만 전송)

---

## 2. 기술 스택

| 영역 | 기술 | 비고 |
|------|------|------|
| 프레임워크 | SvelteKit + Svelte 5 (runes) | adapter-cloudflare, SSR 없음 |
| 그래프 렌더링 | @xyflow/svelte (SvelteFlow) v1.5 | 노드/엣지 시각화 |
| AST 파싱 | web-tree-sitter (WASM) | Web Worker에서 13개 언어 파싱 |
| 그래프 레이아웃 | @dagrejs/dagre | 트리/계층 레이아웃 |
| 검색 | @orama/orama | 브라우저 내장 벡터/키워드 검색 |
| WebGPU AI | @mlc-ai/web-llm | 브라우저 내 소형모델 추론 (PoC) |
| Edge Proxy | Cloudflare Workers | ropeman-demo + ropeman-proxy |
| 테스트 | Vitest + Playwright | 단위 393개 + E2E |
| 빌드 | Vite v6 | HMR, pre-bundling |

---

## 3. 아키텍처 요약

> 상세 디렉토리 구조, 데이터 흐름, ADR → [`ARCH.md`](../docs/ARCH.md)

```
src/lib/
├── stores/       # Svelte 5 rune 싱글턴 (createXxxStore 패턴)
├── services/     # 순수 함수 / stateless 모듈 + aiAdapter
├── components/   # Svelte 5 컴포넌트 ($props 패턴)
├── workers/      # Web Worker (parserWorker, webllmWorker)
├── types/        # TypeScript 인터페이스
└── utils/        # 유틸리티 함수

edge-proxy/
├── src/          # Cloudflare Workers (demo, proxy, shared)
├── wrangler.demo.toml
└── wrangler.proxy.toml
```

---

## 4. 요구사항 ID 체계

| 접두사 | 의미 | 설명 |
|:---:|---|---|
| **V** | Vision | 핵심 비전 기능 |
| **F** | Feature | 기반/보조 기능 |
| **C** | Code | 코드 뷰어 관련 |
| **S** | Snippet | 코드 스니펫 즉시 분석 |
| **E** | Export | 분석 결과 내보내기 (Markdown / HTML / PDF / Notion 등) |
| **L** | Language | 프로그래밍 언어 확장 |
| **B** | Bridge | Bridge 서버 연동 (⚠️ `.spec/bug-report/B001~B0NN`의 `B`와 네임스페이스 분리 — 후자는 bug-report 파일 id) |
| **R** | Retrieval / Refactor | 검색 / 리팩토링 |
| **U** | UX | 사용자 경험 개선 |
| **M** | Mobile | 모바일/태블릿 반응형 지원 (Phase 1: read-only / Phase 2: 분석 쓰기) |
| **D** | Design | 디자인 시스템 / UI 아이덴티티 |
| **QA** | Quality Assurance | 유저 스토리 테스트 |
| **BUG** | Bug | 버그 수정 전용 태스크 (일회성 수정 작업, bug-report 문서와 교차 참조) |
| **ISS** | Issue | 이슈/인프라 이슈 |
| **CI** | CI/Quality | 지속적 통합 및 품질 |
| **G** | Git Host | GitHub/GitLab 등 원격 저장소 연동 |
| **SH** | Share | 분석 결과 공유 링크 |
| **SEO** | SEO | 검색 엔진 최적화 / 공개 페이지 |
| **INFRA** | Infrastructure | 스크립트/빌드 인프라 |
| **DEPLOY** | Deployment | 프로덕션 배포 / Cloudflare Pages 설정 |
| **AG** | Agent | `agent/` Python 서비스 — RAG·LangGraph 에이전트·Eval·MCP 서버 (2026-10 확장, [strategy](./strategy/2026-10-ai-agent-extension.md)) |

---

## 5. 구현 현황

> 각 태스크의 상세 DoD → [`tasks/`](./tasks/)
>
> **2026-11-11**: 기존 태스크 파일은 [`tasks/archive/`](./tasks/archive/)로 옮겼다. 남은 파일은 AG2·AG3이다. 우선순위가 "보관"인 행은 진행 대기열에서 빠진 태스크다. 새 작업 목록은 [`strategy/2026-11-11-pivot-init-analysis.md`](./strategy/2026-11-11-pivot-init-analysis.md) B절(작업 목록과 순서)이고, 그 작업은 태스크 파일 없이 B절 표에서 관리한다.

| 태스크 ID | 제목 | 상태 | 우선순위 |
|-----------|------|:----:|:--------:|
| [V1](./tasks/archive/TASK-V1-semantic-diagram.md) | AI 의미론적 다이어그램 | Done | — |
| [V2](./tasks/archive/TASK-V2-file-explorer.md) | File Explorer 사이드바 | Done | — |
| [F1](./tasks/archive/TASK-F1-project-loading.md) | 프로젝트 로딩 및 파싱 | Done | — |
| [F2](./tasks/archive/TASK-F2-ai-auth-chat.md) | AI 인증 및 채팅 | Done | — |
| [F3](./tasks/archive/TASK-F3-ui-ux-common.md) | UI/UX 공통 | Done | — |
| [F4](./tasks/archive/TASK-F4-caching.md) | 캐싱 | Done | — |
| [F5](./tasks/archive/TASK-F5-file-tree-graph.md) | 파일 트리 그래프 (Fallback) | Done | — |
| [C1](./tasks/archive/TASK-C1-code-viewer.md) | 코드 뷰어 및 구문 하이라이팅 | Done | — |
| [S1](./tasks/archive/TASK-S1-snippet-analysis.md) | 코드 스니펫 즉시 분석 | Done | — |
| [L1](./tasks/archive/TASK-L1-tier1-languages.md) | Tier 1 확장 언어 지원 | Done | — |
| [L2](./tasks/archive/TASK-L2-tier2-languages.md) | Tier 2 언어 추가 | Done | — |
| [L3](./tasks/archive/TASK-L3-agent-repos.md) | 에이전트 스킬·지침 저장소 읽기 — Markdown 개요, 포함 경로, .mjs·.cjs | Done | — |
| [B1](./tasks/archive/TASK-B1-Bridge-Server.md) | Bridge 서버 완성 | Done | — |
| [R1](./tasks/archive/TASK-R1-search-enhancement.md) | 검색 고도화 | Done | — |
| [U1](./tasks/archive/TASK-U1-ux-improvements.md) | UX 개선 | Done | — |
| [U2](./tasks/archive/TASK-U2-tabbed-workspace.md) | 탭 기반 워크스페이스 | Done | — |
| [U3](./tasks/archive/TASK-U3-split-pane.md) | 탭 분할 뷰 (Split Pane) | Done | — |
| [CI1](./tasks/archive/TASK-CI1-linting-formatting.md) | 린팅 및 포맷팅 | Done | — |
| [CI2](./tasks/archive/TASK-CI2-unit-testing.md) | 단위 테스트 | Done | — |
| [CI3](./tasks/archive/TASK-CI3-e2e-testing.md) | E2E 테스트 | Done | — |
| [CI4](./tasks/archive/TASK-CI4-ci-pipeline.md) | CI 파이프라인 | Done | — |
| [CI5](./tasks/archive/TASK-CI5-ci-integration-verify.md) | GitHub CI 통합 검증 | Done | — |
| [ISS001](./tasks/archive/TASK-ISS001-edge-proxy.md) | Cloudflare Edge 체험 데모 | Done | — |
| [ISS002](./tasks/archive/TASK-ISS002-webgpu-placeholder.md) | WebGPU 소형모델 PoC | In-Progress | 보관 |
| [ISS003](./tasks/archive/TASK-ISS003-a11y-labels.md) | a11y 라벨 연결 | Done | — |
| [U4](./tasks/archive/TASK-U4-error-ux.md) | AI 에러 메시지 UX 개선 | Done | — |
| [U5](./tasks/archive/TASK-U5-drilldown-cache.md) | 캐시된 노드 드릴다운 UX 개선 | Done | — |
| [QA1](./tasks/archive/TASK-QA1-user-story-testing.md) | 유저 스토리 기반 전체 테스트 | Done | — |
| [D1](./tasks/archive/TASK-D1-design-identity.md) | 디자인 아이덴티티 확립 | Done | — |
| [ISS004](./tasks/archive/TASK-ISS004-export-fix.md) | PNG/SVG Export 정상화 | Done | — |
| [ISS005](./tasks/archive/TASK-ISS005-byok-verify.md) | BYOK API Key 모드 검증 | Done | — |
| [B2](./tasks/archive/TASK-B2-bridge-verify.md) | Bridge 서버 동작 검증 + Gemini CLI | Done | — |
| [R2](./tasks/archive/TASK-R2-refactor-legacy.md) | 레거시 패턴 리팩토링 (AP-1~7) | Done | — |
| [U6](./tasks/archive/TASK-U6-tab-pane-ux.md) | 탭/패인 UX 개선 | Done | — |
| [ISS006](./tasks/archive/TASK-ISS006-proxy-domain.md) | Cloudflare Workers 커스텀 도메인 | Done | — |
| [DEPLOY-1](./tasks/archive/TASK-DEPLOY-1-production.md) | 최종 서비스 배포 | Done | — |
| [U7](./tasks/archive/TASK-U7-help-modal.md) | Help/Docs 모달 | Done | — |
| [U8](./tasks/archive/TASK-U8-onboarding-tour.md) | 온보딩 투어 | Done | — |
| [CI6](./tasks/archive/TASK-CI6-test-coverage.md) | 테스트 커버리지 보강 | Done | — |
| [U9](./tasks/archive/TASK-U9-tab-filename-case.md) | 탭 파일명 원본 표기 | Done | — |
| [U10](./tasks/archive/TASK-U10-editor-font-size.md) | 코드 에디터 폰트 크기 설정 | Done | — |
| [D2](./tasks/archive/TASK-D2-docs-site.md) | 공식 문서 사이트 (/docs) | Done | — |
| [G1](./tasks/archive/TASK-G1-github-url-input.md) | GitHub URL 입력 UI | Done | — |
| [G2](./tasks/archive/TASK-G2-github-api-loader.md) | GitHub API 레포 로더 | Done | — |
| [G3](./tasks/archive/TASK-G3-branch-commit-selector.md) | 브랜치/커밋 선택 지원 | To-Do | 보관 |
| [G4](./tasks/archive/TASK-G4-edge-github-proxy.md) | Edge Worker GitHub 프록시 + KV 캐시 (배포된 적 없어 2026-11-11 #35에서 삭제) | 삭제 | — |
| [G5](./tasks/archive/TASK-G5-file-limit-strategy.md) | 파일 로딩 제한 전략 개선 | Done | — |
| [G6](./tasks/archive/TASK-G6-gitlab-support.md) | GitLab 저장소 URL 지원 | To-Do | 보관 |
| [INFRA3](./tasks/archive/TASK-INFRA3-deploy-script-split.md) | 루트 deploy 스크립트 정정 + Pages/Workers 분리 | Done | — |
| [SH1](./tasks/archive/TASK-SH1-share-persistence.md) | 분석 결과 영속화 + 공유 slug | Done | — |
| [SH2](./tasks/archive/TASK-SH2-share-route.md) | 공유 URL 라우트 (/share/{slug}) | Done | — |
| [SH3](./tasks/archive/TASK-SH3-share-button.md) | 공유 버튼 UI + Docs/Help 반영 | Done | — |
| [SH4](./tasks/archive/TASK-SH4-public-gallery.md) | 공개 갤러리 (/explore) | Done | — |
| [E1](./tasks/archive/TASK-E1-markdown-export.md) | Markdown 내보내기 | Done | — |
| [E2](./tasks/archive/TASK-E2-html-export.md) | 독립 HTML 내보내기 | Done | — |
| [E3](./tasks/archive/TASK-E3-pdf-export.md) | PDF 내보내기 | Done | — |
| [E4](./tasks/archive/TASK-E4-notion-confluence-export.md) | Notion / Confluence 내보내기 | To-Do | 보관 |
| [INFRA2](./tasks/archive/TASK-INFRA2-bridge-npm-publish.md) | Bridge 서버 npm 퍼블리시 | Done | — |
| [CI-A1](./tasks/archive/TASK-CI-A1-github-action.md) | GitHub Action 퍼블리시 | To-Do | 보관 |
| [CI-A2](./tasks/archive/TASK-CI-A2-webhook.md) | GitHub Webhook 수신 | To-Do | 보관 |
| [SEO1](./tasks/archive/TASK-SEO1-blog-section.md) | 블로그 섹션 (/blog) | To-Do | 보관 |
| [SEO2](./tasks/archive/TASK-SEO2-explore-seo.md) | 공개 갤러리 SEO 강화 | To-Do | 보관 |
| [SEO3](./tasks/archive/TASK-SEO3-i18n-urls.md) | i18n URL 분리 | To-Do | 보관 |
| [BUG-github-scope-mismatch](./tasks/archive/TASK-BUG-github-scope-mismatch.md) | GitHub URL vs 로컬 folder open 분석 결과 불일치 | Done | — |
| [G7](./tasks/archive/TASK-G7-custom-skip-config.md) | 사용자 지정 skip 디렉토리 패턴 (단순 textarea MVP) | Done | — |
| [U11](./tasks/archive/TASK-U11-analysis-lifecycle.md) | 분석 생명주기 전역 관리 (취소/알림/라우트 유지) | Done | — |
| [U12](./tasks/archive/TASK-U12-sidebar-resize.md) | 사이드바 너비 드래그 리사이즈 | Done | — |
| [M1](./tasks/archive/TASK-M1-mobile-foundation.md) | 모바일 기반 정비 (viewport / breakpoint / safe-area / useBreakpoint) | Done | — |
| [M2](./tasks/archive/TASK-M2-mobile-modals.md) | 모달 9종 모바일 풀스크린 시트 + 키보드/scroll lock | Done | — |
| [M3](./tasks/archive/TASK-M3-canvas-tabbar-mobile.md) | 캔버스 터치 제스처 + TabBar 모바일 + DetailPanel bottom sheet | Done | — |
| [M4](./tasks/archive/TASK-M4-readonly-mobile-flows.md) | /explore /share /docs 모바일 골든 패스 + 데스크톱 안내 | Done | — |
| [F6](./tasks/archive/TASK-F6-chat-track-indicator.md) | ChatPopup 현재 AI 트랙(Demo/BYOK/Bridge/WebGPU) 표시기 | To-Do | 보관 |
| [F7](./tasks/archive/TASK-F7-prior-analysis-context.md) | AI 컨텍스트에 사전 분석 정보 주입 (캐싱된 시맨틱 레벨 → buildContext + 드릴다운 프롬프트) | To-Do | 보관 |
| [AG1](./tasks/archive/TASK-AG1-rag-baseline.md) | 코드 검색 baseline — agent/ FastAPI, 스켈레톤 청킹, BM25·pgvector·RRF, SWE-QA 95문항 W1 평가 | Done | — |
| [AG2](./tasks/TASK-AG2-agentic-rag-eval.md) | Agentic RAG(LangGraph) + LLM-as-a-Judge Eval (11/07 연기) | To-Do | P2 |
| [AG3](./tasks/TASK-AG3-mcp-server.md) | Ropeman MCP 서버 (툴 3+, Claude Code 연동) | To-Do | P2 |
| [AG4](./tasks/archive/TASK-AG4-observability-cost.md) | 관측·비용 측정 + 앱 질의 연결 + 배포 | To-Do | 보관 |
| [AG5](./tasks/archive/TASK-AG5-wrapup.md) | README·ADR·블로그 정리 | To-Do | 보관 |
| [DEPLOY-2](./tasks/archive/TASK-DEPLOY-2-production-recovery.md) | 운영 정상화 — Demo 무료 등급·폴백·실패 안내, pages.dev 리다이렉트, 모델 목록 동적 조회, 헬스 체크, 자동 배포 | Done | — |
| [BUG-new-project-github](./tasks/archive/TASK-BUG-new-project-github.md) | 분석 화면 New → 폴더 열기 + GitHub URL 모달 (잘못된 URL이면 열린 프로젝트 유지) | Done | — |
| [DS](./tasks/archive/TASK-DS-design-refine.md) | 디자인 다듬기 — 중립 팔레트·강조색 하나, 랜딩 접근성, 노드 카드·열기 버튼, 스냅샷 히어로, 갤러리 미리보기, 휴대폰 배치 | Done | — |
| [T0-1](./strategy/2026-11-11-pivot-init-analysis.md) | Bridge 인증 — 127.0.0.1 바인딩, Origin 허용 목록, 토큰(16자 이상, 파일 0600), `cli` 값 검증. npm 0.2.0 배포됨(0.1.0 deprecated) | Done | — |
| [P1-pstack](./strategy/2026-11-11-pivot-init-analysis.md) | pstack 도입 — 리뷰는 thermo-nuclear-review, 마무리 절차 자동화 (CLAUDE.md) | Done | — |
| [P4](./strategy/2026-11-11-pivot-init-analysis.md) | CI 단축 — E2E workers 4, 반응형 태그만 모바일·태블릿, headless shell 캐시·apt 제거, main push E2E 생략 (#37) | Done | — |
| [P3a](./strategy/2026-11-11-pivot-init-analysis.md) | 언어 기본값 영어 + 한국어 브라우저 감지 + 선택 저장, 주인은 settingsStore (#36) | Done | — |
| [P3b](./strategy/2026-11-11-pivot-init-analysis.md) | 남은 UI 문구를 번역 키로 (미번역 360 → 0), 안 쓰는 모달 2개 삭제 (#43) | Done | — |
| [P3c](./strategy/2026-11-11-pivot-init-analysis.md) | 언어별 slop 점검, 한국어 용어 통일, 영어 단수·복수(Intl.PluralRules), 한국어 규칙 ko-unslop 스킬 (#47) | Done | — |
| [P2a](./strategy/2026-11-11-pivot-init-analysis.md) | astryx 색 역할 토큰, 전역 포커스 링, 문자 그대로 색 120 → 0, 대비 미달 17 → 0, 가드 테스트 (#48) | Done | — |
| [P2b](./strategy/2026-11-11-pivot-init-analysis.md) | astryx 간격·반경·글자·움직임 척도 토큰, codemod 46개 파일 (#52). P2 ADR은 남음 | Done | — |
| [T0-2](./strategy/2026-11-11-pivot-init-analysis.md) | 상한을 우선순위 정렬 뒤로, 로컬·GitHub 공통 rankFiles/capFiles, cutFiles (#41) | Done | — |
| [T0-3](./strategy/2026-11-11-pivot-init-analysis.md) | 캐시 키 = 모델 + 시스템·사용자 프롬프트(뼈대 포함) SHA-256, 복원 경합 방지 (#42) | Done | — |
| [T0-4](./strategy/2026-11-11-pivot-init-analysis.md) | TSX 문법 tree-sitter-tsx.wasm (#40) | Done | — |
| [T0-5](./strategy/2026-11-11-pivot-init-analysis.md) | 뼈대 예산을 실제 보내는 문자열로 측정(compact JSON 하나), 분석 모달 크기·토큰·Demo/BYOK 경고, 모델별 입력 창 표 (#46) | Done | — |
| [T0-6](./strategy/2026-11-11-pivot-init-analysis.md) | 커버리지 목록 (파일마다 이유 하나, 상태 다섯), 드릴다운 예산, parse-failed 기록 (#50, #55) | Done | — |
| [T0-7](./strategy/2026-11-11-pivot-init-analysis.md) | 배정 불변식, 미분류 노드, 빈 역할 제거 (#39) | Done | — |
| [U3-github-worker](./strategy/2026-11-11-pivot-init-analysis.md) | 쓰지 않는 GitHub 프록시 워커 삭제 (#35) | Done | — |
| [TEST-hygiene](./strategy/2026-11-11-pivot-init-analysis.md) | 설정 테스트 반응형 태그, edge-proxy 워커 테스트 workerd + CI (#38) | Done | — |
| [FU-2026-11-11-02](./strategy/2026-11-11-pivot-init-analysis.md) | 후속: 빈 폴더 정리, readDirectoryRecursive 순수화, proxy 채팅·share·explore 워커 테스트, tests/smoke.mjs (#45, #49) | Done | — |
| [U16-docs](./strategy/2026-11-11-pivot-init-analysis.md) | 브리지 포트 9876 → 9800, bridge-setup·키 경로 문서를 코드에 맞춤, 브리지 0.2.1 (#51) | Done | — |
| [U18-build](./strategy/2026-11-11-pivot-init-analysis.md) | build 일시 실패(약 10%) 원인: web-llm 주석 → vite stripLiteral → V8 정규식 스택 넘침, worker 플러그인으로 수정 (#53) | Done | — |
| [U19-mobile-sidebar](./strategy/2026-11-11-pivot-init-analysis.md) | 휴대폰 닫힌 사이드바가 탭을 가로챔, 헤더가 아이콘 줄을 가림 (#54) | Done | — |
| [FU-2026-11-12-01](./strategy/2026-11-11-pivot-init-analysis.md) | 후속: 서랍 Escape·파일 선택, 태블릿 헤더, 분석 모달 포커스 가두기, 연결선 토큰, 예산 초과 표시 (#55) | Done | — |
| [T1-1](./strategy/2026-11-11-pivot-init-analysis.md) | 스켈레톤 v2 타입 — 브라우저 코드 지도 + 고정 v1 전송 형식, 줄 범위, 호출·import 바인딩, 관계 출처, ADR-21 (#56) | Done | — |
| [T1-2](./strategy/2026-11-11-pivot-init-analysis.md) | `.svelte`·`.vue` 스크립트 블록을 TS/JS로 파싱 (#57) | Done | — |
| [T1-4](./strategy/2026-11-11-pivot-init-analysis.md) | Dockerfile, Terraform, env 템플릿, Makefile 정규식 파서. 실제 값이 든 .env는 읽지 않고 커버리지에 `env-values` (#62) | Done | — |
| [T1-5](./strategy/2026-11-11-pivot-init-analysis.md) | 호출 추출과 줄 번호(문법 15개, refQueries), 워커 `tree.delete()` 누수 수정 (#63). 쓰는 곳은 T1-13 | Done | — |
| [T1-6](./strategy/2026-11-11-pivot-init-analysis.md) | import 해석기: 상대경로, `$lib`, tsconfig paths·extends·references, 워크스페이스 exports, `#x`, Python (#61) | Done | — |
| [T1-9](./strategy/2026-11-11-pivot-init-analysis.md) | 정답 그래프 픽스처 3개 저장소와 채점기, 기준선 게이트 (#59) | Done | — |
| [FU-2026-11-12-02](./strategy/2026-11-11-pivot-init-analysis.md) | 후속(U21): .vue inferLanguage, sfcScripts 선형, 모달 8개 포커스 가두기, 의미 연결선 토큰, 가드 글리프 필터 (#60) | Done | — |
| [CI-runner](./strategy/2026-11-11-pivot-init-analysis.md) | CI 러너 ubuntu-24.04 고정(26.04에서 Playwright 설치 실패), 캐시 키에 이미지 (#65) | Done | — |
| [CLAUDE-trim](./strategy/2026-11-11-pivot-init-analysis.md) | CLAUDE.md 10,305B → 5,083B, 스프린트·디자인 반영 절차를 sprint·design-import 스킬로 (#64) | Done | — |
| [T1-13](./strategy/2026-11-11-pivot-init-analysis.md) | 코드 지도를 분석 흐름에 잇기: parseFile이 refs 반환, collectResolverConfigs(상한 전 전체 목록), codeMapStore(astMap 동일성), 커버리지 import 줄, graphBuilder.ts 삭제 (#70) | Done | — |
| [T1-3](./strategy/2026-11-11-pivot-init-analysis.md) | YAML, TOML, JSON, Bash 문법: configOutline 표, 잠금 파일·데이터 JSON 건너뜀, 문법 WASM import 이름 바꾸기, 참조 값의 자격 증명 제거 (#69) | Done | — |
| [T1-10](./strategy/2026-11-11-pivot-init-analysis.md) | Graphify graph.json 어댑터: ast 층만, 트리에서 SymbolId, 한 줄 다중 대상을 이름별로 나눔, issues 이유 표 (#68) | Done | — |
| [FU-2026-11-12-03](./strategy/2026-11-11-pivot-init-analysis.md) | 후속(U22): P2 토큰 ADR-22, ci.yml 중복 svelte-kit sync 삭제, 파일 그래프 선 토큰, 픽스처 `new`도 호출 (#67) | Done | — |
| [auto-merge](./strategy/2026-11-11-pivot-init-analysis.md) | 단위 PR은 검증 뒤 `gh pr merge --auto --merge` (CLAUDE.md 작업 주기 7) (#71, 스프린트 2026-11-12-04) | Done | — |
| [T2-0](./strategy/2026-11-11-pivot-init-analysis.md) | Bridge 시제품: Host 검사, file.read(루트 밖·실제 .env·FIFO 거부), 로컬 모드 정적 서빙, ADR-23 Proposed (#72, 스프린트 2026-11-12-04) | Done | — |
| [T2-1](./strategy/2026-11-11-pivot-init-analysis.md) | `ropeman.json` 스키마 1.0(같은 메이저 안 마이너 허용, 모르는 필드 버림), ropeman.dev JSON 열기, ADR-24, ADR-23 Accepted (#75) | Done | — |
| [T2-2](./strategy/2026-11-11-pivot-init-analysis.md) | `packages/core` Node 추출 코어: 브라우저와 같은 결과, 상한 없음, 링크·`.env` 규칙, 계층 요약 (#74) | Done | — |
| [T2-3](./strategy/2026-11-11-pivot-init-analysis.md) | `verifyMap` 결정론 검증기: 배정·경로·근거, 근거 없는 INFERRED는 `unverified`, NFC, 변이 32/32 (#76) | Done | — |
| [T1-12](./strategy/2026-11-11-pivot-init-analysis.md) | PASEO 비교: Ropeman 추출 대 graph.json, 결론 graph.json은 보조(A-10), 30호출 1.14달러 (#77) | Done | — |
| [T2-4](./strategy/2026-11-11-pivot-init-analysis.md) | `ropeman serve` RPC: map.get·node.expand→node.named(검증·재시도·결정론 대체)·file.read·map.changed, CliRunner 프로세스 트리 종료 (#78) | Done | — |
| [T2-5](./strategy/2026-11-11-pivot-init-analysis.md) | 뷰어 Bridge 모드 `/bridge`: 드릴다운·원문 보기, 로컬 모드(외부 요청 0), 권한 안내 카드, 옛 Bridge AI 트랙·채팅 중계 삭제 (#79, #80) | Done | — |
| [T2-6·7](./strategy/2026-11-11-pivot-init-analysis.md) | SKILL.md(en/ko), 설치·첫 사용 안내와 랜딩 | To-Do | P0 |
| [T1-7·8·11](./strategy/2026-11-11-pivot-init-analysis.md) | 우선순위·커버리지 새 형식, 추론 관계 표시, Worker 풀 (2단계 뒤로 미룸) | To-Do | P2 |

---

## 6. 비기능 요구사항 (NFR)

| ID | 항목 | 기준 | 상태 |
|----|------|------|:----:|
| NFR-1 | 초기 번들 크기 | < 500KB gzipped (WASM 제외) | 확인 필요 |
| NFR-2 | 파싱 성능 | 1000 파일 프로젝트 파싱 < 30초 | 확인 필요 |
| NFR-3 | 브라우저 지원 | Chrome/Edge 최신 2버전 | Done |
| NFR-4 | 데이터 프라이버시 | 소스 코드 미전송 (코드 구조 요약만) | Done |
| NFR-5 | 접근성 (a11y) | 기본 키보드 네비게이션, ARIA 라벨 | Done |
| NFR-6 | 에러 복원 | API 실패 시 fallback + 에러 메시지 | Done |
| NFR-7 | 오프라인 지원 | AI 없이도 파일 트리 그래프 + 코드 뷰어 | Done |
| NFR-8 | 설정 영속성 | localStorage 기반 | Done |
| NFR-9 | 테스트 커버리지 | 핵심 서비스 80%+ | 진행 중 (648 tests) |

---

## 7. 우선순위 및 로드맵

### 이전 스프린트

**2026-11-12-04** (PR 9개, 작업마다 PR 하나)
```
✅ 환경  단위 PR 자동 병합 — 검증 뒤 gh pr merge --auto --merge (#71)
✅ T2-0  Bridge 시제품 — Host 검사, file.read(루트 밖·실제 .env·FIFO 거부), 로컬 모드 정적 서빙, ADR-23 (#72)
✅ T2-2  Node 추출 코어 packages/core — 브라우저와 같은 결과, PASEO 6,171파일 6.5초 (#74)
✅ T2-1  ropeman.json 스키마 1.0, JSON 열기, ADR-24, ADR-23 Accepted (#75)
✅ T2-3  결정론 검증기 verifyMap — 배정·경로·근거, 변이 32/32, PASEO 약 70ms (#76)
✅ T1-12 PASEO 비교 — graph.json은 보조 입력(A-10), 1단계 완료 (#77)
✅ T2-4  ropeman serve RPC — CLI 이름 붙이기·검증·재시도, 파일 감시, 프로세스 트리 종료 (#78)
✅ T2-5  뷰어 Bridge 모드 — /bridge, 로컬 모드, 원문 보기, 권한 안내, 옛 Bridge AI 트랙 삭제 (#79, #80)
✅ 리뷰 0C/12W/32S — FIFO가 스레드 풀을 막음, CLI 자식만 죽임, 옛 중계가 보호 밖, 토큰 저장 범위
```

### P0 — 현재 스프린트 (다음, 시작 전)

> 출처: [`strategy/2026-11-11-pivot-init-analysis.md`](./strategy/2026-11-11-pivot-init-analysis.md) B절 2단계. 끝나면 2단계 완료 기준(스킬 한 번으로 PASEO 지도, 브라우저별 확인)을 잰다.

```
T2-6   SKILL.md — serve 실행과 주소 열기, 단계별 이름 붙이기 → 검증 → 수정. 서브에이전트·훅·모델명에 기대지 않음, 셸 문자열 조립 없음, en/ko
T2-7   설치·첫 사용 안내와 랜딩 — 스킬 설치 → serve → 연결, 브라우저별 경로 (npm 배포는 사용자 확인)
```

### P1 — 다음 스프린트 후보

```
T3-1   사람 숫자: UA·Graphify·Ropeman이 첫 쓸모 있는 지도까지의 토큰과 시간
T3-2   에이전트 숫자: grep 에이전트 대 지도를 받은 에이전트, 짝 부트스트랩
FU-bridge2  Windows .env 이름 변형(Bridge·languageDetector), UTF-8 아닌 파일 해시, 증분 재추출, 최상위 이름·files: 노드 펼치기
```

### P2 — 이후 백로그

```
T1-7·8·11  우선순위·커버리지 새 형식, 추론 관계 표시, Worker 풀 (2단계 뒤로 미룸)
1~4단계  스켈레톤 v2·파서, 스킬, 측정, 확장 (전략 문서 B절)
AG2      Agentic RAG(LangGraph) + Judge
AG3      Ropeman MCP 서버
FU-bridge-it  브릿지 verifyClient 통합 테스트 (2026-11-11-01 리뷰 S3 후속)
FU-misc       Demo 300KB 기준 실측, 모델 입력 한도를 API에서 읽기, 한국어 문서 ko-unslop 약 157건
FU-map        파서에 TS 타입·const·Python 모듈 변수 심볼, export … from 보고, 호출 주인을 열로, refs 구조화 복제 비용 측정, 미스 이유를 Binding 타입으로
FU-ci         Playwright가 ubuntu 26.04를 지원하면 러너 고정 풀기
FU-map2       Python 데코레이터 메서드 심볼(buildClassSymbol), depends-on 선 대비, 프로젝트 전환 isLoading 경쟁, ?testDir= 숨김 폴더, 새 문법 브라우저 파싱 시간, PASEO 실제 브라우저 로드·메모리
```

---

## 8. 변경 이력

| 날짜         | 변경                                                                                                                                                               |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-13 | Sprint 2026-11-12-04 완료 — 작업마다 PR 하나(#71·#72·#74~#80, unit/* 브랜치), 검증자 thermo-nuclear-review(sonnet) 판정 후 자동 병합(#71부터 `gh pr merge --auto --merge`). T2-0: Bridge Host 검사, file.read(루트 밖·실제 .env·FIFO·장치 거부), serve --local 정적 서빙, ADR-23. T2-2: packages/core(walk·extract·cli), 브라우저와 같음 테스트, 폴더 링크 안 따라감·파일 링크는 루트 안·필터 통과·.env 아님일 때만, 읽을 때 재확인(PASEO 6,756 목록 · 6,171 지도 · 6.5초 · 974MB). T2-1: ropemanMap 타입·스키마 파서 1.0, semanticPalette, /open JSON 열기, ADR-24, ADR-23 Accepted. T2-3: verifyMap(파싱 먼저, 예외 없음, 근거 없는 INFERRED는 unverified, key-symbol-unknown·assignment-left-out·path-collision, NFC), 변이 32/32, PASEO 약 70ms. T1-12: PASEO 비교 문서·스크립트, claude-sonnet-5-5 30호출 1.14달러, 같은 기준에서 차이 없음 → graph.json 보조(A-10), --prereg·calledAt·규칙 해시. T2-4: serve RPC map.get·node.expand→node.named(verifyMap, 재시도 1회, 결정론 대체)·file.read·map.changed, CliRunner(동시 2, 프로세스 그룹 SIGTERM→SIGKILL, 종료 대기), claude·gemini 도구 끔(이름 붙이기 15.7초·5.3초, 위반 0). T2-5: /bridge·bridgeClient·bridgeStore·bridgeSession(토큰은 루프백에서만 저장), CodeViewer 원문 보기, bundle-viewer 외부 주소 0/82, bridgeAccess 권한 안내 카드, 옛 chat·analyze 중계와 앱 Bridge AI 트랙 삭제(분석 트랙은 Demo·BYOK). 리뷰 0C/12W/32S. unit 1,364. [history](./history/2026-11-12-04.md) |
| 2026-11-12 | Sprint 2026-11-12-03 완료 — 작업마다 PR 하나(#67~#70, unit/* 브랜치), 검증자 thermo-nuclear-review(sonnet) 판정 후 루트가 병합. T1-13: parseFile이 { symbols, refs } 반환, importResolver.collectResolverConfigs(상한 전 전체 목록, namedConfigs 따라가기, GitHub 20개씩), codeMapStore(build 한 번, astMap 동일성으로 무효화·늦은 빌드 버림), 커버리지 패널 import 해석 줄, graphBuilder.ts·--color-edge-contains 삭제, LLM 전송 바이트 그대로(PASEO 설정 0 → 40개, import 7,996개 중 프로젝트 파일 2,427 → 3,504, buildCodeMap 73ms, refs 7.3MB). T1-3: configOutline.ts — YAML(최상위 키, Kubernetes, 워크플로 job, Compose service), TOML, JSON 매니페스트, Bash(함수, source, 명령 refs), 종류 4개(key·table·job·service), lockfile·data-file 건너뜀, CI 폴더 기본 포함, 문법 WASM import 이름 바꾸기(alias-grammar-imports.mjs, NOTICE), 참조 값 reference()의 자격 증명 제거, 깊이 64(PASEO YAML 45·TOML 3·JSON 40·Bash 16, 비밀 누출 14 → 0). T1-10: graphifyAdapter.ts — ast 층만, 트리에서 SymbolId, 한 줄 다중 대상 이름별 분리(PASEO 232줄 원문 확인), 외부 slug는 unresolved, issues 이유 표, 파서 id 비교 테스트(54/54, ids 15/16)(PASEO 파일 1,305 · 심볼 17,317 · 호출 14,500). U22: ADR-22, ci.yml 중복 sync 삭제, 파일 그래프 선 토큰, 픽스처 규칙 4(new·컴포넌트 태그도 호출). 리뷰 0C/8W/10S, 수정 라운드 3. unit 1,104. 스프린트 2026-11-12-04 진행 중(#71 자동 병합, #72 T2-0). v1.15.0 |
| 2026-11-12 | Sprint 2026-11-12-02 완료 — 작업마다 PR 하나(#59~#65, unit/* 브랜치), 검증자 thermo-nuclear-review(sonnet) 판정 후 루트가 병합. T1-5: 문법 15개 호출 쿼리(refQueries.ts), RefSite와 줄을 담는 가장 안쪽 심볼, 동적 import()·클래스 상속, 쿼리 실패 시 refs: []로 심볼 유지, 워커 tree.delete()(약 1만 번 파싱 뒤 전부 실패하던 WASM 힙 누수, B010)(PASEO 호출 위치 .ts 404,435 · .tsx 39,711, 파싱 3.96초 → 5.34초 +35%). T1-6: importResolver.ts — 상대경로(.js → .ts 먼저), $lib·kit.alias, tsconfig paths·baseUrl·extends(다이아몬드)·references(파일마다 프로젝트), 워크스페이스 exports 조건·dist → 소스, #x imports, Python 소스 루트·네임스페이스 패키지·스크립트 폴더 옆 파일, barrel·__init__.py 재수출 따라가기, buildCodeMap(astMap, root, { refs, configs }), graphBuilder 죽은 해석기 삭제(PASEO 상대 10,159/10,204 · 별칭 5,911/5,922 · 워크스페이스 1,714/1,714, 이 저장소 $lib 433/436). T1-4: configParsers.ts — Dockerfile·Terraform·env 템플릿·Makefile, 설정 종류 8개, LINE_PARSERS, 실제 값이 든 .env는 어떤 로더도 열지 않고 커버리지 env-values, 템플릿은 대문자 키만(PASEO Dockerfile 2개 + .env.example 키 11개, 샌 값 0). T1-9: 정답 픽스처 3개 저장소(24/16/10개 파일, 관계 76/50/39), codeMapScore, 기준선 게이트(CI에서 갱신 금지)(호출 위치 재현율 0 → 1.0, imports_from P/R 1/1). U21: .vue inferLanguage, SFC 스캔 선형(악성 500KB 26초 → 밀리초), 모달 8개 focusTrap·data-autofocus, 의미 연결선 var(--color-edge-*), 글리프 가드. CLAUDE.md 10,305B → 5,083B(sprint·design-import 스킬). CI 러너 ubuntu-24.04(26.04에서 Playwright 설치 실패), 캐시 키 ImageOS·arch. 리뷰 2C/9W/23S, 라운드 10. 절차: 공유 refs/stash 사고 → git stash 금지. unit 1,059. v1.14.0 |
| 2026-11-12 | Sprint 2026-11-12-01 완료 — 작업마다 PR 하나(#45~#57, unit/* 브랜치), 검증자 thermo-nuclear-review(sonnet) 판정 후 루트가 병합. T0-5: 예산·모달·프롬프트가 같은 compact JSON 하나, 바깥 필드·쉼표 포함, generatedAt 삭제, 분석 모달 크기·토큰, Demo POST 본문 300KB·BYOK 모델별 입력 창 경고(requestBudget.ts, aiProviders 창 표)(PASEO 보낸 뼈대 464,300B → 249,195B, o200k 101,518 → 59,996). T0-6: 커버리지 모델(파일마다 이유 하나, 상태 다섯), buildCoverage, CoverageSummary, parseSkips, 드릴다운 예산(건너뛰고 채우기, exceedsBudget). P2a: astryx 색 역할 이름 전면 교체, 전역 :focus-visible 링, 문자 그대로 색 120 → 0, 대비 미달 17 → 0, tokens.test.ts 가드, 안 쓰는 노드 컴포넌트 3개 삭제, MIT 표기. P2b: 간격·반경·글자·굵기·그림자·움직임 토큰, codemod 46개 파일(1,383값), 그래프 노드는 px. P3c: Intl.PluralRules 단수·복수, ko-unslop 스킬, i18n 189/864값·README 다시 씀. T1-1: 스켈레톤 v2 코드 지도(codeMap.ts) + 고정 v1 전송 형식(toWireFile, 골든), Binding·RefSite·ModuleSite·EdgeEvidence, ADR-21. T1-2: sfcScripts로 .svelte·.vue 스크립트 블록(저장소 .svelte 0 → 50/50). 버그: build 약 10% 실패(web-llm 주석 → vite stripLiteral → V8 TooMuchRegExpCode, worker 플러그인, 0/30), 휴대폰 닫힌 사이드바 탭 가로챔·헤더가 아이콘 줄 가림, 앱 브리지 포트 9876 → 9800, parse-failed 기록(오탐 0/5,546). 후속: {tree, cut}·빈 폴더 정리, workerd 워커 테스트(12 → 30), smoke.mjs 삭제, prepare에 svelte-kit sync, 문서를 코드에 맞춤(bridge-setup, Gemini 직행), 브리지 0.2.1(배포는 사용자), 분석 모달 focusTrap, 서랍 Escape. 리뷰 0C/9W/16S, 수정 라운드 3. unit 940. v1.13.0 |
| 2026-11-11 | Sprint 2026-11-11-02 완료 — 작업마다 PR 하나(#35~#43, unit/* 브랜치), 검증자 thermo-nuclear-review(sonnet) 판정 후 루트가 병합. P4 CI 단축: E2E workers 4, 모바일·태블릿은 @responsive만(138 → 78회), headless shell 캐시·apt 제거, main push E2E 생략, web-tree-sitter 사전 번들(PR CI 3분 19초 → 약 2분, E2E 105초 → 52초). P3a 언어: 기본 영어, 한국어 브라우저 감지, settingsStore가 주인. P3b: UI 문구 약 200개 번역 키로, i18nStore.t·messages, 미번역 360 → 0, ConnectModal·OnboardingModal 삭제. T0-2: 정렬 뒤 상한, rankFiles·capFiles 공통, cutFiles(PASEO 패키지 1/11 → 11/11). T0-3: 캐시 키 SHA-256(모델·시스템·사용자 프롬프트), generatedAt 비움, v1 캐시 삭제, 복원 경합 방지·force. T0-4: tree-sitter-tsx.wasm(PASEO .tsx 오류 757 → 11/870). T0-7: 배정 불변식, 미분류 노드, 빈 역할 제거. GitHub 프록시 워커 삭제(G4, 배포된 적 없음), edge-proxy 워커 테스트 workerd + CI. 리뷰 0C/7W/15S, 수정 라운드 2. main 보호 규칙 rule-protect-main 활성화. @ropeman/bridge 0.2.0 배포, 0.1.0 deprecated. unit 831. v1.12.0 |
| 2026-11-11 | Sprint 2026-11-11-01 완료 — T0-1 Bridge 인증: 127.0.0.1에만 바인딩, Origin 허용 목록(ropeman.dev + 로컬 개발 서버, `--allow-origin`), 소켓 URL `?token=`(`--token` → `ROPEMAN_BRIDGE_TOKEN` → `~/.ropeman/bridge-token`), 클라이언트 `cli` 값 검증, 메시지 16MB 상한, 앱의 토큰 입력·저장, @ropeman/bridge 0.2.0(npm 배포 남음). P1 pstack: CLAUDE.md 리뷰를 thermo-nuclear-review로, 마무리 자동화. 리뷰 0C/3W/3S(기존 토큰 파일 0600, 16자 미만 거부, Origin 로그 이스케이프, localhost:5174, README 안내). 로드맵 출처를 피벗 분석 B절로 변경, 기존 태스크 파일 archive. unit 790. v1.11.0 |
| 2026-11-09 | Sprint 2026-11-10-01 완료 (KST 11-10) — L3 에이전트 저장소 읽기: markdownOutline(frontmatter name·description, H1~H6 중첩, 파일 링크 → import, 본문·울타리 코드·HTML 주석 제외, 줄 2,000자 상한), PathFilter(포함이 기본·사용자 제외·숨김·요약 제외 경로보다 우선, 이름/경로 항목, 경로 제외 지원), 에이전트 지침 위치 기본 포함, 설정창 포함 칸, .mjs·.cjs·.mts·.cts·.mdc, 일반 Markdown 우선순위 맨 뒤, 처음 화면 제외 목록 무시 버그. 리뷰 1C/5W/4S, AP-20, ADR-20. unit 773, E2E 123. v1.10.0 |
| 2026-11-09 | Sprint 2026-11-09-01 완료 — DS 디자인 다듬기: interfaces 리뷰 HIGH 7·MEDIUM 5·LOW 2 수정(대비, 라벨, 알림, 포커스, 동작 줄이기, 320px 넘침), 중립 회색 + 강조색 하나 + 유리·빛 제거 + 대문자 라벨 49곳, 로고 확인 창(ConfirmDialog), impeccable 비평 25/40 → 노드 카드·열기 버튼·멀리서 칩 숨김·실선 연결·상세 패널 i18n·실제 스냅샷 히어로(HeroIllustration 삭제)·갤러리 미리보기·대표 카드·한국어 설명·휴대폰 TB 배치와 아래 시트. 리뷰 2회 0C/4W/6S ×2, AP-19. DEPLOY-2 후속 demo Flash-Lite 우선(PR #30). unit 741, E2E 123. v1.9.0 |
| 2026-11-08 | Sprint 2026-11-08-01 완료 — BUG-new-project-github: 분석 화면 New가 폴더 선택만 열던 문제 → NewProjectModal(폴더 + GitHub URL, 모바일은 안내문), loadGitHubRepo beforeApply(트리 수락 후에만 기존 프로젝트 정리), githubLoadErrorKey 공유, E2E(모달·GitHub 불러오기·형식 오류·404). DEPLOY-2 후속: demo 모델별 대기 40초. 리뷰 1라운드 1C/6W/9S(직전 스프린트 소급): deploy job production 태그 기준 + 최신 main만 배포 + 토큰 단계 한정, 워커 테스트 12개 + 타입 검사 CI 편입, 무료 등급·BYOK 안내를 실제 화면으로(AP-17), 키 테스트 provider 고정·모델 목록 요청 순서, 모달 Escape·포커스, AI 오류 문구 i18n(AP-14), Gemini 기본 Flash. AP-17·AP-18 추가. unit 727, E2E 114. 디자인 조사 문서. v1.8.0 |
| 2026-11-08 | Sprint 2026-11-07-01 완료 — DEPLOY-2 운영 정상화. Cloudflare GraphQL(HTTP 31일, 일별 365일, 워커 90일, AI Gateway 62일, Web Analytics 184일)로 실사용 기준선 확보: 30일 Demo 성공 13·실패 38(10/23~ 402), BYOK 1회, 공유 0, 사람 방문 약 350회/5.5개월(×10 표본 추정), 대시보드 방문자 수치는 대부분 봇. 수정: Demo 무료 등급 키 + 모델 폴백 + 오류 코드만 반환 + DEMO_UNAVAILABLE 안내(ko/en) + 무료 등급 데이터 안내, pages.dev 클라이언트 리다이렉트(prerender가 hooks 우회), BYOK 모델 목록 동적 조회 + fault-test 제거 + OpenAI max_completion_tokens + 안내문 정정, 일일 헬스 체크, main 병합 시 자동 배포(운영이 04-22 배포본에 머물러 있었음). docs/ARCH·ADR 이동. Qdrant 작업 stash, AG2 P0 → P1(LangGraph 연기). unit 710 tests. 리뷰 생략(사용자 결정). B002에 사례 2건. v1.7.0 |
| 2026-10-28 | Sprint 2026-10-26-01 완료 — AG1: agent/ Python(FastAPI) RAG 서비스 신규(tree-sitter 스켈레톤 심볼 단위 청킹, BM25 메모리 색인 + pgvector 정확 코사인 + RRF k=60, Claude 구조화 출력 답변과 인용 번호 → 파일·심볼 매핑, REPOS_ROOT 경로 제한, psycopg_pool, 오류 타입 4종 → HTTP 400/404/422/502, 로컬 임베딩 기본·Gemini 선택). W1 평가: SWE-QA requests·flask 96문항(95 채점) 정답 파일 자동 추출 + 표본 10문항 검수, Recall@5 0.685/0.683/0.661(판정 보류), MRR@10 0.806/0.882/0.862, paired bootstrap 10k. pytest 44개. 리뷰 1라운드 (2C/7W/6S), 안티패턴 AP-15·AP-16. 구현·리뷰 수정 단일 커밋(사용자 결정). AG3 P0 → P1. v1.6.0 |
| 2026-10-14 | 우선순위 전환 — AI Agent 확장(AG1~AG5) 신설, ID 접두사 AG 추가, 기존 P0(F6·F7·M5+·G6) P1 이동. 맥락: strategy/2026-10-ai-agent-extension.md (버전 증가 없음, 스프린트 아님) |
| 2026-06-04 | Sprint 2026-06-02-01 CI 픽스 — /docs drawer 테스트가 dev 모드 hydration race로 CI에서 flaky → `.docs-sidebar.open` class 매칭 대신 `{#if sidebarOpen}`로 조건 렌더링되는 `.sidebar-backdrop` 가시성으로 신호 변경 + `waitForLoadState('networkidle')` 추가 |
| 2026-06-02 | Sprint 2026-06-02-01 완료 — M1 viewport-fit=cover + --bp-mobile/tablet/desktop + useBreakpoint() 헬퍼 + safe-area-inset(AnalysisStatus/Header/Sidebar), M2 모달 9종 풀스크린 시트(global rule with specificity 0,3,0) + ExploreDrilldownPromptDialog 별도 시트 + visualViewport --keyboard-inset CSS 변수 + 44px close, M3 SvelteFlow 터치 옵션 명시 + MiniMap compact 숨김 + Controls 44px + TabBar scrollIntoView/모바일 close 가시화 + DetailPanel 50dvh bottom sheet, M4 Dropzone 모바일 폴더 CTA 숨김 + mobileFolderHint/mobileGithubLead i18n(ko/en) + AnalyzeModal Bridge/WebGPU disabled. Playwright mobile-chromium(Pixel 5) + tablet-chromium(Galaxy Tab S9) 프로젝트 추가. unit 692 tests + Playwright 102 passed/15 skipped. 리뷰 1라운드 (0C/1W/2S). iOS Simulator 검증 deferred. F6/F7 신규 태스크 생성. v1.5.0 |
| 2026-04-20 | Sprint 2026-04-18-01 완료 — U12 사이드바 리사이즈(clamp 160~480, localStorage persist), G7 사용자 지정 skip 패턴(SettingsModal textarea + getEffectiveSkipDirs), U11 분석 lifecycle 전역화(AnalysisStatus 전역 마운트, pill 스태킹 + Sticky 그룹, 전 track AbortSignal 지원, Cancel 확인 모달 + "다시 묻지 않기", 완료 토스트, Browser Notification, beforeunload 경고). SPA 라우트 이동 시 분석 유지. $effect self-dep 토스트 버그 수정. 리뷰 2라운드 (1C/5W/3S + 0C/2W/2S). v1.4.0 |
| 2026-04-18 | Sprint 2026-04-17-01 완료 — BUG-github-scope-mismatch 해결 (SKIP_DIRS 공유 추출, githubLoader/buildFileTree skip 적용, skeleton filePriority prefix 정규화, sortFileTree 공유), Material Symbols 폰트 경량화, Payload Preview JSON 복사 버튼, 분석 중 dimming 제거. 신규 태스크 G7(skip 커스터마이징)/U11(분석 lifecycle)/U12(사이드바 리사이즈). v1.3.0 |
| 2026-04-16 | Sprint 2026-04-13-01 완료 — E1 Markdown / E2 HTML / E3 PDF 내보내기 (semanticSvgRenderer 신규), SH4 /explore 공개 갤러리 (Edge Worker + unlimited KV + 큐레이션 manifest + readOnly 스냅샷 모드 + ExploreDrilldownPromptDialog), Landing Hero Redesign v2 적용 (glass-panel 3노드 + dash-flow + pulse-glow + Specs Strip + prefers-reduced-motion), explore Worker Origin-optional CORS, dev `__uploadExplore` 헬퍼, edge label 침범 방지 (MIN_PATH_FOR_LABEL=80 + MAX_LABEL_CHARS=24 + title tooltip), security-audit 스킬 신규 (Phase 1~3 자동/에이전트/위협 시나리오), 안티패턴 AP-14 추가 (i18n 인라인 ternary), bridge timeout 5분 확장, PRD ID 체계 정리 (E/BUG/DEPLOY 등재), BUG-github-scope-mismatch 태스크 생성. v1.2.0 |
| 2026-04-13 | Sprint 2026-04-12-01 완료 — SH1/SH2/SH3 공유 링크 (Edge Worker + KV 14일 TTL + /share/[slug] 뷰어 + ShareDialog), G5 파일 로딩 제한 개선 (pathPriority 정렬 + 50MB), filePriority 유틸 추출, code-reviewer 스킬 재작성 + 리뷰 워크플로우 개선, 안티패턴 6개 추가 (AP-8~AP-13), CLAUDE.md 2커밋 분리 워크플로우 도입. v1.1.0 |
| 2026-04-12 | Sprint 2026-04-11-01 완료 — G1 GitHub URL 입력 UI, G2 GitHub API 레포 로더, G4 Edge Worker GitHub 프록시+KV, INFRA3 deploy 스크립트 정정, 다이어그램 탭/분할 버그 3건 수정, CodeViewer GitHub on-demand fetch, ANALYZE 파싱 진행률 표시, 영문 cta 버그 수정, G5 태스크 생성. **v1.0.0 (Major Release)** |
| 2026-04-09 | Sprint 2026-04-09-01 완료 — D2 공식 문서 사이트 (mdsvex + 한/영 16종 콘텐츠 + DocsHeader/Sidebar/TOC + sitemap.xml + Header/HelpModal/Dropzone 통합), AI 모드에 코드 구조 요약 크기 가이드 추가, Bridge 가이드 npx 우선 + 포트 9876 통일, troubleshooting 자동 제외 안내 + Cache API 식별자 익명화, Tier 1/2 구분 제거, SecondarySemanticNode 제거(노드 사이즈 일관성), 내부 기술 스택/도메인 0건 노출 감사. v0.21.0 |
| 2026-04-03 | Sprint 2026-04-01-01 완료 — U7 Help + U8 온보딩 + CI6 테스트 + U9 탭 표기 + U10 폰트설정 + Settings/아이콘/브레드크럼/FAQ UX 전면 개선 + 경로 매칭 버그 수정. v0.20.0 |
| 2026-03-31 | Sprint 2026-03-31-02 완료 — U6 탭/패인 UX + ISS006 커스텀 도메인 + DEPLOY-1 프로덕션 배포(ropeman.dev) + README + Web Analytics + 브레드크럼/단축키/스크롤 수정. MVP 완료. v0.19.0               |
| 2026-03-31 | Sprint 2026-03-31-01 완료 — D1-7 로딩 UX, ISS002-5 WebGPU 검증, 라이트테마 수정, 노드분화, 시맨틱 캐시 Cache API, Landing 리디자인, Multi-Track AI, 트랙 전환. v0.18.0                         |
| 2026-03-31 | Sprint 2026-03-30-02 완료 — D1-3~6 디자인 표준화 + Stitch 정본 전수 반영 + Material Symbols + Symbol Sidebar 토글. 테스트 395개. v0.17.0                                             |
| 2026-03-30 | Sprint 2026-03-30-01 완료 — D1 Stitch Obsidian Architect 디자인 정밀 적용 + 시맨틱 트리 반응성 수정. v0.16.0                                                                        |
| 2026-03-27 | Sprint 2026-03-27-01 완료 — D1 디자인 시스템 CSS 변수 체계 정리 + Obsidian Architect 팔레트 적용. v0.15.0                                                                           |
| 2026-03-26 | Sprint 2026-03-24-01 완료 — QA1 유저 스토리 테스트(12개 시나리오), WebGPU stack overflow 수정, 기능 명세서 작성. v0.14.0                                                                 |
| 2026-03-24 | Sprint 2026-03-20-02 완료 — U4 에러 UX, U5 캐시 드릴다운, ISS003 a11y, ISS002 다중모델+백그라운드DL+캐시감지. 테스트 393개. QA1/D1 태스크 생성. v0.13.0                                          |
| 2026-03-20 | Sprint 2026-03-20-01 완료 — R2 레거시 리팩토링(AP-1,2,4,6,7), ISS005 BYOK 검증(3 providers), B2 Bridge+Gemini CLI, OpenAI Provider+AI Gateway, 커스텀 모델 UI. 테스트 319개. v0.12.0 |
| 2026-03-19 | Sprint 2026-03-18-01 완료 — AP-3 aiAdapter 추출, 테스트 296개(+40), code-reviewer/generate-tests 스킬 구축, R2 태스크 생성. v0.11.0                                               |
| 2026-03-18 | Sprint 2026-03-16-01 완료 — ISS001 Edge Worker 분리 + AnalyzeModal 통합 + Demo 검증. ISS002 코드 완료(테스트 이월). JSON 파싱 강화. Bug report 체계 구축. v0.10.0                         |
| 2026-03-13 | Sprint 2026-03-13-02 완료 — U3 탭 분할 뷰 + ISS004 Export 정상화. v0.9.0                                                                                                  |
| 2026-03-13 | Sprint 2026-03-13-01 완료 — U2 추가 개선                                                                                                                               |
| 2026-03-12 | Sprint 2026-03-12-02 완료 — U2 탭 기반 워크스페이스                                                                                                                         |
| 2026-03-12 | Sprint 2026-03-12-01 완료 — U1 UX 개선. JSON repair 강화                                                                                                               |
| 2026-03-04 | Sprint 2026-03-04-02 완료 — CI5 GitHub CI 통합 검증                                                                                                                    |
| 2026-03-04 | Sprint 2026-03-04-01 완료 — CI3 E2E, CI2-4 스토어 테스트, L2 Tier 2 언어. v0.7.0                                                                                           |
| 2026-03-03 | Sprint #2 완료 — B1 Bridge, R1 검색 고도화                                                                                                                              |
| 2026-03-03 | PRD v0.6.0 — CI1, CI2, S1, L1 완료                                                                                                                                 |
| 2026-03-03 | SDD 재구성 — PRD/ARCH/tasks 분리                                                                                                                                      |
