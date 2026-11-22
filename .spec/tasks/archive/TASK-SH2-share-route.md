---
task_category: feature
status: Done
---

# TASK-SH2: 공유 URL 라우트 (/share/{slug})

**상태**: Done
**우선순위**: P0
**요구사항 ID**: SH2

## 목표 (Goal)
`/share/{slug}` URL로 접근 시 저장된 분석 결과를 읽기 전용으로 표시하는 SvelteKit 라우트를 추가한다.

## 배경
- TASK-SH1에서 저장된 snapshot을 불러와 표시
- 공유 받은 사람이 로그인이나 API 키 없이 즉시 다이어그램을 볼 수 있어야 함
- OG 메타태그로 SNS 공유 시 미리보기 제공

## DoD (Definition of Done)

- [x] SH2-1: `src/routes/share/[slug]/+page.svelte` 생성
- [x] SH2-2: onMount에서 Edge Worker `GET /share/{slug}` 호출 → snapshot 로드
- [x] SH2-3: snapshot을 semanticStore에 주입 + 타입 검증
- [x] SH2-4: 읽기 전용 UI — 독자적 Header (Analyze 버튼 없음), "내 프로젝트 분석하기" CTA
- [x] SH2-5: OG 메타태그 (title, description, og:type)
- [x] SH2-6: 404 처리 — 잘못된 slug 시 안내 페이지
- [x] SH2-7: 드릴다운 지원 — `setCachedLevel()`로 전 레벨 캐시 복원
- [x] SH2-8: prerender=false 설정 (동적 라우트)

## 범위 제외
- OG 이미지 동적 렌더링 (P2 후순위) — 정적 메타태그만 사용

## 참고 사항
| 항목 | 위치 |
|------|------|
| 공유 뷰어 라우트 | src/routes/share/[slug]/+page.svelte |
| prerender 설정 | src/routes/share/[slug]/+page.ts |
| 시맨틱 스토어 | src/lib/stores/semanticStore.svelte.ts (setCachedLevel 추가) |
| 공유 API | TASK-SH1 |
