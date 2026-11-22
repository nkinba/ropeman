# CodeViz Migration — Agent Team 병렬 개발 기록

**날짜**: 2026-02-24
**목표**: microgpt-viz (단일 파일 전용 시각화 도구) → CodeViz (범용 코드베이스 시각화 도구) 전환
**방식**: Claude Code Agent Teams (tmux 백엔드, 4 에이전트 병렬)

---

## 타임라인 요약

```
06:51  Team Lead — Phase 0 시작 (SvelteKit 마이그레이션)
06:53  Team Lead — Phase 0 완료, 팀 생성, 4 에이전트 동시 스폰
06:56  fs-parser — Task #1 완료 보고 → shutdown
06:57  ai-cache — Task #3 완료 보고 → shutdown
06:57  graph-zui — Task #2 완료 보고 → shutdown
06:58  ui-polish — Task #4 완료 보고 → shutdown
06:58  Team Lead — 빌드 검증, 경고 수정, 팀 해산
```

총 소요 시간: 약 7분 (Phase 0 포함)

---

## Phase 0: SvelteKit 마이그레이션 (Team Lead)

Team Lead가 직접 수행. 모든 에이전트의 기반이 되는 스캐폴딩.

### 작업 내용
1. **Bun 설치** (`v1.3.9`)
2. **package.json 갱신** — `codeviz`로 리네임, SvelteKit + 신규 의존성 추가
   - `@sveltejs/kit`, `@sveltejs/adapter-static`, `@xyflow/svelte`, `@orama/orama`, `web-tree-sitter`, `@dagrejs/dagre`
3. **SvelteKit 구조 생성**
   - `svelte.config.js` → adapter-static (fallback: 'index.html')
   - `vite.config.js` → sveltekit 플러그인
   - `src/app.html`, `src/routes/+layout.svelte`, `src/routes/+layout.ts` (SPA 모드)
   - `src/routes/+page.svelte` (메인 페이지)
4. **공유 타입 정의** — `src/lib/types/` (fileTree.ts, ast.ts, graph.ts)
5. **공유 스토어 생성** — `src/lib/stores/` (projectStore, graphStore, selectionStore, settingsStore)
6. **기존 코드 이전** — stores, styles, components를 `src/lib/`로 복사 후 import 경로 수정
7. **i18nStore 범용화** — microGPT 전용 번역 제거, CodeViz 범용 번역으로 교체
8. **chatStore 갱신** — `relatedSections` → `relatedNodes`
9. **구 파일 삭제** — sections.json, microgpt.py, context.md, ArchitectureDiagram, CodeViewer, CodeSection, ExplanationPanel, sectionStore, searchService, api/, docker-compose.yml, .env 등
10. **빌드 검증** — `bun install` + `bun run build` 성공

### 삭제된 파일
- `index.html`, `src/main.ts`, `src/App.svelte`, `src/types.ts`
- `src/data/` (sections.json, microgpt.py, context.md)
- `src/components/` (ArchitectureDiagram, CodeViewer, CodeSection, ExplanationPanel)
- `src/stores/sectionStore.ts`, `src/services/searchService.ts`
- `api/`, `docker-compose.yml`, `.env`, `.env.example`, `microgpt.py`

---

## Phase 1-A: File System & AST 파싱 (fs-parser 에이전트)

**Task #1** | 담당 파일: fileSystemService, parserWorker, parserService, Dropzone

### 구현 내용

#### `src/lib/services/fileSystemService.ts`
- `openDirectory()` — `showDirectoryPicker()` 호출 (read 모드)
- `readDirectoryRecursive()` — 재귀 순회, node_modules/.git/dist/build/__pycache__/.svelte-kit 및 hidden 파일 스킵, 디렉토리 우선 + 알파벳 정렬
- `readFileContent()` — FileSystemFileHandle에서 텍스트 읽기
- `handleFallbackInput()` — 비Chromium 브라우저용 `<input webkitdirectory>` FileList → FileNode 변환

