---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-U2: 탭 기반 워크스페이스 + 시맨틱 트리 익스플로러

**상태**: Done
**우선순위**: P1
**요구사항 ID**: U2
**의존성**: U1 (완료), V1 (완료)

## 목표 (Goal)
VS Code 패러다임에 맞춰, 다이어그램과 코드를 탭으로 동시에 열 수 있게 하고, 좌측 사이드바에서 File Explorer와 Semantic Tree를 전환할 수 있도록 워크스페이스를 개편한다.

## 배경 (Context)
- 현재는 Semantic ↔ Code 뷰 모드 토글로 전체 화면을 전환하여, 다이어그램과 코드를 동시에 볼 수 없음
- 대규모 프로젝트(예: TensorFlow, 15+ 노드)에서 시맨틱 분석 트리의 탐색성이 부족
- 개발자(VS Code 사용자)는 탭 기반 멀티뷰 + 사이드바 네비게이션에 익숙

## DoD (Definition of Done)

### 기능 기준
- [x] U2-1: 탭 시스템 — 다이어그램 탭과 코드 탭을 동시에 열 수 있음
- [x] U2-2: Preview/Pinned 탭 — 싱글 클릭 = preview(이탤릭, 교체 가능), 더블 클릭 = pinned(고정)
- [x] U2-3: 사이드바 전환 — File Explorer ↔ Semantic Tree 아이콘 전환
- [x] U2-4: Semantic Tree — 캐시된 분석 트리를 접기/펼치기로 탐색, 분석 상태(✓/⏳/—) 표시
- [x] U2-5: 브레드크럼 드롭다운 — 각 세그먼트 클릭 시 형제 노드/파일 목록 표시
- [x] U2-6: 코드 브레드크럼 경로 — Code 모드에서 루트부터의 전체 파일 경로를 브레드크럼에 표시
- [x] U2-7: 탭 가상화 — 활성 탭만 DOM 렌더링, 비활성 탭은 상태만 보존

### 흐름 기준
- [x] U2-1: 시맨틱 노드 더블클릭 → drilldown 다이어그램이 탭으로 열림, 코드 탭이 있으면 유지
- [x] U2-2: File Explorer 싱글 클릭 → preview 코드 탭 (다음 클릭 시 교체), 더블 클릭 → pinned 탭
- [x] U2-3: 사이드바 아이콘 클릭으로 File Explorer / Semantic Tree 전환
- [x] U2-4: Semantic Tree 노드 클릭 → 해당 다이어그램 탭 포커스 (없으면 생성)
- [x] U2-5: 브레드크럼 세그먼트 클릭 → 같은 레벨의 형제 노드/파일 드롭다운 표시, 항목 클릭 시 이동
- [x] U2-6: 코드 탭 브레드크럼에 `nanochat ▾ > models ▾ > gpt.py` 형태로 전체 경로 표시
- [x] U2-7: 탭 15개 초과 시 가장 오래된 비활성 탭 자동 닫기

## 설계

### 탭 시스템

**탭 타입**:
- `diagram`: 시맨틱 다이어그램 (키 = drilldown path 해시)
- `code`: 코드 에디터 (키 = 파일 경로)

**탭 상태**:
| 상태 | DOM | 데이터 | 동작 |
|------|-----|--------|------|
| active | 렌더링 | 로드됨 | 사용자가 보고 있는 탭 |
| inactive | 해제 | 캐시 | 탭 바에만 표시, 클릭 시 복원 |
| preview | 렌더링 | 로드됨 | 이탤릭 제목, 다음 싱글 클릭 시 교체 |

**메모리 전략**:
- CodeMirror: 인스턴스 1개 유지, `EditorState`만 탭별 캐시 (~수십KB/탭)
- SvelteFlow: 인스턴스 1개 유지, 노드/엣지 데이터만 교체 (semanticStore.cache 활용)
- 탭 수 상한: 15개, 초과 시 가장 오래된 비활성 unpinned 탭 자동 닫기

### 사이드바 전환

```
[📁] ← File Explorer (기본)
[📊] ← Semantic Tree (AI 분석 후 활성화)
```

- 아이콘은 사이드바 상단 또는 좌측 아이콘 바에 배치
- 선택된 아이콘에 액티브 인디케이터 표시
- AI 분석 전에는 Semantic Tree 아이콘 비활성

### Semantic Tree

```
SEMANTIC TREE
├─ 📊 모델 아키텍처        ✓  9 files
│  ├─ Transformer Core    ✓  3 files
│  ├─ Attention Layers    ⏳ (취소)
│  └─ Embeddings          —
├─ 📊 훈련 파이프라인       ✓  2 files
├─ 📊 데이터 로딩          —  8 files
└─ ...
```

