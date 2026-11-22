---
task_category: design
cover: "[[task-cover-design.png]]"
status: Done
---

# TASK-D1: 디자인 아이덴티티 확립 및 UI 개선

**상태**: Done
**우선순위**: —
**요구사항 ID**: D1

## 목표 (Goal)
'AI Generated' 스러운 범용 디자인에서 벗어나, Ropeman 고유의 시각적 아이덴티티와 일관된 디자인 시스템을 구축한다.

## 배경
- 현재 UI는 기능 구현 중심으로 빠르게 조립되어, 일관된 디자인 언어가 부재
- Catppuccin 색상 팔레트를 사용하지만 체계적으로 적용되지 않음
- 모달, 카드, 버튼 등의 스타일이 컴포넌트마다 제각각
- "코드 시각화 도구"라는 제품 컨셉이 UI에서 명확히 드러나지 않음

## DoD (Definition of Done)

### 디자인 컨셉 정의
- [x] D1-1: 제품 컨셉 문서 작성 (.spec/references/design-concept.md)
  - 타겟 사용자 페르소나
  - 디자인 키워드 (예: Developer-first, Blueprint, Technical Clarity)
  - 참고 레퍼런스 (기존 개발자 도구, 코드 에디터 등)
  - 컬러 시스템 정의 (Primary, Secondary, Accent, Semantic colors)

### 디자인 시스템 구축
- [x] D1-2: CSS 변수 체계 정리 — 15개 컴포넌트 150+ 하드코딩 색상을 CSS 변수로 통일
- [x] D1-3: 공통 컴포넌트 스타일 표준화 — 17개 global 클래스, 6개 모달 적용
- [x] Stitch 정본 HTML 전수 반영 (100+ CSS 수정, Material Symbols 추가)

### UI 개선
- [x] D1-4: 메인 레이아웃 개선 — Header 48px, Sidebar 280px, Canvas surface-low, DetailPanel 300px
- [x] D1-5: 시맨틱 노드 디자인 개선 — 256px, accent bar 4px, uppercase, accent badge
- [x] D1-6: 빈 상태(Empty state) 디자인 — 48px headline, SVG dropzone, feature cards, language pills
- [x] D1-7: 로딩/프로그레스 UX 통일 — Loading card, Analysis pill 2줄, StatusBar, Canvas dimming

### 품질 기준
- [x] 모든 모달/카드/버튼이 통일된 디자인 토큰 사용
- [x] 하드코딩 색상 값 최소화 (CSS 변수 사용률 90%+)
- [x] 다크/라이트 테마 모두 정상 동작
- [x] `npm run build` 성공

## 참고 사항
| 항목 | 위치 |
|------|------|
| 현재 테마 CSS 변수 | src/routes/+layout.svelte |
| 노드 컴포넌트 | src/lib/components/nodes/SemanticNode.svelte |
| 모달 컴포넌트 | src/lib/components/*Modal.svelte |
| 설정 스토어 (테마) | src/lib/stores/themeStore.ts |
