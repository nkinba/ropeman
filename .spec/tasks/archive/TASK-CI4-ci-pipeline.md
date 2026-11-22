---
task_category: quality
cover: "[[task-cover-quality.png]]"
status: Done
---

# TASK-CI4: CI 파이프라인

**상태**: Done
**우선순위**: P0
**요구사항 ID**: CI4

## 목표 (Goal)
GitHub Actions 워크플로우로 PR 시 lint → type-check → build → test:unit → test:e2e를 자동 실행하는 CI 파이프라인 구축.

## DoD (Definition of Done)

### 기능 기준
- [x] CI4-1: GitHub Actions 워크플로우 (PR 시 자동 실행)
- [x] CI4-2: 빌드 검증 단계 (`npm run build` 성공 확인)
- [x] CI4-3: 타입 체크 단계 (`svelte-check` + `tsc --noEmit`)
- [x] CI4-4: 린트 검증 단계 (`npm run lint` 통과 확인)
- [x] CI4-5: 단위 테스트 단계 (`npm run test:unit` 통과 확인)
- [x] CI4-6: E2E 테스트 단계 (`npm run test:e2e` 통과 확인)
- [ ] CI4-7: 커버리지 리포트 (커버리지 결과를 PR 코멘트로 게시) (P2)

### 흐름 기준
- [x] PR 생성/업데이트 시 GitHub Actions가 자동으로 전체 파이프라인을 실행한다
- [ ] 모든 단계 통과 시에만 머지 가능하다 (branch protection rule 별도 설정 필요)
- [x] 워크플로우 실행 시간 5분 이내 목표 (10분 timeout 설정)

## 참고 사항
| 항목 | 위치 |
|------|------|
| 선행 태스크 | TASK-CI1 (린트), TASK-CI2 (단위 테스트), TASK-CI3 (E2E) |
| 워크플로우 파일 (예정) | `.github/workflows/ci.yml` |