#### `src/lib/workers/parserWorker.ts`
- Web Worker, `web-tree-sitter` WASM 사용
- `init` 메시지: Parser 초기화, `/tree-sitter.wasm` 로드
- `parse` 메시지: 언어별 grammar WASM lazy-load, AST 파싱
- **Python 추출**: function_definition, class_definition, import_statement, import_from_statement, decorated_definition
- **JS/TS 추출**: function_declaration, arrow_function (top-level/exported), class_declaration, method_definition, import_statement, export_statement

#### `src/lib/services/parserService.ts`
- Worker 생성/관리
- `parseFile()` — Worker에 전송, Promise<ASTSymbol[]> 반환
- `parseAllFiles()` — 지원 언어 파일 순회, projectStore.astMap 및 parsingProgress 업데이트
- `destroy()` — Worker 종료 및 정리

#### `src/lib/components/Dropzone.svelte` (업데이트)
- `handleOpenDirectory()` → fileSystemService 연결
- `handleDrop()` → DataTransferItem에서 디렉토리 핸들 추출
- 로딩 스피너 + 파싱 진행률 표시 (X / Y files)
- 비Chromium 폴백 `<input webkitdirectory>`
- 에러 메시지 표시

#### WASM 파일 다운로드 (`static/`)
- `tree-sitter.wasm` (191KB)
- `tree-sitter-python.wasm` (458KB)
- `tree-sitter-javascript.wasm` (359KB)
- `tree-sitter-typescript.wasm` (1.4MB)

---

## Phase 1-B → 2-D: Graph 모델 & ZUI Canvas (graph-zui 에이전트)

**Task #2** | 담당 파일: graphBuilder, ZUICanvas, 커스텀 노드, graphStore, selectionStore

### 구현 내용

#### `src/lib/services/graphBuilder.ts`
- `buildGraph(fileTree, astMap)` → `{ nodes: GraphNode[], edges: GraphEdge[] }`
- 디렉토리 → 파일 → 심볼 계층을 parentId로 연결
- `contains` 엣지 (부모→자식), `imports` 엣지 (import 경로 해석)
- `@dagrejs/dagre`로 TB(Top-Bottom) 자동 레이아웃
- `toFlowNodes()`, `toFlowEdges()`, `getVisibleNodeIds()` 헬퍼 함수

#### `src/lib/components/ZUICanvas.svelte`
- `@xyflow/svelte` (SvelteFlow) 래퍼
- `$effect`로 projectStore 변경 감시 → 그래프 자동 재빌드
- 3개 커스텀 노드 타입 등록 (directory, file, symbol)
- **줌 레벨 렌더링**:
  - Level 1 (zoom < 0.5): 디렉토리만
  - Level 2 (0.5 ≤ zoom < 1.5): 디렉토리 + 파일
  - Level 3 (zoom ≥ 1.5): 전체 (심볼 포함)
- 더블클릭 → expand/collapse + 자식 노드 표시
- 클릭 → selectionStore.select()
- MiniMap, Controls, Background(dots) 포함

#### `src/lib/components/nodes/DirectoryNode.svelte`
- 폴더 아이콘 + 이름 + 자식 수 배지
- 노란색 계열 스타일링

#### `src/lib/components/nodes/FileNode.svelte`
- 파일 아이콘 + 파일명 + 언어 배지 (Python=초록, JS=노랑, TS=파랑, Svelte=주황)
- 심볼 수 표시

#### `src/lib/components/nodes/SymbolNode.svelte`
- 종류 아이콘 (fn/C/m) + 이름 (monospace) + 라인 범위 (L12-L45)
- 종류별 색상 코딩

#### `src/lib/stores/graphStore.ts` (업데이트)
- `expandedIds` Set 추가
- `toggleExpanded()`, `expand()`, `collapse()` 메서드

#### `src/lib/stores/selectionStore.ts` (업데이트)
- `select()`: parentId 체인을 따라가며 breadcrumb 배열 빌드

