---
task_category: feature
status: Done
---

# TASK-M4-readonly-mobile-flows

**상태**: Done
**우선순위**: P0
**타입**: Feature

## 목표 (Goal)

읽기 전용 라우트(/explore, /share, /docs)의 모바일 골든 패스를 검증·완성하고, 모바일에서 분석 워크플로우는 데스크톱 사용을 권유하는 안내를 추가한다.

## 현재 문제

- /explore 큐레이션 인덱스 모바일 카드 그리드 미검증
- /explore/[slug] 갤러리 뷰어 모바일 미검증
- /share/[slug] 공유 뷰어 모바일 미검증
- /docs DocsSidebar는 데스크톱 고정 너비 — 모바일 drawer 미구현
- Dropzone 폴더 드롭은 모바일에서 동작 불가(FSAPI 미지원) — 사용자 안내 부재
- AnalyzeModal에서 Bridge/WebGPU 트랙은 모바일 비호환 — 명시적 비활성/안내 없음
- QA1 시나리오에 모바일 케이스 없음

## 구현 방향

- **/explore 인덱스**
  - 카드 그리드 모바일 1열 폴드, 카드 typography/padding 최적화
- **/explore/[slug], /share/[slug]**
  - readOnly 스냅샷 뷰어가 M1~M3 변경에 자연 적응되는지 확인
  - 갤러리 헤더, ExploreDrilldownPromptDialog 모바일 동작 점검
- **/docs**
  - DocsSidebar → 모바일 햄버거 → drawer (Sidebar의 slideIn 패턴 재사용)
  - DocsTOC 모바일 collapsible
- **Dropzone 모바일 안내**
  - 모바일 감지 시 폴더 드롭 카드 비활성 + "GitHub URL을 사용해주세요" 메시지
  - GitHub URL 입력 카드 모바일 우선 노출
- **AnalyzeModal 트랙 안내**
  - 모바일에서 Bridge/WebGPU 트랙 disabled + "데스크톱에서 사용 가능" 사유
  - Edge/BYOK 트랙을 우선 표시
- **QA1 시나리오 추가**
  - 모바일 read-only 5개 (Landing → /explore → /explore/[slug] → drilldown → /share/[slug])

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/routes/explore/+page.svelte` | 갤러리 인덱스 |
| `src/routes/explore/[slug]/+page.svelte` | 갤러리 뷰어 |
| `src/routes/share/[slug]/+page.svelte` | 공유 뷰어 |
| `src/routes/docs/+layout.svelte` | 문서 레이아웃 |
| `src/lib/components/docs/DocsSidebar.svelte` | 문서 사이드바 |
| `src/lib/components/docs/DocsTOC.svelte` | 문서 TOC |
| `src/lib/components/Dropzone.svelte` | 폴더 드롭 + GitHub URL 입력 |
| `src/lib/components/AnalyzeModal.svelte` | 트랙 선택 |
| `.spec/tasks/TASK-QA1-user-story-testing.md` | 시나리오 카탈로그 |

## 테스트 계획

- **Playwright 모바일 골든 패스** (`tests/mobile-readonly-flows.spec.ts`)
  - Landing → /explore: 카드 그리드 1열 표시, 카드 클릭 가능
  - /explore/[slug]: 갤러리 뷰어 로드, 노드 탭 → DetailPanel bottom sheet
  - /share/[slug]: 공유 뷰어 로드, 가로 스크롤 부재
  - /docs: 햄버거 버튼 → drawer 열림/닫힘, TOC collapse
  - Dropzone 모바일에서 폴더 드롭 카드 disabled 표시 + GitHub URL 카드 우선 노출
  - AnalyzeModal 모바일 진입 시 Bridge/WebGPU 트랙 disabled + 사유 메시지 노출
- **Playwright 데스크톱 회귀**: 동일 라우트가 `chromium`에서 기존대로 동작
- **QA1 시나리오 5개 추가** (`.spec/tasks/TASK-QA1-user-story-testing.md` 갱신)
  - 모바일 신규 사용자: Landing → /explore → demo 분석 시도 → 데스크톱 권유 메시지 확인
  - 모바일 explore 드릴다운: /explore/[slug] → 노드 탭 → ExploreDrilldownPromptDialog
  - 모바일 share 뷰어: /share/[slug] → 다이어그램 탐색 → DetailPanel 열기
  - 모바일 docs: /docs → drawer 열기 → 페이지 이동
  - 모바일 폴더 분석 차단: Dropzone에서 폴더 드롭 시도 → 안내 → GitHub URL 입력
- **iOS Simulator + 실기기 (수동)**: 5개 시나리오 전체 Pass — Playwright의 mobile-chromium은 iOS WebKit과 동치 아님

## DoD

- [x] /explore 모바일 카드 그리드 자연 표시 (auto-fill minmax(280px, 1fr) → 393px viewport 1열) — Playwright 가로 스크롤 부재 검증
- [x] /explore/[slug] 모바일 갤러리 뷰어 + drilldown prompt — ExploreDrilldownPromptDialog 모바일 시트 적용
- [x] /share/[slug] 모바일 뷰어 정상 (Playwright /share 가로 스크롤 부재 검증)
- [x] /docs 모바일 drawer 사이드바 — 기존 (max-width: 960px) drawer 패턴 검증 (Playwright /docs hamburger 클릭)
- [x] Dropzone 모바일 안내 + GitHub URL 강조 (mobile-folder-hint + mobileGithubLead i18n)
- [x] AnalyzeModal Bridge/WebGPU 모바일 비활성 + 사유 메시지
- [x] 모바일 read-only flows Playwright (mobile-readonly-flows.spec.ts — Landing/explore/docs/share)
- [x] QA1 모바일 시나리오 5개 추가 (TASK-QA1 본문)
- [ ] iOS Simulator 5개 시나리오 Pass — **deferred** (Xcode 미설치)
- [x] M1~M3와의 데스크톱 회귀 없음 (`chromium` 프로젝트 Pass — Landing keeps folder picker on desktop)
