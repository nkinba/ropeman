---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-F1: 프로젝트 로딩 및 파싱

**상태**: Done
**우선순위**: —
**요구사항 ID**: F1

## 목표 (Goal)
File System Access API를 통한 폴더 선택/드래그앤드롭 후 web-tree-sitter WASM으로 AST를 파싱하는 프로젝트 로딩 파이프라인 구현.

## DoD (Definition of Done)

### 기능 기준
- [x] F1-1: File System Access API 폴더 선택
- [x] F1-2: 드래그앤드롭 폴더 업로드
- [x] F1-3: webkitdirectory 입력 fallback (비-localhost)
- [x] F1-4: 재귀적 디렉토리 스캔 (MAX_FILES=2000, MAX_FILE_SIZE=500KB)
- [x] F1-5: web-tree-sitter WASM AST 파싱 (Web Worker)
- [x] F1-6: 파싱 진행률 UI
- [x] F1-7: Dev 테스트 모드 (?testDir= URL 파라미터)

### 흐름 기준
- [x] 폴더 드롭 또는 선택 후 파일 트리가 `projectStore.fileTree`에 저장된다
- [x] 지원 언어 파일이 Web Worker에서 파싱되어 `projectStore.astMap`에 심볼이 등록된다
- [x] 진행률 바가 0% → 100%으로 표시된다
- [x] `node_modules`, `.git` 등 블랙리스트 디렉토리가 제외된다
- [x] 비-localhost HTTP 환경에서도 fallback 입력으로 정상 파싱된다
- [x] MAX_FILES(2000) 초과 프로젝트 시 경고 메시지가 표시되고 일부 파일만 로드된다
- [x] 파싱 도중 에러가 발생한 파일은 건너뛰고 나머지가 정상 파싱된다
- [x] Dev 테스트 모드에서 `/__dev/scan` → `/__dev/read` 파이프라인이 동작한다
- [x] 프로젝트 재로드(다른 폴더 드롭) 시 이전 데이터가 완전히 초기화된다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 파일시스템 서비스 | `src/lib/services/fileSystemService.ts` |
| 파서 서비스 | `src/lib/services/parserService.ts` |
| 파서 워커 | `src/lib/workers/parserWorker.ts` |
| 프로젝트 스토어 | `src/lib/stores/projectStore.svelte.ts` |
| 드롭존 | `src/lib/components/Dropzone.svelte` |
| 로딩 오버레이 | `src/lib/components/LoadingOverlay.svelte` |
| 테스트 로더 | `src/lib/services/testLoader.ts` |
| Vite 플러그인 | `scripts/vite-dev-fs-plugin.js` |
