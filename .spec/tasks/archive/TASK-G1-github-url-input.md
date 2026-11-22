---
task_category: feature
status: Done
---

# TASK-G1: GitHub URL 입력 UI

**상태**: Done
**우선순위**: P0
**요구사항 ID**: G1

## 목표 (Goal)
랜딩 페이지에 GitHub 레포지토리 URL 입력창을 추가하여, 폴더를 드롭하지 않고도 공개 레포지토리를 즉시 분석할 수 있도록 한다.

## 배경
- 현재 Ropeman은 사용자가 로컬 폴더를 드롭/선택해야만 동작
- 오픈소스 프로젝트에 기여하려는 개발자, 코드베이스를 빠르게 이해하려는 개발자는 폴더를 먼저 clone해야 하는 마찰이 있음
- GitHub URL 입력 → 즉시 분석이 가능하면 Zero Friction이 극대화됨
- HN/Reddit 바이럴의 핵심 요소

## DoD (Definition of Done)

- [x] G1-1: Dropzone 컴포넌트에 GitHub URL 입력창 추가 (폴더 드롭과 병행)
- [x] G1-2: URL 파싱 — `https://github.com/{owner}/{repo}`, `https://github.com/{owner}/{repo}/tree/{branch}` 형식 지원
- [x] G1-3: 유효하지 않은 URL에 대한 에러 메시지 표시
- [x] G1-4: URL 입력 후 Enter 또는 "Load" 버튼 클릭 → TASK-G2의 GitHub 로더 호출
- [x] G1-5: 로딩 중 상태 표시 (기존 파일 로딩과 동일한 UI)
- [x] G1-6: 한/영 i18n (placeholder, 에러 메시지, 버튼)
- [x] G1-7: URL 파싱 유틸 단위 테스트

## 참고 사항
| 항목 | 위치 |
|------|------|
| 랜딩 페이지 | src/lib/components/Dropzone.svelte |
| 프로젝트 로딩 진입점 | src/routes/+page.svelte |
| i18n | src/lib/stores/i18nStore.svelte.ts |
| testLoader (참고) | src/lib/services/testLoader.ts |
