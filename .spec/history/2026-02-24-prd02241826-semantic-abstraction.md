# PRD_02241826 — Semantic Abstraction & Two-Track LLM Integration

**날짜**: 2026-02-24
**목표**: CodeViz MVP 위에 4개 기능 추가 — 엣지 하이라이팅, 프레임워크 뱃지, LLM 아키텍처 그룹화, 투 트랙 인증
**방식**: Claude Code Agent Teams (3 에이전트 병렬, Phase 1→2→3 순차)

---

## 타임라인 요약

```
Phase 1 (3 에이전트 완전 병렬):
  viz-agent:    Feature 2.1 — ZUICanvas 엣지 하이라이팅
  parser-agent: Feature 2.2 — 뱃지 타입 → 파서 → graphBuilder → SymbolNode
  auth-agent:   Feature 3.1-3.3 — authStore → bridgeService → ConnectModal → aiService

Phase 2 (2 에이전트 병렬):
  auth-agent:   Feature 2.3 백엔드 — architectureStore, skeletonExtractor, architectureService
  viz-agent:    Feature 2.3 렌더링 — ArchitectureGroupNode, ZUICanvas 그룹 주입

Phase 3:
  Team Lead:    빌드 검증 + 미사용 코드 정리
```

---

## Feature 2.1: Import/Export 엣지 하이라이팅

**담당**: viz-agent | **변경 파일**: `ZUICanvas.svelte`

### 구현 내용

#### `src/lib/components/ZUICanvas.svelte` (변경)
- 기존 그래프 리빌드 `$effect` 이후에 엣지 하이라이팅 전용 `$effect` 추가
- `selectionStore.selectedNode`와 `graphStore.edges` 변경에 반응
- `toFlowEdges()` 결과를 후처리하여 import 엣지의 스타일 동적 변경:
  - **노드 미선택**: 모든 import 엣지 `opacity:0.15` (비활성 상태)
  - **노드 선택 + 연결된 엣지**: `stroke-width:2.5px, opacity:1, animated:true` (강조)
  - **노드 선택 + 비연결 엣지**: `opacity:0.05` (거의 안 보임)
- contains/calls 엣지는 변경 없이 패스스루

---

## Feature 2.2: 프레임워크 휴리스틱 뱃지

**담당**: parser-agent | **변경 파일**: 5개

### 구현 내용

#### `src/lib/types/ast.ts` (변경)
- `BadgeKind` 타입 추가: `'static' | 'async' | 'generator' | 'route' | 'export_default' | 'decorator' | 'abstract'`
- `ASTSymbol` 인터페이스에 `badges?: BadgeKind[]` 필드 추가

#### `src/lib/types/graph.ts` (변경)
- `BadgeKind` import 추가
- `GraphNode` 인터페이스에 `badges?: BadgeKind[]` 필드 추가

#### `src/lib/workers/parserWorker.ts` (변경)
- `detectBadges(node, language)` 함수 신규 추가
- **Python 감지 규칙**:
  - `async def` → `'async'`
  - 함수 body에 `yield` → `'generator'`
  - `@staticmethod` 데코레이터 → `'static'`
  - `@app.route`, `@router.get` 등 → `'route'`
  - decorated_definition 내부 → `'decorator'`
- **JS/TS 감지 규칙**:
  - `async function` / `async () =>` → `'async'`
  - `function*` → `'generator'`
  - `abstract class` → `'abstract'`
  - `export default` → `'export_default'`
- `buildFunctionSymbol`, `buildClassSymbol` 수정: `language` 파라미터 추가, `detectBadges()` 호출
- `extractPythonSymbols`, `extractJSSymbols` 수정: 모든 빌드 함수 호출에 언어 전달

#### `src/lib/services/graphBuilder.ts` (변경)
- `buildGraph()`: 심볼 노드 생성 시 `badges: sym.badges` 전달
- `toFlowNodes()`: data 객체에 `badges: n.badges` 추가

#### `src/lib/components/nodes/SymbolNode.svelte` (변경)
- `badgeConfig` 맵 추가: 각 뱃지 종류 → 이모지 + 툴팁
  - static → ⚙️, async → ⚡, generator → 🔄, route → 🌐, export_default → 📦, decorator → 🏷️, abstract → 📐
