---
task_category: feature
status: Done
---

# TASK-E3: PDF 내보내기

**상태**: Done (2026-04-16)
**우선순위**: P0
**요구사항 ID**: E3

## 목표 (Goal)
아키텍처 문서를 PDF로 내보내어 인쇄, 이메일 첨부, 공식 문서로 활용할 수 있도록 한다.

## 배경
- 테크 리드/아키텍트가 관리자에게 공유하기 적합한 포맷
- Markdown보다 공식적인 느낌, HTML보다 일반인 친화적

## DoD (Definition of Done)

- [ ] E3-1: 접근 방식 결정 — 옵션 A: 브라우저 print API, 옵션 B: 클라이언트 측 jsPDF + html2canvas
- [ ] E3-2: PDF 전용 레이아웃 템플릿 (프린트 미디어 쿼리)
- [ ] E3-3: 표지 (프로젝트명, 생성일, 로고)
- [ ] E3-4: 목차 (도메인 목록)
- [ ] E3-5: 도메인별 페이지 — 다이어그램 + 설명 + 파일 목록
- [ ] E3-6: 페이지 번호, 푸터
- [ ] E3-7: Export 버튼 추가
- [ ] E3-8: `{projectName}-architecture.pdf` 다운로드

## 참고 사항
| 항목 | 위치 |
|------|------|
| 옵션 A: print API | window.print() + @media print CSS |
| 옵션 B: jsPDF | https://github.com/parallax/jsPDF |
| 옵션 B: html2canvas | https://github.com/niklasvh/html2canvas |
