---
task_category: feature
status: Done
---

# TASK-G2: GitHub API 레포 로더

**상태**: Done
**우선순위**: P0
**요구사항 ID**: G2

## 목표 (Goal)
GitHub REST/GraphQL API를 통해 공개 레포지토리의 파일 트리와 콘텐츠를 가져와 `projectStore`에 주입하고, 기존 파싱 파이프라인(parserService → skeletonExtractor)을 재사용한다.

## 배경
- `fileSystemService.ts`는 File System Access API 기반 (로컬 파일)
- `testLoader.ts`는 Vite dev 미들웨어 기반 (로컬 개발 전용)
- 프로덕션에서 GitHub 레포를 읽으려면 GitHub API를 사용해야 함
- 미인증 60 req/hr, 인증 5000 req/hr 제한 고려 필요

## DoD (Definition of Done)

- [x] G2-1: `src/lib/services/githubLoader.ts` 생성
- [x] G2-2: GitHub Contents API로 파일 트리 조회 (`GET /repos/{owner}/{repo}/git/trees/{branch}?recursive=1`)
- [x] G2-3: 파일별 콘텐츠 가져오기 (`raw.githubusercontent.com/{owner}/{repo}/{branch}/{path}`)
- [x] G2-4: 지원 언어 파일만 다운로드 (languageDetector 활용)
- [x] G2-5: MAX_FILES=2000, MAX_FILE_SIZE=500KB 제한 유지
- [x] G2-6: 병렬 다운로드 (배치 크기 20, 기존 testLoader 패턴 참고)
- [x] G2-7: 파일 수신 후 parserService로 AST 파싱 → projectStore.astMap 업데이트
- [x] G2-8: 에러 처리 — 404(레포 없음), 403(rate limit), 401(private)
- [x] G2-9: 로딩 진행률 표시 (projectStore.parsingProgress)
- [x] G2-10: 단위 테스트 — 모킹된 fetch로 정상/에러 케이스

## 참고 사항
| 항목 | 위치 |
|------|------|
| 기존 로더 패턴 | src/lib/services/testLoader.ts |
| 파일 시스템 서비스 | src/lib/services/fileSystemService.ts |
| 파서 서비스 | src/lib/services/parserService.ts |
| 언어 감지 | src/lib/utils/languageDetector.ts |
| 프로젝트 스토어 | src/lib/stores/projectStore.svelte.ts |
| GitHub API 문서 | https://docs.github.com/en/rest/git/trees |
