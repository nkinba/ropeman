---
task_category: infra
status: To-Do
---

# TASK-CI-A2: GitHub Webhook 수신

**상태**: To-Do
**우선순위**: P2
**요구사항 ID**: CI-A2

## 목표 (Goal)
사용자가 GitHub 레포에 Ropeman webhook을 등록하면, push 이벤트 시 자동으로 해당 레포를 재분석하여 공유 링크를 갱신한다.

## 배경
- GitHub Action 방식(CI-A1)은 사용자가 workflow 파일을 추가해야 함
- Webhook 방식은 레포 설정에서 URL만 등록하면 되어 더 간편
- GitHub Action보다 범용성 낮지만 non-invasive

## DoD (Definition of Done)

- [ ] CI-A2-1: `edge-proxy/src/webhook.ts` 생성
- [ ] CI-A2-2: `POST /webhook/github` 엔드포인트
- [ ] CI-A2-3: GitHub webhook secret 검증 (HMAC SHA256)
- [ ] CI-A2-4: push 이벤트 파싱 → 레포 정보 추출
- [ ] CI-A2-5: 등록된 레포인지 확인 (KV에 webhook 등록 정보 저장)
- [ ] CI-A2-6: 재분석 트리거 — Edge Worker 내부에서 GitHub loader 호출
- [ ] CI-A2-7: 결과를 고정 slug에 덮어쓰기 (레포당 고정 URL)
- [ ] CI-A2-8: 사용자 설정 페이지 (`/settings/webhooks`) — webhook URL 생성/조회

## 참고 사항
| 항목 | 위치 |
|------|------|
| GitHub Webhook 문서 | https://docs.github.com/en/webhooks |
| 기존 Edge Workers | edge-proxy/src/ |
| 공유 API | TASK-S1 |

## 의존성
- TASK-S1 (공유 API)
- TASK-G4 (서버 측 GitHub 로더)