- `✓` = 캐시됨 (클릭 → 해당 다이어그램 탭으로 이동)
- `⏳` = 분석 중 (클릭 → 취소 옵션)
- `—` = 미분석 (더블 클릭 → 분석 시작)
- 파일 수 뱃지로 노드 규모 표시
- 현재 활성 다이어그램 탭의 노드 하이라이트

### 브레드크럼 드롭다운

**다이어그램 탭**: `◎ PROJECT ▾ > 모델 아키텍처 ▾ > Attention Layers`
- 각 세그먼트 클릭 → 해당 레벨의 형제 노드 목록 + 분석 상태

**코드 탭**: `📁 nanochat ▾ > models ▾ > gpt.py`
- 각 세그먼트 클릭 → 해당 디렉토리의 파일/폴더 목록

### 기존 뷰 모드 토글과의 관계

- 헤더의 "Semantic / Code" 토글 버튼은 **제거**
- 대신 탭 전환으로 자연스럽게 뷰 모드가 결정됨
- `semanticStore.viewMode`는 **활성 탭 타입에서 파생** (derived)

## 구현 단계 (점진적)

| 단계 | 범위 | 파일 |
|------|------|------|
| 1 | 탭 스토어 + 탭 바 UI + 탭 전환 기본 | `tabStore.svelte.ts`, `TabBar.svelte`, `+page.svelte` |
| 2 | preview/pinned 탭 동작 | `tabStore.svelte.ts`, `FileExplorer.svelte` |
| 3 | 사이드바 전환 UI + Semantic Tree 컴포넌트 | `Sidebar.svelte`, `SemanticTree.svelte` |
| 4 | 브레드크럼 드롭다운 | `Breadcrumb.svelte` |
| 5 | 탭 가상화 + 메모리 최적화 | `+page.svelte`, `CodeViewer.svelte`, `ZUICanvas.svelte` |
| 6 | 코드 브레드크럼 전체 경로 | `Breadcrumb.svelte` |

## 추가 개선 (스프린트 2026-03-13-01)

U2 DoD 완료 이후 브라우저 테스트에서 발견된 이슈 및 UX 개선:

### 버그 수정
- **코드 모드 X 버튼 미작동**: 탭 전환 `$effect`가 `selectionStore` 변경에 반응하여 clear 직후 선택을 재생성하는 문제 → `prevActiveTabId` 추적으로 실제 탭 변경 시에만 동작하도록 수정
- **브레드크럼 드롭다운 클리핑**: `.breadcrumb-bar`의 `overflow-x: auto`가 `position: absolute` 드롭다운을 잘라냄 → `overflow: visible`로 변경
- **캐시 반응성 버그**: `semanticStore.cache`의 Map in-place mutation이 Svelte 5 `$state` 반응성을 트리거하지 않음 → 새 Map 생성 후 재할당 방식으로 수정

### UX 개선
- **시맨틱 패널 닫기 동작 변경**: X 버튼/배경 클릭 시 노드 선택을 해제하지 않고 패널만 닫음. 두 번째 배경 클릭에서 선택 해제. `semanticStore.panelDismissed` 상태로 2단계 로직 구현
- **시맨틱 트리 → 다이어그램 연동**: 트리 노드 클릭 시 다이어그램 하이라이트가 되지 않던 문제 → `handleNodeClick`에서 `status === 'cached'` 조건 제거
- **시맨틱 트리 더블클릭 분석**: 네이티브 `ondblclick`으로 미분석 노드 하위 분석/드릴다운 트리거 (ZUICanvas와 동일 동작)
- **간선 방향 화살표**: `markerEnd: { type: 'arrowclosed' }` 추가로 의존/호출/상속/사용 방향 표시
- **간선 핸들 분산 배치**: 동일 방향 다중 간선 겹침 해소 — 노드별 source/target 간선 수에 따라 핸들을 균등 분배
- **사이드바 아이콘 바 고정**: 아이콘 바 항상 표시, 활성 아이콘 재클릭으로 콘텐츠 패널 토글. Ctrl+B는 콘텐츠 패널만 토글

## 참고 사항
| 항목 | 위치 |
|------|------|
| 현재 탭 없는 뷰 모드 토글 | `src/lib/components/Header.svelte` |
| 브레드크럼 | `src/lib/components/Breadcrumb.svelte` |
| 캔버스 | `src/lib/components/ZUICanvas.svelte` |
| 코드 에디터 | `src/lib/components/CodeViewer.svelte` |
| 파일 탐색기 | `src/lib/components/FileExplorer.svelte` |
| 시맨틱 스토어 (캐시) | `src/lib/stores/semanticStore.svelte.ts` |
| 선택 스토어 | `src/lib/stores/selectionStore.svelte.ts` |
| 메인 페이지 레이아웃 | `src/routes/+page.svelte` |
