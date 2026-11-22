---
task_category: feature
status: Done
---

# TASK-G5: 파일 로딩 제한 전략 개선

**상태**: Done
**우선순위**: P0 (2026-04-12-01 스프린트)
**요구사항 ID**: G5

## 목표 (Goal)
파일 로딩 제한을 파일 개수 기반(MAX_FILES=2000)에서 총 용량 기반으로 변경하여, 대형 레포지토리에서 소스 코드 파일의 커버리지와 AI 분석 품질을 개선한다.

## 배경
- 기존 MAX_FILES=2000은 의사결정 근거 없이 설정된 경험적 수치
- GitHub Tree API는 알파벳 경로 순으로 반환 → 2000개 초과 시 경로명이 뒤쪽인 파일이 무조건 제외됨
- 파일 크기 편차가 큼 (1KB 유틸 vs 300KB 생성 코드) — 개수 기준은 실질적 비중을 반영하지 못함
- 로컬 폴더 로딩(`parserService`)과 GitHub 로딩(`githubLoader`) 양쪽에 일관되게 적용 필요

## DoD (Definition of Done)

- [x] G5-1: 총 용량 기반 제한 도입 (MAX_TOTAL_SIZE=50MB) — 우선순위 정렬 후 상한까지 채우기
- [x] G5-2: 기존 MAX_FILES 개수 제한은 안전장치로 유지 (둘 중 먼저 도달하는 기준 적용)
- [x] G5-3: `parserService.parseAllFiles`에 적용 — 파싱 중 총 용량 누적 체크
- [x] G5-4: `githubLoader.collectSupportedItems`에 적용 — Tree API size 기반 사전 필터
- [x] G5-5: 우선순위 정렬 — `src/lib/app/pkg/internal/cmd/` 우선, 루트 파일 2순위, 기타 3순위, `tests/examples/benchmarks/docs/fixtures/mocks` 후순위
- [x] G5-6: 공통 유틸 추출 — `src/lib/utils/filePriority.ts` (스프린트 중 리팩토링)
- [x] G5-7: 단위 테스트 — `filePriority.test.ts` 11개

## 구현 노트

### 추출된 공통 유틸
- `pathPriority(path, hasRepoPrefix)` — 0=core dir, 1=root, 2=other, 3=low-priority
- `normalizePath()` — local FileNode의 `repoName/...` prefix 제거
- LOW_PRIORITY 선검사로 `src/__tests__/foo.ts` 같은 중첩 경로 오분류 버그 해결
- 상수 공유: `MAX_FILE_SIZE` (500KB), `MAX_TOTAL_SIZE` (50MB), `MAX_FILES` (2000)

### 범위 제외
- `fileSystemService.readDirectoryRecursive`에는 미적용 — 파일 크기를 트리 스캔 시점에 알 수 없음. MAX_FILES 개수 제한만 유지 (Explorer 표시용).

## 참고 사항
| 항목 | 위치 |
|------|------|
| 공통 유틸 | src/lib/utils/filePriority.ts |
| GitHub 파일 로딩 | src/lib/services/githubLoader.ts |
| 로컬 파일 파싱 | src/lib/services/parserService.ts |
| 단위 테스트 | src/lib/utils/filePriority.test.ts |
