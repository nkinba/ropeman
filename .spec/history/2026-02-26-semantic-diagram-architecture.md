# Semantic Diagram 중심 아키텍처 전환 구현

**날짜**: 2026-02-26
**목표**: 파일 트리 그래프 대신 AI가 분석한 의미론적 역할 기반 다이어그램을 메인 캔버스로 전환, 재귀적 드릴다운과 File Explorer 사이드바 추가

## 변경 사항

### Phase 1: 데이터 모델 + 시맨틱 캔버스 기초

#### `src/lib/types/semantic.ts` (신규)
- `SemanticNode` 인터페이스: id, label, description, color, filePaths, keySymbols, parentId, depth, fileCount
- `SemanticEdge` 인터페이스: id, source, target, label, type (depends_on/calls/extends/uses)
- `SemanticLevel` 인터페이스: parentId, nodes, edges, breadcrumbLabel

#### `src/lib/stores/semanticStore.svelte.ts` (신규)
- Svelte 5 rune 싱글턴 패턴 (architectureStore와 동일)
- 상태: `currentLevel`, `drilldownPath`, `viewMode` ('semantic'|'filetree'), `isAnalyzing`, `cache` (Map), `selectedSemanticNode`
- derived getter: `highlightedFilePaths` — 선택된 시맨틱 노드의 filePaths 반환
- 메서드: `drillDown(node)` — 캐시 확인 후 boolean 반환 (true=캐시 히트, false=AI 호출 필요)
- 메서드: `drillUp()`, `goToLevel(index)`, `findSemanticNodeForFile(filePath)`, `clear()`
- 캐시 키: `'__root__'` (최상위), 노드 ID (드릴다운 레벨)

#### `src/lib/services/semanticGraphBuilder.ts` (신규)
- `toSemanticFlowNodes(level)` — dagre LR 레이아웃 (nodesep:80, ranksep:120), 280x160px 노드
- `toSemanticFlowEdges(level)` — smoothstep 엣지, 타입별 색상 (depends_on: slate, calls: blue, extends: purple, uses: green)

#### `src/lib/components/nodes/SemanticNode.svelte` (신규)
- 280x160 라운드 박스, 색상 배경 (color+15% opacity), 색상 보더
- 헤더: 라벨 + 파일 수 뱃지
- 설명 텍스트 (2줄 clamp)
- 핵심 심볼 태그 (최대 4개 + "+N" 표시)
- 드릴다운 힌트 아이콘 (▶, hover시 opacity 증가)
- `highlighted` 클래스: 파란색 글로우 효과
- Left/Right Handle (LR 레이아웃)

#### `src/lib/components/ZUICanvas.svelte` (수정)
- `nodeTypes`에 `semanticNode: SemanticNodeComponent` 추가
- Effect 1a 신규: `viewMode === 'semantic'`일 때 `currentLevel`에서 flowNodes/flowEdges 생성, `selectedSemanticNode` 기반 하이라이트
- Effect 1b: 기존 Effect 1을 `viewMode !== 'semantic'` 가드 추가
- Effect 2, 3: `viewMode === 'semantic'` 시 early return 가드 추가
- `handleNodeClick`: semanticNode 타입 분기 → `semanticStore.selectedSemanticNode` 설정
- `handleNodeDblClick`: semanticNode 타입 분기 → `drillDown()` 호출, 캐시 미스 시 `analyzeDrilldown()` 트리거
- `handlePaneClick`: `semanticStore.selectedSemanticNode = null` 추가
- 분석 중 스피너 오버레이 (`.analyzing-overlay`) 추가

### Phase 2: AI 분석 연동

#### `src/lib/services/semanticAnalysisService.ts` (신규)
- `analyzeTopLevel()` — 전체 프로젝트 스켈레톤으로 3-7개 시맨틱 역할 분석
- `analyzeDrilldown(parentNode)` — 부모 노드의 filePaths로 서브 스켈레톤 추출 후 내부 하위 역할 분석
- `callAI()` — `authStore.activeTrack` 기반 라우팅 (bridge/byok), architectureService.ts 패턴 재사용
- `callGemini()` — Gemini 2.5 Flash Lite API 호출
- `parseSemanticLevel()` — JSON 추출, 역할 ID에 `sem:` 프리픽스, 엣지 type 유효성 검증, `SEMANTIC_COLORS` 8색 순환 배정
- 시스템 프롬프트: 역할 기반 분석 (TOP_LEVEL), 도메인 내부 하위 역할 분석 (DRILLDOWN)

