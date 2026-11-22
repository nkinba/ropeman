---
task_category: bug
status: Done
---

# TASK-BUG-github-scope-mismatch

**상태**: Done
**우선순위**: —
**타입**: Bug
**관련 버그 문서**: [`.spec/bug-report/B007-github-url-scope.md`](../../bug-report/B007-github-url-scope.md)

## 목표 (Goal)

동일 레포지토리를 로컬 clone 후 `Folder open`으로 로드한 결과와
`GitHub URL`로 로드한 결과의 분석 범위가 일치하도록 수정한다.

## 증상

동일한 GitHub 레포를 두 가지 방법으로 Ropeman에 로드할 때 Analyze 결과에
포함되는 파일/폴더 범위가 다름:

1. **로컬 clone + Folder open**: 전체 프로젝트 구조가 분석 대상
2. **GitHub URL 입력 + Load**: **일부 폴더만 분석 대상** (src 하위 일부
   디렉토리 누락 등)

## 재현 예시

- **레포**: [tokio-rs/tokio](https://github.com/tokio-rs/tokio) (main 브랜치)
- **절차**:
  1. `git clone https://github.com/tokio-rs/tokio.git`
  2. Ropeman 랜딩 → Folder open → 클론된 디렉토리 선택 → Analyze 결과 관찰
  3. 동일 세션 또는 새 세션에서 GitHub URL 입력창에
     `https://github.com/tokio-rs/tokio` 붙여넣기 → Load → Analyze 결과 관찰
- **예상**: 두 세션의 파일 트리 / parsingProgress.total / semantic 도메인 구성이 거의 동일
- **실제**: GitHub URL 세션이 더 적은 파일만 포함 (세부 수치는 재현 시 기록)

## 예상 원인 후보

1. **GitHub Tree API `truncated: true` 미처리**
   - `repos/:owner/:repo/git/trees/:ref?recursive=1` 응답에서 파일이 많으면
     `truncated: true`로 반환되고 일부 엔트리만 포함됨
   - `githubLoader`에서 이 플래그를 감지/경고/fallback 처리 안 하고 있음 가능
2. **`filePriority`의 경계 동작 차이**
   - MAX_FILES=2000, MAX_TOTAL_SIZE=50MB 제한을 `githubLoader`와
     `parserService` 양쪽이 적용하지만 **정렬 + 잘라내기 순서**가 다르면
     동일 로직에서도 다른 결과 나올 수 있음
3. **배치 다운로드 실패 silently drop**
   - `Promise.allSettled`에서 실패한 파일(rate limit 등)이 조용히 누락
4. **submodule / symlink 취급 차이**
   - 로컬 fs는 디렉토리를 재귀 순회, GitHub Tree는 type=`commit` 엔트리를
     별도 처리해야 함. 현재 필터링에서 drop되면 해당 디렉토리 누락
5. **언어 필터 불일치**
   - `.gitattributes` 기반 GitHub linguist 감지와 Ropeman의 `languageDetector`
     간 확장자 매핑 차이

## DoD (Definition of Done)

- [x] Tokio 레포 기준 두 방법의 결과 diff 수치화 — 477 vs 776 → 수정 후 477 vs 476 (차이 1 = 커밋 차이)
- [ ] `githubLoader` 파이프라인 단계별 로그 추가 → 이월 (TASK-G7 범위)
- [ ] Tree API `truncated` 플래그 감지 + 사용자 경고 토스트 → 이월 (별도 태스크)
- [x] 근본 원인 식별 + fix 구현 — SKIP_DIRS 공유 추출, shouldSkipPath 적용, sortFileTree 통일, skeleton prefix 정규화
- [x] Regression test 추가 — filePriority 12개 + githubLoader 2개 (skip dirs, hyphenated names)
- [ ] `.spec/bug-report/B007-github-url-scope.md` 업데이트 → symlink 경로, 별도 커밋 불필요

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/lib/services/githubLoader.ts` | Tree API 호출 + 배치 다운로드 |
| `src/lib/utils/filePriority.ts` | MAX_FILES / MAX_TOTAL_SIZE 정책 |
| `src/lib/services/fileSystemService.ts` | 로컬 folder 수집 (비교 대상) |
| `src/lib/services/parserService.ts` | 파일 → AST 파이프라인 (공통) |
| `src/lib/stores/projectStore.svelte.ts` | `parsingProgress.total` 추적 |
| `edge-proxy/src/github.ts` | GitHub Tree API 프록시 (PAT 사용) |

## 관련 안티패턴 / ADR

- AP-11: 스토어 직접 주입 — 이번 이슈와는 다름
- ADR-9: Edge Worker 분리 (github worker 경유 시 동작 차이 가능성 재검토)
