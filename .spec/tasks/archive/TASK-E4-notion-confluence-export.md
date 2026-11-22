---
task_category: feature
status: To-Do
---

# TASK-E4: Notion / Confluence 포맷 내보내기

**상태**: To-Do
**우선순위**: P2
**요구사항 ID**: E4

## 목표 (Goal)
분석 결과를 Notion 페이지 또는 Confluence 위키 마크업으로 내보내어 팀 문서 시스템과 통합한다.

## 배경
- 기업 사용자의 대다수는 Notion 또는 Confluence 사용
- Markdown export만으로는 임베드 품질이 떨어짐
- 각 플랫폼에 최적화된 포맷 필요

## DoD (Definition of Done)

### Notion
- [ ] E4-1: Notion API 토큰 입력 UI (설정에 저장, localStorage)
- [ ] E4-2: 페이지 생성 API 호출 (`POST /v1/pages`)
- [ ] E4-3: 블록 구조 생성 — heading, callout, bulleted_list, code (mermaid)
- [ ] E4-4: 부모 페이지 ID 입력 받기

### Confluence
- [ ] E4-5: Confluence 스토리지 포맷 또는 Wiki markup 생성
- [ ] E4-6: `{projectName}-confluence.xml` 다운로드 (import용)

### 공통
- [ ] E4-7: 내보내기 대상 선택 UI (Markdown/HTML/PDF/Notion/Confluence)

## 참고 사항
| 항목 | 위치 |
|------|------|
| Notion API | https://developers.notion.com/reference |
| Confluence storage | https://confluence.atlassian.com/doc/confluence-storage-format-790796544.html |
| 기존 Markdown 베이스 | TASK-E1 |

## 결정 필요 사항
- Notion API 키를 브라우저에서 직접 호출 (CORS 이슈) vs Edge Worker 경유
- 우선순위가 낮은 만큼 MVP에서 제외 가능
