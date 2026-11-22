# Directory Picker Fallback 경로 파싱 실패 수정

**날짜**: 2026-02-27
**증상**: Tailscale 등 비-localhost HTTP 환경에서 Directory Picker로 프로젝트를 열고 AI 분석 시 `No files to analyze` 에러 발생
**근본 원인**: fallback `<input webkitdirectory>` 경로에서 FileNode에 handle이 없어 `parseAllFiles`가 모든 파일을 건너뜀

---

## 문제 분석 과정

### 1차 증상: AI 분석 타임아웃
- `analyzeTopLevel()` → `waitForParsing()` 30초 타임아웃
- 원인: `waitForParsing`의 완료 조건이 `!isLoading && astMap.size > 0`이었으나, 파싱이 끝나도 astMap이 비어있어 무한 대기

### 2차 증상: `extractSkeleton` 결과 비어있음
- `astMap.size: 0` — 파싱 완료 후에도 AST 데이터 없음
- Svelte 5 `$state` deep proxy 이슈로 착각 → `$state.raw`로 전환 (부분적 도움)

### 3차 증상: testDir는 성공, Directory Picker만 실패
- testDir 플로우: `testLoader.ts`가 자체 파싱 루프로 `/__dev/read` 엔드포인트 사용 → 성공
- Directory Picker 플로우: `parseAllFiles`가 `file.handle.getFile()` 사용 → `noHandle:34`

### 4차 진단: Dropzone 로그 미출력 → 핵심 발견
- `loadFromDirectoryHandle` 내 디버그 로그가 전혀 출력되지 않음
- **결론**: `showDirectoryPicker`가 아닌 fallback `<input webkitdirectory>` 경로가 사용됨
- **원인**: Tailscale URL(`http://<tailnet-ip>:5175/`)은 Secure Context가 아님 → File System Access API 미지원 → `supportsDirectoryPicker = false`
- fallback 경로의 `handleFallbackInput`이 FileNode 생성 시 `handle` 프로퍼티를 설정하지 않음 → `parseAllFiles`가 모든 파일 건너뜀

---

## 수정 사항

### 핵심 수정: `src/lib/services/fileSystemService.ts`
**`handleFallbackInput`에서 File 객체를 handle-like 래퍼로 저장**

fallback `<input webkitdirectory>`로 받은 `File` 객체를 `FileSystemFileHandle` 호환 래퍼로 감싸 FileNode에 저장. `parseAllFiles`가 `handle.getFile()`을 호출하면 원본 `File` 객체를 반환.

```typescript
// Before (handle 없음)
parentNode.children!.push({
    name: fileName,
    path: filePath,
    kind: 'file',
    language: language ?? undefined,
    size: file.size,
});

// After (handle-like 래퍼 추가)
parentNode.children!.push({
    name: fileName,
    path: filePath,
    kind: 'file',
    language: language ?? undefined,
    size: file.size,
    handle: {
        kind: 'file' as const,
        name: fileName,
        getFile: () => Promise.resolve(file),
    } as unknown as FileSystemFileHandle,
});
```

### 추가 수정

#### `src/lib/components/Dropzone.svelte`
- `parseAllFiles(tree)` → `await parseAllFiles(tree)` (fire-and-forget 제거)
- AI 분석 버튼 클릭 시 파싱 미완료 상태에서 빈 astMap으로 진행하는 타이밍 이슈 방지

#### `src/lib/services/parserService.ts`
- `parseAllFiles`에 `try/finally` 블록 추가 — `isLoading = false` 보장
- 진단 카운터 추가: `parsedOk`, `skippedNoHandle`, `skippedTooLarge`, `parseFailed`
- 완료 시 요약 로그: `[parseAllFiles] done — ok:N noHandle:N tooLarge:N failed:N batchMap:N`

#### `src/lib/services/semanticAnalysisService.ts`
- `waitForParsing` 조건 강화: `!isLoading && astMap.size > 0` (빈 상태 방지)
- `analyzeTopLevel` 진입 조건: `isLoading || astMap.size === 0`이면 항상 대기
- 타임아웃 30s → 60s로 증가

#### `src/lib/stores/projectStore.svelte.ts` (이전 세션)
- `$state` → `$state.raw` for `fileTree`, `astMap` (deep proxy 이슈 방지)

---

## 배운 점

1. **Secure Context 제약**: `showDirectoryPicker`(File System Access API)는 HTTPS 또는 localhost에서만 사용 가능. HTTP + 비-localhost(Tailscale, LAN IP 등)에서는 fallback `<input webkitdirectory>`가 사용됨
2. **두 가지 파일 입력 경로의 인터페이스 불일치**: Directory Picker 경로는 `FileSystemFileHandle`을 제공하고, fallback 경로는 `File` 객체를 제공하지만 호환 인터페이스 없이 drop됨
3. **fire-and-forget async 호출의 위험**: `await` 없는 async 호출은 타이밍 이슈, 에러 누락, 상태 불일치를 유발
4. **진단 로그의 중요성**: "Dropzone 로그가 안 뜸" 한 줄이 핵심 원인(fallback 경로 사용)을 밝혀냄

---

## 검증

- Tailscale URL (`http://<tailnet-ip>:5175/`) + Directory Picker(fallback) + BYOK Gemini API → AI 시맨틱 분석 정상 동작
- testDir 플로우 (`localhost:5175/?testDir=/tmp/nanochat`) → 기존대로 정상 동작
- 콘솔 로그: `[parseAllFiles] done — ok:34 noHandle:0 failed:0 batchMap:34`
