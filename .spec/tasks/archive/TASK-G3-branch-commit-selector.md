---
task_category: feature
status: To-Do
---

# TASK-G3: 브랜치/커밋 선택 지원

**상태**: To-Do
**우선순위**: P1
**요구사항 ID**: G3

## 목표 (Goal)
GitHub 레포 로드 시 default branch 외에 특정 브랜치, 태그, 커밋 SHA를 선택할 수 있도록 한다.

## 배경
- 기본 동작은 default branch (main/master)
- 특정 릴리스 태그(v1.0.0)나 PR 브랜치를 분석하고 싶은 사용자 니즈
- URL에 이미 포함된 `tree/{branch}` 경로도 파싱 지원

## DoD (Definition of Done)

- [ ] G3-1: URL 파서가 `/tree/{ref}` 경로에서 ref 추출 (G1 확장)
- [ ] G3-2: GitHub API로 레포의 브랜치/태그 목록 조회 (`GET /repos/{owner}/{repo}/branches`)
- [ ] G3-3: Dropzone 또는 로드 직후 레퍼런스 선택 UI (기본은 default branch 자동)
- [ ] G3-4: 커밋 SHA 직접 입력 지원
- [ ] G3-5: 선택한 ref를 URL 쿼리로 반영 (`?github=owner/repo&ref=main`)

## 참고 사항
| 항목 | 위치 |
|------|------|
| URL 파서 | TASK-G1 |
| GitHub 로더 | src/lib/services/githubLoader.ts (TASK-G2) |
| Dropzone | src/lib/components/Dropzone.svelte |
