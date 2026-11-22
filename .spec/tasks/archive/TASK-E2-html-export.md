---
task_category: feature
status: Done
---

# TASK-E2: 독립 HTML 내보내기

**상태**: Done (2026-04-16)
**우선순위**: P0
**요구사항 ID**: E2

## 목표 (Goal)
분석 결과를 단일 HTML 파일로 내보내어 서버 없이도 브라우저에서 인터랙티브 다이어그램을 볼 수 있도록 한다.

## 배경
- 오프라인 배포 니즈 (회사 내부망, 이메일 첨부)
- Markdown은 정적 텍스트, HTML은 인터랙티브 탐색 가능
- 단일 파일이어야 배포 편의성 확보 (외부 의존성 인라인)

## DoD (Definition of Done)

- [ ] E2-1: `src/lib/services/htmlExporter.ts` 생성
- [ ] E2-2: HTML 템플릿 — 최소한의 viewer (SvelteFlow 대체 가능한 가벼운 그래프 라이브러리)
- [ ] E2-3: snapshot 데이터를 `<script>` 태그로 인라인 주입
- [ ] E2-4: 스타일 인라인 또는 CDN 의존성 명시
- [ ] E2-5: 드릴다운 지원 (JS로 상태 전환)
- [ ] E2-6: Export 버튼 추가
- [ ] E2-7: Blob 다운로드 — `{projectName}-architecture.html`
- [ ] E2-8: 파일 크기 최적화 (< 500KB 목표)

## 참고 사항
| 항목 | 위치 |
|------|------|
| 참고 라이브러리 | cytoscape.js (경량), vis-network |
| 시맨틱 데이터 | src/lib/stores/semanticStore.svelte.ts |
| Export UI | src/lib/components/ExportController.svelte |

## 결정 필요 사항
- 인터랙티브 라이브러리 선택 (SvelteFlow 번들링 vs 경량 대안)
- CDN 의존 허용 여부
