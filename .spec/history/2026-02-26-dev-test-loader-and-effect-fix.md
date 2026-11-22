# Dev 테스트 모드 구현 및 Svelte effect 루프 수정

**날짜**: 2026-02-26
**목표**: 파일 다이얼로그 없이 URL 파라미터로 로컬 프로젝트를 로드하는 dev 전용 테스트 모드 구현, 발견된 버그 2건 수정

## 변경 사항

### 1. Vite Dev Server 미들웨어 플러그인 (신규)
- `GET /__dev/scan?dir=<path>` — 디렉토리 재귀 스캔, `FileNode` JSON 반환
- `GET /__dev/read?file=<path>` — 파일 내용 text 반환 (500KB 초과 시 빈 문자열)
- `SKIP_PATTERNS`: node_modules, .git, __pycache__ 등 26개 패턴 스킵
- `EXTENSION_MAP`: .py, .js, .ts 등 18개 확장자 → 언어 매핑
- `_absolutePath` 필드 추가하여 후속 파일 읽기에 사용
- `MAX_FILES=2000`, `MAX_DEPTH=30`, `MAX_FILE_SIZE=500KB` 제한
- **버그 수정**: `scanDirectory`의 경로 생성에서 `currentPath = basePath || path.basename(dirPath)` 패턴으로 통일. 기존 방식(`basePath ? basePath/name : name`)은 루트와 동명 하위 디렉토리(예: `nanochat/nanochat`)가 동일한 path를 받아 그래프 DFS에서 무한 사이클 발생 → `RangeError: Invalid array length`

### 2. 테스트 로더 서비스 (신규)
- `loadTestProject(dirPath)` 함수: scan → parse → projectStore 업데이트
- 모듈 레벨 `_loading` 가드로 HMR/`$effect` 재트리거 시 중복 로드 방지
- `finally` 블록에서 `_loading = false` 리셋하여 재로드 가능
- `BATCH_SIZE=20` 단위로 `projectStore.astMap` 배치 업데이트
- `collectSupportedFiles()`: DFS로 지원 언어 파일만 수집

### 3. Vite 설정 업데이트
- `devFsPlugin()` import 및 plugins 배열 선두에 추가

### 4. +page.svelte URL 파라미터 감지
- `onMount` 훅에서 `?testDir=` URL 파라미터 감지
- `import.meta.env.DEV` 체크로 dev 모드 전용
- `$effect` 대신 `onMount` 사용 — `$effect`는 projectStore.reset() 시 재트리거됨

### 5. ZUICanvas.svelte — `effect_update_depth_exceeded` 수정
- **`$state` → `$state.raw`**: `flowNodes`, `flowEdges`, `baseFlowNodes`를 raw state로 변경. SvelteFlow의 내부 mutation(fitView, drag)이 deep reactivity를 통해 effect를 재트리거하는 것을 방지
- **Single-writer 패턴**: `doRebuild()`에서 `flowEdges`/`flowNodes` 쓰기 제거. Effect 2가 `flowEdges`의 유일한 writer, Effect 3가 `flowNodes`의 유일한 writer
- **`untrack(flowEdges)`**: Effect 3에서 `flowEdges`를 untrack으로 읽어, Effect 2의 edge highlighting 변경이 Effect 3를 재트리거하지 않도록 함
- `doRebuild()`에서 `architectureStore` 읽기 제거 → Effect 1이 architecture 변경에 불필요하게 반응하지 않음

## 변경 파일 목록

### 신규
- `scripts/vite-dev-fs-plugin.js` — Vite dev server 미들웨어 (scan/read 엔드포인트)
- `src/lib/services/testLoader.ts` — 테스트 프로젝트 로더 서비스

### 수정
- `vite.config.js` — devFsPlugin 추가
- `src/routes/+page.svelte` — onMount에서 testDir URL 파라미터 감지
- `src/lib/components/ZUICanvas.svelte` — $state.raw 전환, single-writer 패턴, untrack 적용

### 삭제
- 없음

## 검증 결과
- `http://localhost:5175/?testDir=/tmp/nanochat` 접속 시 450개 노드 정상 렌더링
- `nanochat/nanochat` 중첩 디렉토리 경로 올바르게 분리 (node:nanochat vs node:nanochat/nanochat)
- `effect_update_depth_exceeded` 에러 제거 확인 (콘솔 0 에러)
- 프로덕션 빌드에서 `/__dev/*` 엔드포인트 미노출 (dev 전용)

## 알려진 제약 / TODO
- `fileSystemService.ts`의 `readDirectoryRecursive()`에도 동일한 경로 중복 버그 존재 (루트와 동명 하위 디렉토리). 실제 `showDirectoryPicker` 사용 시에는 트리거될 가능성 낮으나 잠재적 이슈
- dev server 미들웨어는 보안 미적용 (localhost dev 환경 전용)
