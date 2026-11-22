---
task_category: bugfix
cover: "[[task-cover-bugfix.png]]"
status: Done
---

# TASK-ISS003: a11y 라벨 미연결

**상태**: Done
**우선순위**: P1
**요구사항 ID**: ISS003

## 목표 (Goal)
SettingsModal, ConnectModal 등에서 label-control이 미연결된 접근성(a11y) 경고를 해결.

## DoD (Definition of Done)

### 기능 기준
- [ ] SettingsModal의 모든 폼 요소에 `<label>` 또는 `aria-label`이 연결된다
- [ ] ConnectModal의 모든 폼 요소에 `<label>` 또는 `aria-label`이 연결된다
- [ ] 빌드 시 a11y 경고가 발생하지 않는다

### 흐름 기준
- [ ] 스크린 리더에서 각 폼 요소의 용도가 정확히 안내된다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 설정 모달 | `src/lib/components/SettingsModal.svelte` |
| 연결 모달 | `src/lib/components/ConnectModal.svelte` |
| 관련 NFR | NFR-5 (접근성) |
