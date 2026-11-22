---
task_category: ux
status: Done
---

# TASK-U8: 온보딩 투어

**상태**: Done
**우선순위**: P1
**요구사항 ID**: U8

## 목표 (Goal)
첫 방문 사용자에게 인터랙티브 온보딩 투어를 제공하여, 핵심 기능을 자연스럽게 학습하도록 안내한다.

## 설계

### Phase 1: 정적 투어 (프로젝트 없이 진행)
첫 방문 시 자동 시작. 하이라이트 오버레이 + 번호 툴팁 + Next/Skip 인터랙션.

| Step | 대상                | 안내                       |
| ---- | ----------------- | ------------------------ |
| 1    | Open Directory 버튼 | "폴더를 열어 프로젝트를 로드하세요"     |
| 2    | Analyze 버튼 영역     | "AI가 코드 구조를 분석합니다"       |
| 3    | Settings 아이콘      | "AI 모드, 테마, 언어 등을 설정합니다" |

→ Skip / 완료 → 투어 Phase 1 종료. localStorage에 완료 상태 저장.

### Phase 2: 동적 투어 (프로젝트 로드 + 분석 완료 후)
사용자가 실제로 프로젝트를 열고 AI 분석이 완료되면 자동 재개.

| Step | 대상 | 안내 |
|------|------|------|
| 4 | Semantic Tree (사이드바) | "AI가 분석한 역할 트리입니다" |
| 5 | 시맨틱 노드 (캔버스) | "클릭하면 노드를 선택, 더블클릭하면 드릴다운합니다" |
| 6 | 브레드크럼 | "드릴다운 경로를 보여줍니다. 클릭으로 상위 레벨 복귀" |
| 7 | File Explorer 파일 | "파일을 더블클릭하면 해당 노드가 하이라이트됩니다 (소속 노드 표시)" |
| 8 | 분할 뷰 힌트 | "Ctrl+\\ 로 다이어그램과 코드를 동시에 볼 수 있습니다" |

→ 에러 발생 시 해당 스텝만 스킵, 투어 중단하지 않음.

## DoD (Definition of Done)

- [x] U8-1: 투어 오버레이 컴포넌트 (하이라이트 + 툴팁 + Next/Skip/Done)
- [x] U8-2: Phase 1 정적 투어 (3 스텝)
- [x] U8-3: Phase 2 동적 투어 (5 스텝, 분석 완료 후 자동 재개)
- [x] U8-4: 파일 더블클릭 → 노드 하이라이트 안내 (Step 7)
- [x] U8-5: localStorage 완료 상태 저장 (재방문 시 미표시)
- [x] U8-6: Settings에서 "투어 다시 보기" 옵션
- [x] U8-7: 에러 시 스텝 스킵 처리
- [x] U8-8: 한/영 i18n 지원

## 참고 사항
| 항목 | 위치 |
|------|------|
| 파일 더블클릭 → 노드 하이라이트 | src/lib/components/FileExplorer.svelte (handleFileClick) |
| semanticStore.findSemanticNodeForFile | src/lib/stores/semanticStore.svelte.ts |
| 브레드크럼 | src/lib/components/Breadcrumb.svelte |
| 투어 라이브러리 후보 | driver.js (MIT, 5KB), shepherd.js (MIT), 또는 커스텀 구현 |
