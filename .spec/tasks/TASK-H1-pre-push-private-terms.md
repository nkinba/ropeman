---
task_category: harness
status: To-Do
---

# TASK-H1-pre-push-private-terms

**상태**: To-Do
**우선순위**: P1 (2026-11-23: `unit/2026-11-13-01/private-terms-check` 리뷰 W2에서 이월)
**타입**: Harness
**맥락**: [`../reviews/2026-11-13-01-review.md`](../reviews/2026-11-13-01-review.md)의 비공개 금지어 검사 절, 하네스 평가 B10

## 목표 (Goal)

커밋 단계 hook을 거치지 않고 만들어진 커밋도 비공개 금지어 검사를 받게 한다.

## 배경

`scripts/check-private-terms.mjs`는 pre-commit, commit-msg, pre-merge-commit에서 돈다. rebase와 cherry-pick은 이 hook들을 부르지 않고, `git commit --no-verify`는 모두 건너뛴다. 리뷰어가 세 경우 모두 금지어가 든 커밋이 만들어지는 것을 재현했다.

## 범위

1. pre-push에서 내보낼 커밋 범위(원격 SHA..로컬 SHA, 새 브랜치면 `--not --remotes`)의 커밋 메시지와 추가된 줄을 같은 금지어 목록으로 검사한다.
2. `.husky/pre-push`가 공개될 때(`.spec` 공개 PR) 함께 넣는다. 기존 스프린트 마무리 검사와 한 hook에서 차례로 돈다.

## DoD

- [ ] `--no-verify`로 만든 금지어 커밋, cherry-pick, rebase한 커밋을 push하면 막힌다 (임시 저장소에서 실제 push로 확인)
- [ ] 목록이 없으면 push에 영향이 없다
- [ ] `git push --no-verify`는 막을 수 없다는 한계를 스크립트 머리말에 적는다
