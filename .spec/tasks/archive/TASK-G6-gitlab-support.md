---
task_category: feature
status: To-Do
---

# TASK-G6: GitLab 저장소 URL 지원

**상태**: To-Do
**우선순위**: P1
**요구사항 ID**: G6

## 목표 (Goal)
GitHub 외에 GitLab 공개 저장소 URL 입력도 지원하여, GitLab 사용자도 URL 입력만으로 프로젝트를 분석할 수 있도록 한다.

## 배경
- 현재 GitHub만 지원 (`github.com` 도메인 정규식 매칭)
- GitLab은 GitHub 다음으로 사용률이 높은 Git 호스팅 서비스
- GitLab API는 GitHub과 유사하게 REST로 트리/파일 조회 가능
- 셀프호스팅 GitLab 인스턴스는 도메인이 임의이므로 별도 고려 필요

## 설계 방향

### Provider 추상화
```
GitProvider (interface)
  fetchTree(owner, repo, ref): FileTreeResponse
  fetchFile(owner, repo, ref, path): string
  parseUrl(url): RepoInfo | null

├── GitHubProvider  — 현재 githubLoader.ts 리팩토링
└── GitLabProvider  — 신규
```

### GitLab API 차이점
- Tree API: `GET /api/v4/projects/{id}/repository/tree?recursive=true&ref={ref}` (페이지네이션 필요, 기본 20개)
- Raw 파일: `GET /api/v4/projects/{id}/repository/files/{path}/raw?ref={ref}` 또는 `gitlab.com/{owner}/{repo}/-/raw/{ref}/{path}`
- Project ID: URL의 `owner/repo`를 URL-encode하여 사용 (`GET /api/v4/projects/{owner}%2F{repo}`)
- 중첩 그룹: `gitlab.com/group/subgroup/repo` — URL 파싱 시 마지막 세그먼트가 repo, 나머지가 namespace

### URL 파싱
- `gitlab.com` 도메인 감지 → GitLabProvider 선택
- 셀프호스팅: 향후 사용자가 도메인 + provider 타입을 지정하는 UI 추가 (이번 태스크 범위 밖)

## DoD (Definition of Done)

- [ ] G6-1: `GitProvider` 인터페이스 정의 (`src/lib/types/gitProvider.ts`)
- [ ] G6-2: 기존 `githubLoader.ts`를 `GitHubProvider` 구현체로 리팩토링
- [ ] G6-3: `GitLabProvider` 구현 — Tree API (페이지네이션 처리) + Raw 파일 fetch
- [ ] G6-4: `githubUrl.ts` → `gitUrl.ts`로 확장 — URL 도메인 기반 provider 자동 감지
- [ ] G6-5: `Dropzone.svelte` URL 입력 — placeholder, 안내 문구를 GitHub/GitLab 모두 포함하도록 변경
- [ ] G6-6: `CodeViewer` on-demand fetch — provider별 raw URL 구성
- [ ] G6-7: i18n 업데이트 (placeholder, 에러 메시지)
- [ ] G6-8: 단위 테스트 — GitLab URL 파싱 + mock API 응답

## 참고 사항
| 항목 | 위치 |
|------|------|
| 현재 GitHub 로더 | src/lib/services/githubLoader.ts |
| URL 파싱 | src/lib/utils/githubUrl.ts |
| CodeViewer fetch | src/lib/components/CodeViewer.svelte |
| GitLab API 문서 | https://docs.gitlab.com/ee/api/repositories.html |