- 템플릿: `.node-content` 내 라인 범위 뒤에 뱃지 pill 렌더링
- `.badges`, `.badge-pill` CSS 추가

---

## Features 3.1-3.3: 투 트랙 LLM 인증

**담당**: auth-agent | **신규 파일 3개, 변경 파일 5개**

### 구현 내용

#### `src/lib/stores/authStore.svelte.ts` (신규)
- `AuthTrack` 타입: `'none' | 'byok' | 'bridge'`
- `BridgeStatus` 타입: `'disconnected' | 'connecting' | 'connected' | 'error'`
- 반응형 상태: `bridgeStatus`, `bridgePort`(기본 9876), `bridgeError`
- `isReady` (computed): `settingsStore.hasApiKey || bridgeStatus === 'connected'`
- `activeTrack` (computed): bridge 우선 → byok → none

#### `src/lib/services/bridgeService.ts` (신규)
- `connectBridge(port)`: WebSocket `ws://localhost:{port}` 연결, 5초 타임아웃
- `sendViaBridge(message)`: JSON RPC 형식 메시지 전송, 30초 타임아웃, ID 기반 요청/응답 매칭
- `disconnectBridge()`: WebSocket 종료, pending 요청 일괄 reject
- WebSocket 이벤트 핸들러: authStore 상태 자동 업데이트

#### `src/lib/components/ConnectModal.svelte` (신규)
- 2-tab 모달 UI
- **Tab A "API Key"**: Gemini API 키 입력 + Test 버튼 (기존 SettingsModal에서 이전)
- **Tab B "Local Bridge"**: 포트 입력(기본 9876) + Connect/Disconnect 버튼 + 상태 인디케이터(색 점: 초록=연결, 노랑=연결중, 빨강=에러, 회색=끊김) + `npx @codeviz/bridge --port 9876` 복사 가능 코드 블록
- 백드롭 클릭 / Escape 키로 닫기

#### `src/lib/services/aiService.ts` (변경)
- `authStore`, `sendViaBridge` import 추가
- `sendMessage()` 시작부에 트랙 라우팅 로직 추가:
  - `'none'` → 에러 메시지 ("AI not connected")
  - `'bridge'` → `sendViaBridge()` 사용 (노드 컨텍스트 프리픽스 포함)
  - `'byok'` → 기존 Gemini REST API 플로우 (변경 없음)

#### `src/lib/components/ChatPopup.svelte` (변경)
- `authStore` import 추가
- `onsettings` prop → `onconnect` prop으로 변경
- API 키 경고 조건: `!settingsStore.hasApiKey` → `!authStore.isReady`
- 경고 메시지: "Settings에서 API 키 입력" → "AI not connected" + "Connect" 버튼

#### `src/lib/components/Header.svelte` (변경)
- `authStore` import 추가
- `onconnect`, `onanalyze` props 추가
- "AI" 버튼 추가 (sparkle 아이콘 ✨): 연결 상태면 `onanalyze`, 미연결이면 `onconnect` 호출

#### `src/lib/components/SettingsModal.svelte` (변경)
- `onconnect` prop 추가
- Gemini API Key 입력 섹션 → "AI Connection" + "Configure AI" 버튼으로 교체
- 미사용 코드 제거: `apiKey`, `testStatus`, `testError`, `testKey()`, 관련 CSS (.settings-input, .settings-status)

#### `src/routes/+page.svelte` (변경)
- `ConnectModal` import 추가
- `showConnect` 상태 추가
- Escape 핸들러에 `showConnect` 체크 추가 (최우선 닫기)
- Header에 `onconnect`, `onanalyze` 콜백 연결
- ChatPopup에 `onconnect` 콜백 연결
- SettingsModal에 `onconnect` 콜백 연결 (설정 닫고 → ConnectModal 열기)
- ConnectModal 렌더링 블록 추가

---

## Feature 2.3: LLM 아키텍처 그룹화

**담당**: auth-agent (백엔드) + viz-agent (렌더링) | **신규 파일 4개, 변경 파일 2개**

