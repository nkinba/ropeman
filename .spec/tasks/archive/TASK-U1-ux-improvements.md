---
task_category: improvement
cover: "[[task-cover-improvement.png]]"
status: Done
---

# TASK-U1: UX 개선

**상태**: Done
**우선순위**: P2
**요구사항 ID**: U1

## 목표 (Goal)
코드 인라인 프리뷰, 다이어그램 내보내기, 키보드 단축키, 반응형 레이아웃, Edge Proxy 등 사용자 경험 전반을 개선.

## DoD (Definition of Done)

### 기능 기준
- [x] U1-1: AI 분석 요청 시 ‘대기 중’/ ‘실패’ 등의 상태 표시 필요
- [ ] ~~U1-2: 코드 인라인 프리뷰 — 다이어그램 노드 호버 시 해당 코드 프리뷰 툴팁~~
- [ ] ~~U1-3: 다이어그램 PNG/SVG 내보내기 — 현재 뷰를 이미지로 다운로드 (Postponed)~~
- [x] U1-4: 키보드 단축키 — 검색(Ctrl+K), 테마 토글, 뷰 전환 등 ✅ 2026-03-12
- [ ] ~~U1-5: 반응형 레이아웃 (모바일 지원) — 768px 이하에서 사이드바 접기 + 캔버스 전체 폭 (Postponed)~~
- [x] U1-6: 다이어그램 노드 이동 후 다른 노드 클릭 시에도 노드 위치를 이동된 상태로 유지
- [x] U1-7: 프로젝트 파싱 및 AI 분석 후, New 버튼을 통해 새로운 프로젝트 파싱 완료 후에 초기화면 팝업(Dropzone.svelte)이 노출됨
- [x] U1-8: Semantic 모드에서 File Explorer의 소스 파일과의 인터랙션 필요
- [x] U1-9: 우측 하단 미니맵 on/off 토글과 좌측 하단 범례버튼을 다이어그램 상단 바로 이동
- [x] U1-10: 다중 분석 요청 관리 — 동시 여러 노드 분석 허용, 분석 큐 UI, 취소 기능

### 흐름 기준
- [x] U1-1: AI 분석 시작 후 화면 우측 하단(챗봇 버튼 좌측)에 로딩 프로그레스 표시, 에러 발생 시 실패에 대한 팝업 출력
- [ ] ~~U1-2: 노드 호버 1초 후 코드 프리뷰가 툴팁으로 표시된다~~
- [ ] ~~U1-3: 내보내기 버튼 클릭 시 PNG 또는 SVG 파일이 다운로드된다~~
- [x] U1-4: 단축키 목록이 설정/도움말에 표시되며, 해당 액션이 실행된다 ✅ 2026-03-12
- [ ] ~~U1-5: 768px 이하 뷰포트에서 사이드바가 접히고 캔버스가 전체 폭을 사용한다~~
- [x] U1-6:  다이어그램에서 아무 노드를 이동 후 다시 아무 노드나 클릭해도 이동된 현재 다이어그램 상태가 유지된다.
- [x] U1-7: 이미 파싱한 프로젝트가 존재하는 경우, 새로운 프로젝트를 파싱 및 분석 시도해도 초기화면 팝업(Dropzone.svelte)이 노출되지 않아야 함.
- [x] U1-8: Code ↔ Semantic 모드 전환 시 선택 상태 정합성
- [x] U1-9: Semantic 모드에서 지원하는 상단 바의 우측에, 다이어그램 우측 하단 미니맵 토글버튼과 좌측 하단의 범례 버튼을 정렬시킨다.
- [x] U1-10: 다이어그램 상단 toolbar에 분석 요청 목록(analysis requests) 버튼 추가, 활성 분석 표시/취소 가능

### U1-8 시나리오 (Code ↔ Semantic 전환)

**관련 상태**:
- `semanticStore.viewMode` — 현재 뷰 모드 (semantic / code)
- `semanticStore.selectedSemanticNode` — 다이어그램에서 선택된 시맨틱 노드 (파일 하이라이트 용도)
- `selectionStore.selectedNode` — Code 모드에서 표시 중인 파일/심볼

**핵심 설계 원칙**:
1. `selectedSemanticNode`와 `selectedNode`는 **독립적으로 관리**된다.
2. CodeViewer의 `targetFilePath` 우선순위: `selectedNode` > `selectedSemanticNode` (파일 직접 선택이 시맨틱 대표 파일보다 우선)
3. File Explorer에서 파일 싱글 클릭 시 `selectedSemanticNode`는 **유지** → 사용자의 분석 흐름(어떤 노드의 파일들을 탐색 중인지)이 보존됨
4. 시맨틱 노드 클릭 시 `selectedNode`를 **초기화** → CodeViewer가 시맨틱 노드의 대표 파일을 준비

**File Explorer 파일 클릭 동작**:
- **싱글 클릭**: Code 모드 전환 + 에디터에 해당 파일 표시. `selectedSemanticNode` 유지 (다이어그램/익스플로러 하이라이트 보존)
- **더블 클릭**: Code 모드 전환 + 에디터에 해당 파일 표시. `selectedSemanticNode`를 해당 파일이 속하는 노드로 변경 (없으면 null)

**진입점별 시나리오**:

