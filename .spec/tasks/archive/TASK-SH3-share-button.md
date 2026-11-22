---
task_category: feature
status: Done
---

# TASK-SH3: 공유 버튼 UI + Docs/Help 문서 반영

**상태**: Done
**우선순위**: P0
**요구사항 ID**: SH3

## 목표 (Goal)
헤더에 Share 버튼을 추가하여 현재 분석 결과를 공유 링크로 변환하고 클립보드에 복사한다. 신규 기능(GitHub URL, Share)을 Docs/Help 문서에 반영한다.

## 배경
- TASK-SH1, SH2에서 백엔드 인프라와 뷰어가 준비됨
- 사용자가 실제로 공유 링크를 생성하고 복사할 수 있는 UI가 필요
- 공유는 분석이 완료된 후에만 가능

## DoD (Definition of Done)

### Share 버튼 UI
- [x] SH3-1: Header에 Share 아이콘 버튼 추가
- [x] SH3-2: 분석 결과(`semanticStore.currentLevel`)가 없으면 disabled
- [x] SH3-3: 클릭 시 ShareDialog 오픈 (확인 → 로딩 → 성공/에러)
- [x] SH3-4: snapshot 생성 → POST /share → slug 수신 → 공유 URL 표시
- [x] SH3-5: Copy Link 버튼 (`navigator.clipboard`) + 복사 완료 피드백
- [x] SH3-6: Open in new tab 버튼
- [x] SH3-7: 에러 처리 (rate limit, 크기 초과) + 사전 1MB 체크
- [x] SH3-8: i18n (ko/en) — 버튼 label, 다이얼로그 텍스트
- [x] SH3-9: 공유 생성 전 확인 다이얼로그

### Docs/Help 문서 반영
- [x] SH3-10: `src/content/docs/ko/getting-started.md` — GitHub URL 섹션 추가
- [x] SH3-11: `src/content/docs/en/getting-started.md` — 동일
- [x] SH3-12: `src/content/docs/ko/faq.md` — GitHub URL, 공유 FAQ 2개 추가
- [x] SH3-13: `src/content/docs/en/faq.md` — 동일
- [x] SH3-14: `src/lib/components/HelpModal.svelte` — FAQ 탭에 2개 항목 추가
- [x] SH3-15: 내부 기술스택 노출 금지 (Cloudflare, KV, Worker 등)

## 참고 사항
| 항목 | 위치 |
|------|------|
| Header | src/lib/components/Header.svelte |
| ShareDialog | src/lib/components/ShareDialog.svelte |
| i18n | src/lib/stores/i18nStore.svelte.ts (ShareTranslations) |
| Docs 콘텐츠 | src/content/docs/{ko,en}/ |