### 백엔드 (auth-agent)

#### `src/lib/stores/architectureStore.svelte.ts` (신규)
- `ArchitectureGroup` 인터페이스: `{ name, color, nodeIds }`
- 반응형 상태: `groups[]`, `isAnalyzing`, `enabled`
- `clear()` 메서드

#### `src/lib/services/skeletonExtractor.ts` (신규)
- `extractSkeleton()`: projectStore.astMap 순회 → `{ files: [{ path, symbols, imports }] }`
- 심볼은 `kind:name` 형식 (e.g., `"function:main"`)
- import 심볼은 원문 그대로 추출

#### `src/lib/services/architectureService.ts` (신규)
- `analyzeArchitecture()`: 스켈레톤 추출 → LLM 프롬프트 전송 → JSON 응답 파싱
- 시스템 프롬프트: 3-7개 그룹으로 파일을 아키텍처 역할별 분류 지시
- 트랙별 라우팅: bridge → `sendViaBridge()`, byok → Gemini REST API 직접 호출
- `parseGroups()`: JSON 추출 (마크다운 코드 블록 대응), graphStore.nodes 대비 nodeId 검증
- 8색 팔레트 순환 배정 (`#89b4fa`, `#a6e3a1`, `#f9e2af`, `#f38ba8`, `#cba6f7`, `#94e2d5`, `#fab387`, `#74c7ec`)

#### `src/routes/+page.svelte` (변경)
- `analyzeArchitecture` import 추가
- Header의 `onanalyze` 콜백: `() => {}` → `() => analyzeArchitecture()`

### 렌더링 (viz-agent)

#### `src/lib/components/nodes/ArchitectureGroupNode.svelte` (신규)
- 반투명 배경 (color + 10% alpha) + 대시 보더 (color + 40% alpha)
- 좌상단에 대문자 라벨 (bg-primary 배경)
- `pointer-events: none` (클릭 불가)

#### `src/lib/components/ZUICanvas.svelte` (변경)
- `ArchitectureGroupNode`, `architectureStore` import 추가
- `nodeTypes`에 `architectureGroup` 등록
- 그룹 오버레이 `$effect` 추가:
  - `architectureStore.groups` 변경 감지
  - 각 그룹 멤버 노드의 바운딩 박스 계산 (position + width/height)
  - 20px 패딩 적용
  - `zIndex: -1`, `selectable: false`, `draggable: false`로 그룹 노드 생성
  - `flowNodes` 앞에 prepend (기존 그룹 노드 제거 후)

---

## 에이전트 파일 소유권 분리

에이전트 간 파일 충돌 제로를 위해 엄격한 소유권 분리 적용:

| 에이전트 | 소유 파일 |
|---------|----------|
| viz-agent | `ZUICanvas.svelte`, `ArchitectureGroupNode.svelte`(신규) |
| parser-agent | `types/ast.ts`, `types/graph.ts`, `parserWorker.ts`, `graphBuilder.ts`, `SymbolNode.svelte` |
| auth-agent | `authStore`(신규), `architectureStore`(신규), `bridgeService`(신규), `skeletonExtractor`(신규), `architectureService`(신규), `ConnectModal`(신규), `settingsStore`, `SettingsModal`, `aiService`, `ChatPopup`, `Header`, `+page.svelte` |

---

## 빌드 결과

### 최종 빌드 (`npm run build`)
- SSR 번들: 370 모듈 변환
- 클라이언트 번들: 538 모듈 변환, 884ms
- 서버 번들: 1.92s
- 정적 파일 출력: `build/` 디렉토리
- **에러**: 0건
- **경고**: a11y label (SettingsModal, ConnectModal) — 비치명적

### 신규 파일 (7개)
```
src/lib/stores/authStore.svelte.ts          — 투 트랙 인증 상태
src/lib/stores/architectureStore.svelte.ts  — 아키텍처 그룹 상태
src/lib/services/bridgeService.ts           — WebSocket 브릿지 클라이언트
src/lib/services/skeletonExtractor.ts       — 프로젝트 스켈레톤 추출
src/lib/services/architectureService.ts     — LLM 아키텍처 분석
src/lib/components/ConnectModal.svelte      — AI 연결 2-tab 모달
src/lib/components/nodes/ArchitectureGroupNode.svelte — 그룹 오버레이 노드
```

