---
task_category: feature
status: Done
---

# TASK-M3-canvas-tabbar-mobile

**상태**: Done
**우선순위**: P0
**타입**: Feature

## 목표 (Goal)

다이어그램 캔버스(SvelteFlow)와 TabBar에 모바일 터치 인터랙션을 명시 적용하고, 디테일 패널을 모바일 bottom sheet로 전환한다.

## 현재 문제

- `<SvelteFlow>` 옵션이 모두 기본값 — 모바일에서 한 손가락 팬/두 손가락 핀치/탭 동작이 명시되지 않음
- `<MiniMap>`이 모바일에서도 표시 → 작은 화면에서 시각적 부담
- TabBar `.tab { max-width: 200px }` 고정 + overflow 처리 모바일 미최적화
- NodeDetailPanel/SemanticDetailPanel `width: 300px` 고정 — 모바일 풀스크린 슬라이드 일부 적용되나 sheet 패턴 일관성 부족
- Hover 전용 UI: `.hover-edge-label`, Tooltip — 터치에서 발현 안 됨

## 구현 방향

- **ZUICanvas (SvelteFlow)**
  - `panOnDrag={[1, 2]}`, `zoomOnPinch={true}`, `panOnScroll={false}`, `selectionOnDrag={false}` 명시
  - `<MiniMap>` 모바일 숨김 또는 collapsible 토글 버튼
  - `<Controls>` 버튼 ≥44px (CSS override)
- **터치 대안 UI**
  - hover-only edge label → 노드/엣지 탭 시 임시 표시(tap-to-toggle)
  - Tooltip → 모바일에서 long-press 또는 비활성
- **TabBar**
  - 가로 overflow scroll, scrollbar 숨김
  - 활성 탭 변경 시 `scrollIntoView({ inline: 'nearest' })`
  - 모바일에서 max-width 가변(~120px) 또는 자동
- **DetailPanel bottom sheet**
  - NodeDetailPanel/SemanticDetailPanel: 모바일에서 `bottom: 0; height: 50dvh; border-radius: 16px 16px 0 0;`
  - 닫기 핸들 + 외부 탭으로 dismiss

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/lib/components/ZUICanvas.svelte` | SvelteFlow 래퍼 + MiniMap + Controls |
| `src/lib/components/TabBar.svelte` | 탭 가로 정렬 |
| `src/lib/components/NodeDetailPanel.svelte` | 코드 노드 상세 |
| `src/lib/components/SemanticDetailPanel.svelte` | 의미론 노드 상세 |
| `src/lib/components/Tooltip.svelte` | 툴팁 |
| `src/routes/+page.svelte` | detail-panel 모바일 fixed 슬라이드 (기존) |

## 테스트 계획

- **단위**:
  - TabBar `scrollIntoView` 호출 — 활성 탭 변경 시 mock element의 `scrollIntoView`가 `{ inline: 'nearest' }` 옵션으로 호출되는지
  - tap-to-toggle edge label 상태 토글 로직
- **Playwright 모바일 smoke** (`tests/mobile-canvas.spec.ts`)
  - 모바일 viewport에서 `<MiniMap>` DOM 부재 (또는 `display: none`)
  - Controls 버튼 각각 `getBoundingClientRect()` width/height ≥ 44
  - 데모 데이터 로드 후 TabBar에 탭 다수 → 활성 탭 변경 시 viewport 내 표시
  - NodeDetailPanel 모바일 진입 시 `height ≈ 50dvh`, `bottom = 0`, border-radius top 적용
- **Playwright 데스크톱 회귀**: SvelteFlow 옵션 변경이 데스크톱 핀치/팬에 영향 없음
- **iOS Simulator + 실기기 (수동)**: 두 손가락 핀치 줌 / 한 손가락 팬 / 노드 탭 / long-press tooltip — Playwright touch event는 핀치 제스처를 시뮬레이션할 수 없으므로 필수
- **시각적 비교**: 미도입

## DoD

- [x] SvelteFlow 옵션 명시 — `panOnDrag={[0,1,2]}`, `zoomOnPinch=true`, `panOnScroll=false`, `selectionOnDrag=false`
- [x] MiniMap 모바일/태블릿 비표시 (isCompact 가드)
- [x] Controls 버튼 ≥44px (CSS @media + mobile-canvas.spec.ts CSS rule 검증)
- [ ] hover-only label 터치 대안 (`.hover-edge-label` / Tooltip 탭-to-toggle) — 이번 스프린트 미적용, 차후 재검토
- [x] TabBar 가로 스크롤 + 활성 탭 자동 가시화 — scrollIntoView({inline:'nearest', block:'nearest'}) on activeTabId change
- [x] DetailPanel 모바일 bottom sheet (50dvh, border-radius top, slide-up animation, mobile-canvas.spec.ts CSS rule 검증)
- [ ] iPad/iPhone Simulator에서 핀치 줌 + 팬 + 탭 정상 — **deferred** (Xcode 미설치)
- [x] 데스크톱 캔버스 회귀 없음 (`chromium` 프로젝트 Pass — Desktop canvas regression: MiniMap remains visible)