#### `src/lib/services/skeletonExtractor.ts` (수정)
- `extractSubSkeleton(filePaths, fileTree, astMap)` 함수 추가 — 지정된 파일 경로만으로 SkeletonPayload 생성

#### `src/lib/components/Header.svelte` (수정)
- `semanticStore` import 및 `hasSemanticData` derived 추가
- `toggleViewMode()` 함수 — semantic ↔ filetree 전환
- AI 버튼 라벨/타이틀을 "AI Semantic Analysis"로 변경
- 뷰 모드 토글 버튼 추가 (시맨틱: 지구 아이콘 + "Semantic", 파일트리: 폴더 아이콘 + "Files")
- `.view-toggle.active` 스타일 (accent 배경/색상)

#### `src/routes/+page.svelte` (수정)
- `analyzeTopLevel` import 추가
- `handleTrackSelect()` 콜백: `analyzeArchitecture()` → `analyzeTopLevel()`로 변경
- `FileExplorer` import 및 `explorerCollapsed` 상태 추가
- main-layout에 `<FileExplorer>` 사이드바 추가 (canvas-area 좌측)

### Phase 3: 재귀적 드릴다운

#### `src/lib/components/ZUICanvas.svelte` (수정 — Phase 1과 합산)
- `analyzeDrilldown` import 추가
- `handleNodeDblClick`에서 `drillDown()` 반환값 확인 → false면 `analyzeDrilldown(semNode)` 호출

#### `src/lib/components/Breadcrumb.svelte` (수정)
- `semanticStore` import 추가
- `isSemanticView`, `semanticPath` derived 추가
- 시맨틱 뷰 브레드크럼: "Project" 루트 → drilldownPath 각 레벨 라벨
- `handleSemanticRootClick()` → `goToLevel(-1)`, `handleSemanticCrumbClick(index)` → `goToLevel(index)`
- 기존 파일트리 브레드크럼은 else 분기로 유지

### Phase 4: File Explorer 사이드바

#### `src/lib/components/FileExplorer.svelte` (신규)
- 260px 고정 너비, 토글 가능 사이드바
- 헤더: "Explorer" 타이틀 + 숨기기 버튼
- 검색: 실시간 필터링 (파일명/디렉토리명 부분 일치, 디렉토리는 자식 포함)
- 재귀 트리 렌더링: `{#snippet treeNode}` 패턴, 디렉토리 접기/펼치기
- 디렉토리: 파일 우선 정렬 (dir→file, 알파벳순), 자식 수 뱃지
- 파일: 언어별 컬러 닷 (10개 언어), 선택 시 `.selected` 스타일
- `handleFileClick()`: graphStore에서 해당 파일 노드 선택 + 시맨틱 뷰에서 소속 노드 하이라이트
- `highlightedPaths` derived: semanticStore.highlightedFilePaths 구독 → 노란 배경 하이라이트
- 자동 스크롤: 하이라이트된 파일로 scrollIntoView
- 접힌 상태: 좌측 화살표 버튼으로 복원
- 커스텀 스크롤바, 루트 디렉토리 자동 확장

### Phase 5: 양방향 연동

- **시맨틱 노드 → Explorer**: 시맨틱 노드 클릭 → `selectedSemanticNode` 설정 → `highlightedFilePaths` derived → FileExplorer에서 해당 파일들 노란 배경 + 자동 스크롤
- **Explorer → 시맨틱 노드**: 파일 클릭 → `findSemanticNodeForFile()` → `selectedSemanticNode` 설정 → Effect 1a에서 해당 노드에 `highlighted: true` → SemanticNode.svelte에서 파란 글로우

## 변경 파일 목록

### 신규
- `src/lib/types/semantic.ts` — 시맨틱 다이어그램 타입 정의
- `src/lib/stores/semanticStore.svelte.ts` — 시맨틱 상태 관리 (viewMode, drilldown, cache)
- `src/lib/services/semanticGraphBuilder.ts` — SemanticLevel → SvelteFlow 변환 + dagre 레이아웃
- `src/lib/components/nodes/SemanticNode.svelte` — 시맨틱 커스텀 노드 컴포넌트
- `src/lib/services/semanticAnalysisService.ts` — AI 시맨틱 분석 (top-level + drilldown)
- `src/lib/components/FileExplorer.svelte` — IDE식 파일 트리 사이드바

