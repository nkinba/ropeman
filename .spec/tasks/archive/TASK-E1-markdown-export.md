---
task_category: feature
status: Done
---

# TASK-E1: Markdown 내보내기

**상태**: Done (2026-04-16)
**우선순위**: P0
**요구사항 ID**: E1

## 목표 (Goal)
시맨틱 분석 결과를 Markdown 문서로 내보내어 GitHub README, Notion, 블로그 등에 붙여넣을 수 있도록 한다.

## 배경
- 방향 B "아키텍처 문서 자동화"의 핵심
- 일회성 시각화가 아닌 영구적인 문서 산출물 제공
- Mermaid 다이어그램 블록으로 변환하면 GitHub에서 바로 렌더링

## DoD (Definition of Done)

- [ ] E1-1: `src/lib/services/markdownExporter.ts` 생성
- [ ] E1-2: 최상위 레벨 Mermaid 그래프 생성 (`graph LR` 또는 `flowchart LR`)
- [ ] E1-3: 각 도메인별 섹션
  - 제목 (도메인명)
  - 설명 (AI가 생성한 description)
  - 파일 목록 (markdown 리스트)
  - 주요 심볼 (code span)
- [ ] E1-4: 드릴다운된 하위 레벨도 중첩 섹션으로 포함 (옵션)
- [ ] E1-5: 프론트매터 (프로젝트명, 생성일시, 파일 수)
- [ ] E1-6: ExportController 또는 Settings에 "Markdown 내보내기" 버튼 추가
- [ ] E1-7: Blob 다운로드 — `{projectName}-architecture.md`
- [ ] E1-8: 단위 테스트 — snapshot 기반

## 참고 사항
| 항목 | 위치 |
|------|------|
| 시맨틱 스토어 | src/lib/stores/semanticStore.svelte.ts |
| 기존 export | src/lib/services/exportService.ts (PNG/SVG) |
| Export UI | src/lib/components/ExportController.svelte |
| Mermaid 문법 | https://mermaid.js.org/syntax/flowchart.html |
