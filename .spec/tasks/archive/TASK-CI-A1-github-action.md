---
task_category: infra
status: To-Do
---

# TASK-CI-A1: GitHub Action 퍼블리시

**상태**: To-Do
**우선순위**: P1
**요구사항 ID**: CI-A1

## 목표 (Goal)
`ropeman/analyze-action` GitHub Action을 퍼블리시하여, 사용자가 자신의 레포에 CI로 등록하면 PR/push 시 자동으로 아키텍처 분석이 수행되고 링크가 PR 코멘트로 첨부되도록 한다.

## 배경
- 방향 B의 리텐션 핵심 — 코드 변경 시마다 자동으로 아키텍처 문서 갱신
- 개발 팀이 PR 리뷰 시 "이 PR이 어느 도메인에 영향을 미치는가?"를 시각적으로 확인
- 무료 + GitHub Marketplace 노출 → 유저 유입 채널

## DoD (Definition of Done)

- [ ] CI-A1-1: 별도 레포지토리 `ropeman/analyze-action` 생성
- [ ] CI-A1-2: `action.yml` — 입력(github token, ropeman api key 옵션), 출력(share_url)
- [ ] CI-A1-3: action 스크립트 — Node.js 기반
  - 레포 체크아웃
  - Ropeman CLI 또는 API 호출 → snapshot 생성 → share slug 획득
  - PR 코멘트로 링크 첨부 (`@ropeman/analyze: https://ropeman.dev/share/xxx`)
- [ ] CI-A1-4: Action을 위한 공식 API 엔드포인트 필요 (TASK-S1과 연동)
- [ ] CI-A1-5: README + 예제 workflow yaml
- [ ] CI-A1-6: GitHub Marketplace 퍼블리시
- [ ] CI-A1-7: Ropeman 공식 README에 "CI integration" 섹션 추가

## 참고 사항
| 항목 | 위치 |
|------|------|
| GitHub Action 문서 | https://docs.github.com/en/actions/creating-actions |
| Marketplace 퍼블리시 | https://docs.github.com/en/actions/creating-actions/publishing-actions-in-github-marketplace |
| 공유 API | TASK-S1 |

## 의존성
- TASK-S1 (공유 API)
- TASK-G2 (GitHub 로더가 CLI화 되어야 함 — 별도 Task 검토 필요)