### 수정
- `src/lib/components/ZUICanvas.svelte` — 시맨틱 렌더링 경로, viewMode 가드, 드릴다운 인터랙션, 분석 스피너
- `src/lib/components/Header.svelte` — AI 버튼 → 시맨틱 분석 트리거, 뷰모드 토글 버튼
- `src/lib/services/skeletonExtractor.ts` — `extractSubSkeleton()` 추가
- `src/routes/+page.svelte` — analyzeTopLevel 연결, FileExplorer 사이드바 레이아웃
- `src/lib/components/Breadcrumb.svelte` — 시맨틱 drilldownPath 브레드크럼 렌더링

### 삭제
- 없음

## 검증 결과 (2026-02-27)

Mock 데이터 주입 방식으로 micrograd (4파일, 소형)와 nanochat (51파일, 중형) 프로젝트를 대상으로 전 기능 브라우저 검증 수행.

### micrograd (4 노드 시맨틱 다이어그램)

| 기능 | 결과 | 비고 |
|------|------|------|
| File Explorer 렌더링 | ✅ Pass | 디렉토리/파일 트리 정상 표시 |
| 파일 클릭 → 선택 | ✅ Pass | 브레드크럼, 디테일 패널, 선택 하이라이트 정상 |
| 시맨틱 캔버스 렌더링 | ✅ Pass | dagre LR 레이아웃, 엣지, 라벨, 설명, 심볼 태그 |
| 시맨틱 노드 → Explorer 하이라이트 | ✅ Pass | 노드 클릭 → 소속 파일 노란 배경 + 자동 스크롤 |
| Explorer → 시맨틱 노드 하이라이트 | ✅ Pass | 파일 클릭 → 해당 노드 파란 글로우 + 디테일 패널 |
| 뷰 모드 토글 (Semantic ↔ Files) | ✅ Pass | 버튼 토글, 캔버스 전환 정상 |

### nanochat (7 노드 시맨틱 다이어그램)

| 기능 | 결과 | 비고 |
|------|------|------|
| File Explorer 렌더링 | ✅ Pass | 다중 디렉토리 구조 (nanochat/, scripts/ 등) 정상 |
| 시맨틱 캔버스 렌더링 | ✅ Pass | 7노드 전체 dagre LR 레이아웃 정상 |
| Explorer 검색 필터링 | ✅ Pass | "train" 입력 → 매칭 파일 포함 디렉토리만 표시 |
| 사이드바 토글 (숨기기/복원) | ✅ Pass | 캔버스 전체 확장 ↔ 사이드바 복원, 검색 상태 유지 |
| 브레드크럼 (시맨틱 뷰) | ✅ Pass | "PROJECT" 루트 레벨 표시 |
| 분석 중 스피너 오버레이 | ✅ Pass | analyzing-overlay CSS 정상 동작 |

### 수정된 버그

- **`state_unsafe_mutation` in FileExplorer.svelte**: `{#each node.children.sort(...)}` 에서 Svelte 5 반응형 상태 프록시를 `.sort()`로 직접 변경 → 프로젝트 로딩 시 파싱 0%에서 멈춤. `[...node.children].sort(...)` 스프레드 복사로 수정.

### 검증 환경
- Dev server: `npm run dev` (Vite, port 5174)
- 테스트 URL: `?testDir=/tmp/micrograd`, `?testDir=/tmp/nanochat`
- 시맨틱 데이터: `window.__semanticStore` dev-only 노출을 통한 콘솔 mock 주입
- 브라우저: Chrome (Claude-in-Chrome MCP 자동화)

## 알려진 제약 / TODO
- 기존 `analyzeArchitecture()` (파일트리 그룹 분석)는 호출 경로에서 분리되었으나 코드 자체는 유지됨. 향후 제거 또는 fallback 통합 필요
- 시맨틱 분석 결과의 파일 경로 정확도는 AI 응답 품질에 의존 — 유효하지 않은 filePaths 필터링 미구현
- FileExplorer의 검색은 클라이언트 사이드 필터링만 지원 (Orama 검색 미연동)
- 드릴다운 깊이 제한 미설정 (AI가 계속 하위 역할을 생성할 수 있음)
- 시맨틱 뷰에서 노드 드래그 후 위치가 effect 재실행 시 리셋됨 (dagre가 매번 재계산)