| # | 시작 상태 | 사용자 행동 | 기대 결과 |
|---|----------|-----------|----------|
| S1 | Semantic, 노드 A 선택됨 | File Explorer에서 A 소속 파일 F **싱글 클릭** | Code 모드, 에디터에 F, `selectedSemanticNode = A` 유지 |
| S2 | Semantic, 노드 A 선택됨 | File Explorer에서 A 비소속 파일 G **싱글 클릭** | Code 모드, 에디터에 G, `selectedSemanticNode = A` 유지 |
| S3 | Semantic, 노드 A 선택됨 | File Explorer에서 파일 G **더블 클릭** | Code 모드, 에디터에 G, `selectedSemanticNode = G가 속한 노드` (없으면 null) |
| S4 | Semantic, 노드 미선택 | File Explorer에서 파일 F 클릭 | Code 모드, 에디터에 F |
| S5 | Code, 파일 F 표시 중 | Header 뷰 토글 (또는 Ctrl+Shift+V) | Semantic 모드 전환, 다이어그램 표시, 이전 시맨틱 선택 유지 |
| S6 | Semantic, 노드 A 선택됨 | SemanticDetailPanel에서 파일 F 클릭 | Code 모드, 에디터에 F, `selectedSemanticNode = A` 유지 |
| S7 | Semantic, 노드 A 선택됨 | 다이어그램에서 노드 B 클릭 | `selectedSemanticNode = B`, `selectedNode = null` |
| S8 | Semantic, 노드 A 선택됨 | 노드 A 더블클릭 (leaf, 1파일) | Code 모드, 에디터에 A의 파일, `selectedSemanticNode = A` 유지 |
| S9 | Code, 파일 F 표시 중 | File Explorer에서 다른 파일 G 클릭 | 에디터가 G로 전환, `selectedSemanticNode` 유지 |
| S10 | Semantic, 캔버스 빈 영역 클릭 | — | `selectedSemanticNode = null`, 하이라이트 해제 |
| S11 | Code, 파일 F 표시 중 | SearchBar에서 파일 G 검색 결과 클릭 | 에디터가 G로 전환, `selectedSemanticNode = null` |
| S12 | S1 수행 후 (Code, 노드 A 유지) | Semantic 모드로 복귀 | 다이어그램에서 노드 A 하이라이트 유지 |

### U1-10 다중 분석 요청 관리 (Concurrent Analysis + Stale Check + Cache)

**문제**: AI 분석(drilldown) 요청 후 완료 전에 사용자가 다른 노드를 더블클릭하거나 상위로 이동하면:
- 브레드크럼에 노드가 중복 추가됨
- 완료된 결과가 현재 뷰와 무관한 컨텍스트에 적용됨
- 기존 `isAnalyzing` 단일 플래그로는 다른 노드의 분석 요청을 차단해버림

**해결 패턴**: Concurrent Analysis + Stale Check + Cache

**1. 다중 분석 요청 허용**:
- `isAnalyzing` 단일 boolean 대신 `analysisRequests` Map (`nodeId → AnalysisRequest`) 으로 관리
- `AnalysisRequest`: `{ nodeId, nodeLabel, progress, abortController }`
- 여러 노드에 대한 분석을 동시에 진행 가능

**2. 노드 더블클릭 시 분기**:
| 상황 | 동작 |
|------|------|
| 해당 노드 캐시 있음 | 캐시에서 즉시 로드 (기존 동작) |
| 해당 노드 분석 진행 중 | analysis requests 패널에서 해당 항목 pulse (새 요청 안 보냄) |
| 동일 노드 연속 더블클릭 | progress pill pulse (새 요청 안 보냄) |
| 새로운 노드 (캐시/진행 중 아님) | 새 분석 요청 시작, drillDown 처리 |

**3. Stale Check (완료 시)**:
- 각 요청은 시작 시점의 drilldownPath snapshot을 보유
- 완료 시 현재 drilldownPath와 비교:
  - **일치** → `currentLevel` 갱신 (다이어그램 반영)
  - **불일치** → 캐시에만 저장, 다이어그램은 건드리지 않음
- 나중에 해당 노드로 돌아오면 캐시된 결과가 즉시 로드됨

**4. Analysis Requests UI** (다이어그램 상단 toolbar):
- toolbar에 분석 요청 목록 토글 버튼 추가 (활성 요청이 있을 때만 표시)
- 버튼에 활성 요청 수 뱃지 표시
- 드롭다운 패널에 각 요청 표시: `노드 이름` + `프로그레스 텍스트` + `✕ 취소 버튼`
- 취소 시 AbortController로 fetch 취소 + 목록에서 제거

**5. Progress Pill 개선**:
- pill 메시지에 노드 이름 포함: `"[노드 이름] AI 분석 요청 중..."`
- 가장 최근 요청의 프로그레스를 pill에 표시
- 여러 요청 시 pill 대신 toolbar의 analysis requests 패널로 안내

**구현 위치**:
- `semanticStore.svelte.ts` — `analysisRequests` Map, 요청 추가/제거/상태 업데이트 메서드
- `semanticAnalysisService.ts` — `analyzeDrilldown()` 동시 호출 허용, AbortController, stale check
- `ZUICanvas.svelte` — toolbar에 analysis requests 버튼/패널 추가, `handleNodeDblClick` 분기 로직
- `+page.svelte` — progress pill에 노드 이름 표시

## 참고 사항
| 항목 | 위치 |
|------|------|
| 캔버스 | `src/lib/components/ZUICanvas.svelte` |
| 툴팁 | `src/lib/components/Tooltip.svelte` |
| 설정 모달 | `src/lib/components/SettingsModal.svelte` |
| AI 서비스 | `src/lib/services/aiService.ts` |
