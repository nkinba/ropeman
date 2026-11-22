---
task_category: bug
status: Done
---

# TASK-BUG-new-project-github

**상태**: Done (2026-11-08, 스프린트 2026-11-08-01. 구현 `6de5fde`, 리뷰 수정 `d045bb0`)
**우선순위**: P0 (사용자 보고 2026-11-08)
**타입**: Bug

## 증상

분석 화면 헤더의 New를 누르면 폴더 선택 창만 열린다. 처음 화면(Dropzone)에는 있는 GitHub URL 입력이 없어서, 분석 중에 다른 GitHub 저장소로 바꾸려면 새로고침해야 했다.

## 원인

`src/routes/+page.svelte`의 `handleNewProject`가 `showDirectoryPicker`(또는 fallback input)만 호출했다. GitHub 불러오기는 Dropzone 안에만 구현되어 있었다.

## 해결

- `NewProjectModal.svelte`: 로컬 폴더 열기 + GitHub 공개 저장소 URL 입력. 모바일·태블릿에서는 폴더 대신 M4 안내문
- `loadGitHubRepo(info, { beforeApply })`: 트리를 받아온 뒤에만 기존 프로젝트를 지운다. 잘못된 URL이면 열린 프로젝트가 그대로 남고 모달에 오류가 뜬다
- `githubLoadErrorKey(status)`: 오류 문구 매핑을 Dropzone과 모달이 공유
- i18n `newProject.*` (ko/en)

## DoD

- [x] New → 모달에 폴더 열기와 GitHub URL 입력이 보인다 (E2E, 기기 3종)
- [x] GitHub URL로 불러오면 프로젝트가 바뀐다 (E2E, GitHub API는 page.route로 대체)
- [x] 잘못된 URL이면 오류가 뜨고 열린 프로젝트가 유지된다 (E2E: 형식 오류·404 두 경로, unit `beforeApply` 미호출). 404 뒤 입력란 포커스·Escape 동작 (리뷰 W5)
- [x] unit 727·lint·svelte-check·edge tsc·build·E2E 114 전체 통과