---

## Phase 1-C → 3-F,G: AI 서비스, 캐시, 설정 (ai-cache 에이전트)

**Task #3** | 담당 파일: embeddingService, cacheService, SettingsModal, aiService, contextBuilder, ChatPopup, ChatMessage

### 구현 내용

#### `src/lib/services/embeddingService.ts` (신규)
- `getEmbedding(text)` → Gemini text-embedding-004 API 호출
- settingsStore.geminiApiKey 사용
- 768차원 임베딩 벡터 반환, 실패 시 null

#### `src/lib/services/cacheService.ts` (완전 재작성)
- `@orama/orama` 기반 브라우저 벡터 DB
- localStorage를 통한 IndexedDB 영속화
- `initCache()` — Orama DB 생성/복원
- `searchCache(query, embedding)` — 벡터 유사도 검색, threshold 0.9
- `addToCache(nodeId, query, response, code, embedding)` — LRU (최대 500건)
- `clearCache()`, `getCacheSize()`, `persistCache()`

#### `src/lib/components/SettingsModal.svelte` (신규)
- API 키 입력 (type=password, 마스킹)
- "Test Key" 버튼 → Gemini API 테스트 요청
- 캐시 토글 스위치
- 언어 선택 (ko/en)
- "Clear All Data" 버튼
- 캐시 크기 표시
- 모달 오버레이 (backdrop + 중앙 카드 + 닫기 버튼)

#### `src/lib/services/aiService.ts` (업데이트)
- API 호출 전 캐시 조회 (embeddingService로 쿼리 임베딩 → cacheService에서 검색)
- API 응답 후 캐시 저장
- `AIResponse`에 `fromCache` 플래그 추가
- `settingsStore.cacheEnabled` 플래그 존중

#### `src/lib/utils/contextBuilder.ts` (업데이트)
- 노드 ID, 언어, 부모 컨텍스트 포함
- 같은 파일의 형제 심볼 목록 (projectStore.astMap에서 조회)
- AI가 관련 노드를 ID로 참조하도록 지시

#### `src/lib/components/ChatPopup.svelte` (업데이트)
- API 키 미설정 시 경고 배너 (Settings 링크 포함)
- 캐시 히트 시 "cached" 배지 표시
- `onsettings` prop 추가

#### `src/lib/components/ChatMessage.svelte` (업데이트)
- `marked` 라이브러리로 풀 마크다운 렌더링 (기존 정규식 대체)
- relatedNodes 클릭 시 `codeviz:navigate-node` 커스텀 이벤트 발행

---

## Phase 2-E → 4: UI 폴리싱 (ui-polish 에이전트)

**Task #4** | 담당 파일: CodePanel, NodeDetailPanel, Breadcrumb, Header, LoadingOverlay, ErrorBanner, +page.svelte, global.css

### 구현 내용

#### `src/lib/components/CodePanel.svelte` (신규)
- Prism.js 기반 구문 하이라이팅
- 라인 번호 표시
- lineStart-lineEnd 하이라이트 + 자동 스크롤
- VS Code 스타일 다크 테마 토큰 색상

#### `src/lib/components/NodeDetailPanel.svelte` (완전 재작성)
- 종류 배지 + 아이콘 + 노드 이름
- 파일 경로 표시
- CodePanel 통합 (코드 + 하이라이팅)
- 메타데이터 그리드 (언어, 라인 범위, 자식 수, 부모, ID)
- 슬라이드인 애니메이션

#### `src/lib/components/Breadcrumb.svelte` (신규)
- selectionStore.breadcrumb 읽기
- 종류별 아이콘 + 라벨
- 클릭 → 해당 레벨로 네비게이션
- ">" 구분자

#### `src/lib/components/Header.svelte` (업데이트)
- Breadcrumb 컴포넌트 통합 (프로젝트 로드 시)
- "New Project" 버튼 (모든 스토어 리셋)
- Settings 버튼 → `onsettings` prop으로 외부 연결

