---
task_category: design
status: Done
---

# TASK-DS-design-refine

**상태**: Done (2026-11-09, 스프린트 2026-11-09-01. 구현 `c676f61`·`b1eb001`·`df08a1f`, 리뷰 수정 `67e22a2`·`89ea422`)
**우선순위**: P0 (사용자 결정 2026-11-09: B안 → C안까지)
**타입**: Design

## 배경

조사 문서 [`design/2026-11-09-jakub-refine-research.md`](../../design/2026-11-09-jakub-refine-research.md)의 선택지 A/B/C 중 사용자가 B를 고른 뒤 C까지 넓혔다. 기준은 interfaces 플러그인 리뷰([`design/2026-11-09-interfaces-review.md`](../../design/2026-11-09-interfaces-review.md))와 impeccable 비평(25/40).

## 해결

- **B (톤 전환)**: 중립 회색 + 강조색 하나, 유리·빛 효과 제거, 대문자 라벨 49곳 정리, 랜딩 접근성(라벨, 알림, 포커스, 동작 줄이기), 휴대폰 헤더 넘침, 미니맵 테마
- **로고 → 처음 화면**: 분석 화면에서 로고를 누르면 확인 창(`ConfirmDialog`, 네이티브 dialog) 후 처음 화면으로. 선택한 노드의 이웃은 어둡게 하지 않음
- **C (캔버스·랜딩·갤러리·휴대폰)**: 노드 카드 재설계와 "열기" 버튼, 멀리서는 심볼 칩 숨김, 실선 연결, 상세 패널 i18n·파일 이름 축약, 실제 갤러리 스냅샷 히어로, 갤러리 미리보기 이미지·대표 카드·한국어 설명, 휴대폰 위→아래 배치와 아래 시트

## DoD

- [x] interfaces 리뷰 HIGH 7건 수정, 랜딩·헤더 대비 4.5:1 미만 0건 (다크·라이트, 320·375px)
- [x] 320·375·390px 가로 넘침 0
- [x] impeccable detect: 바뀐 UI 파일 0건
- [x] 리뷰 2회 (0C/4W/6S, 0C/4W/6S), Warning 전부 수정
- [x] unit 741, E2E 123 passed / 15 skipped, build 통과

## 남김

- 분석 화면에 h1 없음 (프로젝트 이름 위치와 함께 결정)
- dagre 연결선이 카드를 가로지르는 경우
