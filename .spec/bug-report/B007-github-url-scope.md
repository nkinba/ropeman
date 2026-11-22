# B007: GitHub URL 로딩 vs 로컬 폴더 Analyze 결과 불일치

**발견일**: 2026-04-16 (Sprint 2026-04-13-01)
**상태**: 재현 확인 / 근본 원인 조사 필요
**관련 태스크**: [`TASK-BUG-github-scope-mismatch`](../tasks/archive/TASK-BUG-github-scope-mismatch.md)

## 증상

동일한 GitHub 레포를 두 가지 방법으로 Ropeman에 로드하면 Analyze 결과에
포함되는 파일/폴더 범위가 다름. GitHub URL 방식이 일부 폴더만 대상으로 삼음.

## 재현

### 재현 레포
- [tokio-rs/tokio](https://github.com/tokio-rs/tokio) (main 브랜치)

### 절차

1. **로컬 clone 경로**:
   ```sh
   git clone https://github.com/tokio-rs/tokio.git
   # 또는 이미 clone된 디렉토리 사용
   ```
   - 랜딩 → `Open Folder` → 클론된 디렉토리 선택
   - Analyze 실행
   - 파일 탐색기 트리 + `parsingProgress.total` 값 기록

2. **GitHub URL 경로**:
   - 랜딩 → GitHub URL 입력창에 `https://github.com/tokio-rs/tokio`
   - `Load` 클릭
   - Analyze 실행
   - 파일 탐색기 트리 + `parsingProgress.total` 값 기록

3. **비교**:
   - 두 트리 간 포함된 최상위 디렉토리/파일 diff
   - `parsingProgress.total` 수치 비교
   - AI 분석 결과(semantic 도메인 개수 + 파일 매핑) 비교

## 1차 의심 지점

### A. Tree API `truncated` 플래그 미처리
GitHub Tree API는 대형 레포에서 다음처럼 응답:
```json
{ "sha": "...", "tree": [ ... ], "truncated": true }
```
`truncated: true`일 때 일부 엔트리만 반환됨. `githubLoader`가 이
플래그를 감지해서:
- (a) 사용자에게 경고 노출
- (b) 비어있는 하위 디렉토리에 대해 별도 Tree API 호출로 보강

위 중 어느 것도 현재 코드에 없으면 일부 파일이 조용히 누락됨.

### B. MAX_FILES / MAX_TOTAL_SIZE 경계에서의 컷오프 차이
`filePriority.ts`가 두 로더에서 공유되지만:
- 로컬: 디렉토리 재귀 순회 순서 (fs 순회 순서)
- GitHub: Tree API 응답 순서 (SHA 해시 기반 정렬? 또는 등록 순서?)

→ 동일한 2000개 컷오프에서 **다른 2000개가 살아남을 수 있음**.

### C. 배치 병렬 다운로드 실패 silently drop
`githubLoader`의 `collectSupportedItems`가 20개 배치 `Promise.allSettled`
사용. 실패한 파일(rate limit, 5xx)은 reject로 끝나고 조용히 누락.
로컬 fs는 이런 실패가 없음.

### D. Submodule / Symlink 취급
- 로컬 fs: symlink를 따라가거나 해당 디렉토리를 순회
- GitHub Tree: `type: "commit"` (submodule) 엔트리는 별도 처리 필요.
  현재 필터 `type === 'blob'`만 수집하면 submodule 디렉토리 전체 누락

### E. 언어 확장자 매핑 누락
`languageDetector`가 지원하는 14개 언어 필터링이 두 로더에서 동일하게
적용되나, 대소문자/확장자 변형 처리가 다를 수 있음 (`.rs` vs `.RS` 등).

## 진단 체크리스트

감사 또는 조사 시 순서대로 확인:

- [ ] 두 세션의 파일 탐색기 트리를 캡처 후 diff
- [ ] `projectStore.parsingProgress.total` 수치 비교
- [ ] devtools Network 탭에서 GitHub Tree API 응답의 `truncated` 필드 확인
- [ ] `collectSupportedItems` 직전/직후의 파일 목록 개수 로깅
- [ ] `Promise.allSettled` 결과에서 rejected 개수 확인
- [ ] MAX_FILES=2000 경계에서 잘려나간 파일 목록 확인
- [ ] Edge Worker(`github.ts`) 경유 시 vs 직접 호출 시 동작 차이

## 유사 버그 / 참조

- B002 (Edge Proxy) — Worker 레이어에서의 응답 이상 시 참조
- B003 (Truncation) — AI 응답 truncation과는 다른 케이스지만 "조용한 누락" 패턴 공유
- ADR-9 (Edge Worker 분리) — github worker 역할 확인

## 해결 이력

(비어있음 — 수정 시 날짜 + 원인 요약 + 커밋 해시 추가)