#### `src/lib/styles/global.css` (업데이트)
- 노드 종류별 CSS 변수 추가: --color-directory, --color-file, --color-function, --color-class, --color-method, --color-import
- 라이트/다크 테마 모두 지원

#### `src/lib/components/LoadingOverlay.svelte` (신규)
- 전체 화면 오버레이
- 스피너 + 프로젝트명 + 프로그레스 바 + 퍼센티지

#### `src/lib/components/ErrorBanner.svelte` (신규)
- error/warning/info 타입별 색상
- 자동 닫힘 (non-error는 5초 후)
- 수동 닫기 버튼

#### `src/routes/+page.svelte` (업데이트)
- LoadingOverlay 통합
- NodeDetailPanel → selectionStore.selectedNode 연동
- SettingsModal lazy-import (`import()`)
- 키보드 단축키: Esc → settings 닫기 → selection 해제
- 패널 슬라이드 애니메이션

---

## 에이전트 간 소통 흐름

### 인터페이스 계약 (파일 소유권 기반 충돌 방지)
에이전트들은 **공유 타입 및 스토어를 읽기 전용으로 참조**하고, 각자 담당 파일만 수정하는 방식으로 충돌을 방지했습니다.

```
fs-parser  →  projectStore.fileTree, projectStore.astMap  →  graph-zui
graph-zui  →  selectionStore.selectedNode                 →  ai-cache, ui-polish
ai-cache   →  settingsStore, cacheService                 →  ChatPopup (onsettings prop)
ui-polish  →  +page.svelte (통합)                         →  모든 컴포넌트 연결
```

### 소통 프로세스
1. **Team Lead → 에이전트**: 스폰 시 상세 프롬프트로 담당 범위, 타입 정의, 인터페이스 계약 전달
2. **에이전트 → Team Lead**: 완료 보고 메시지 (구현 내용 + 빌드 통과 여부)
3. **Team Lead → 에이전트**: 완료 확인 후 shutdown_request
4. **에이전트 → Team Lead**: shutdown_approved

### 의존성 해결
- ui-polish의 `+page.svelte`에서 ai-cache의 `SettingsModal`을 동적 `import()`로 로딩하여, 두 에이전트가 동시에 작업해도 빌드 에러 없음
- ChatPopup에 `onsettings` prop 추가로 Header ↔ SettingsModal 간 느슨한 연결

---

## 빌드 결과

### 최종 빌드 (`bun run build`)
- SSR 번들: 359 모듈 변환
- 클라이언트 번들: 619 모듈 변환, 975ms
- 서버 번들: 1.93s
- 정적 파일 출력: `build/` 디렉토리
- **경고**: a11y 라벨 (SettingsModal), 외부 모듈 externalize (web-tree-sitter) — 모두 비치명적

### 파일 구조 (40개 소스 파일)
```
src/
├── app.html
├── routes/
│   ├── +layout.svelte
│   ├── +layout.ts
│   └── +page.svelte
└── lib/
    ├── components/        (13개)
    │   ├── Breadcrumb, ChatMessage, ChatPopup, CodePanel
    │   ├── Dropzone, ErrorBanner, Header, LoadingOverlay
    │   ├── NodeDetailPanel, SettingsModal, Tooltip, ZUICanvas
    │   └── nodes/ (DirectoryNode, FileNode, SymbolNode)
    ├── services/          (6개)
    │   ├── aiService, cacheService, embeddingService
    │   ├── fileSystemService, graphBuilder, parserService
    ├── stores/            (7개)
    │   ├── chatStore, graphStore, i18nStore, projectStore
    │   ├── selectionStore, settingsStore, themeStore
    ├── styles/            (3개) — global.css, chat.css, code.css
    ├── types/             (3개) — ast.ts, fileTree.ts, graph.ts
    ├── utils/             (2개) — contextBuilder.ts, languageDetector.ts
    └── workers/           (1개) — parserWorker.ts
```
