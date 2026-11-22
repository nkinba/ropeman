---
task_category: bugfix
cover: "[[task-cover-bugfix.png]]"
status: Done
---

# TASK-ISS004: PNG/SVG 다운로드 정상화

**상태**: Done
**우선순위**: P0
**요구사항 ID**: ISS004

## 문제
1. **SVG export가 edges만 캡처** — `querySelector('svg.svelte-flow__edges')`로 간선 SVG만 추출, 노드(HTML div) 누락
2. **PNG export에서 CSS 변수 미해석** — `inlineStyles()`가 CSS custom properties를 복사하지 못함
3. **UI 요소 포함** — minimap, controls, background grid가 export에 포함됨

## 설계

### 접근: `html-to-image` + SvelteFlow viewport API

1. `html-to-image` 라이브러리 도입 (~4KB, zero-dep)
   - foreignObject 방식을 올바르게 처리, CSS 변수 해석
   - `toPng()`, `toSvg()` 제공

2. SvelteFlow의 `useSvelteFlow()` → `getNodes()`, `getNodesBounds()` + `@xyflow/system`의 `getViewportForBounds()` 활용
   - export 대상: `.svelte-flow__viewport` (nodes + edges만 포함, UI chrome 제외)
   - bounds 계산 → 모든 노드가 포함되는 최적 viewport 설정

3. `ExportController.svelte` 신규 — `<SvelteFlow>` 자식으로 배치
   - `useSvelteFlow()`는 SvelteFlow 자식 컴포넌트에서만 호출 가능
   - export 함수를 콜백으로 부모(ZUICanvas)에 전달

4. `nodeFilter`로 minimap/controls/background/panel 제외

## DoD (Definition of Done)

### 기능 기준
- [ ] ISS004-1: PNG export — 모든 노드+간선이 정상적으로 포함된 PNG 다운로드
- [ ] ISS004-2: SVG export — 모든 노드+간선이 포함된 SVG 다운로드
- [ ] ISS004-3: CSS 스타일 정상 반영 — 테마 색상, 노드 색상이 export에 반영
- [ ] ISS004-4: UI chrome 제외 — minimap, controls, background grid 미포함
- [ ] ISS004-5: File System Access API 유지 — 기존 저장 다이얼로그 동작 유지

### 흐름 기준
- [ ] PNG/SVG 다운로드 시 모든 노드와 간선이 포함된다
- [ ] 다크/라이트 테마 전환 후 export 색상이 정상 반영된다

## 수정 파일
| 파일 | 변경 |
|------|------|
| `package.json` | `html-to-image` 의존성 추가 |
| `src/lib/services/exportService.ts` | `html-to-image` 기반으로 재작성 |
| `src/lib/components/ExportController.svelte` | **신규** — SvelteFlow 자식, export 함수 제공 |
| `src/lib/components/ZUICanvas.svelte` | ExportController 통합, export 핸들러 교체 |