### 변경 파일 (10개)
```
src/lib/types/ast.ts                — BadgeKind 타입, ASTSymbol.badges
src/lib/types/graph.ts              — GraphNode.badges
src/lib/workers/parserWorker.ts     — detectBadges(), 빌드 함수 언어 파라미터
src/lib/services/graphBuilder.ts    — badges 전달
src/lib/services/aiService.ts       — 트랙 라우팅
src/lib/components/nodes/SymbolNode.svelte  — 뱃지 렌더링
src/lib/components/ZUICanvas.svelte — 엣지 하이라이팅 + 그룹 오버레이
src/lib/components/ChatPopup.svelte — authStore.isReady 연동
src/lib/components/Header.svelte    — AI 버튼 추가
src/lib/components/SettingsModal.svelte — API 키 섹션 → Configure AI
src/routes/+page.svelte             — ConnectModal + analyzeArchitecture 연결
```

### 파일 구조 (총 47개 소스 파일)
```
src/lib/
├── components/         (15개, +2 신규)
│   ├── ConnectModal.svelte (신규)
│   └── nodes/
│       └── ArchitectureGroupNode.svelte (신규)
├── services/           (9개, +3 신규)
│   ├── architectureService.ts (신규)
│   ├── bridgeService.ts (신규)
│   └── skeletonExtractor.ts (신규)
├── stores/             (9개, +2 신규)
│   ├── architectureStore.svelte.ts (신규)
│   └── authStore.svelte.ts (신규)
├── types/              (3개, 변경)
├── utils/              (2개)
├── workers/            (1개, 변경)
└── styles/             (3개)
```

---

## Bugfix: 대규모 프로젝트 로딩 실패 (DOMException code 5)

**날짜**: 2026-02-24 (같은 날 후속 작업)
**트리거**: HuggingFace transformers 프로젝트 (5,466 파일, 3,983 Python, 551MB) 로딩 시 에러코드 5

### 원인 분석

Chrome File System Access API의 `FileSystemHandle` 객체가 과도하게 생성되면 `DOMException: InvalidStateError (code 5)` 발생. transformers 레포는 테스트/문서/예제만으로 수천 개 파일이 포함되어 있어 한계 초과.

### 수정 내용 (3개 파일)

#### `src/lib/services/fileSystemService.ts`
1. **skip 패턴 대폭 확대** (20개 → 40개):
   - Python 에코시스템: `.tox`, `.mypy_cache`, `.pytest_cache`, `.ruff_cache`, `.eggs`, `*.egg-info`
   - 대규모 비소스 디렉토리: `tests`, `test`, `docs`, `doc`, `examples`, `benchmarks`, `notebooks`, `fixtures`, `coverage`
   - 기타: `.idea`, `.vscode`, `vendor`
2. **MAX_FILES = 2,000 하드 캡** 추가:
   - `ScanContext` 인터페이스 도입 (재귀 호출 간 파일 카운트 공유)
   - `readDirectoryRecursive`가 2,000 파일 도달 시 즉시 중단
3. **`.egg-info` 접미사 체크** 추가 (패턴 매칭 + suffix 체크 이중 방어)

#### `src/lib/services/parserService.ts`
1. **MAX_FILE_SIZE = 500,000 (500KB)** 추가: 파서가 매우 큰 파일을 건너뜀
2. **BATCH_SIZE = 20** 추가: `astMap` 업데이트를 20개 파일마다 1회 flush (매 파일마다 `new Map()` 생성 방지)
3. **파일 읽기 인라인**: `readFileContent()` 호출 대신 직접 `getFile()` → `size` 체크 → `text()` (불필요한 대용량 파일 읽기 방지)

### 검증

Playwright 테스트에서 transformers 프로젝트 로딩 확인:
- 스캔된 파일: 2,000개 (MAX_FILES 캡 적용)
- 렌더링된 노드: 30,887개
- 에러: 0건
