---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-S1: 코드 스니펫 즉시 분석

**상태**: Done
**우선순위**: P0
**요구사항 ID**: S1

## 목표 (Goal)
폴더 드롭 없이 코드 스니펫으로 즉시 체험 가능한 진입점을 제공하여 신규 사용자의 첫 경험 마찰을 최소화.

## DoD (Definition of Done)

### 기능 기준
- [x] S1-1: 코드 에디터 영역 (랜딩 페이지에 textarea, 향후 Monaco 검토)
- [x] S1-2: 언어 선택 드롭다운 (스니펫 언어 → tree-sitter 문법 자동 매핑)
- [x] S1-3: 프리셋 예제 (micrograd, Flask 앱 등 미리 준비된 코드 스니펫)
- [x] S1-4: 즉시 분석 버튼 (입력 코드 → 가상 FileNode → AST → AI 분석 → 다이어그램)

### 흐름 기준
- [x] 랜딩 페이지에 코드 에디터 영역이 표시된다
- [x] 언어 드롭다운에서 지원 언어를 선택할 수 있다
- [x] 프리셋 선택 시 해당 코드가 에디터에 로드된다
- [x] "분석" 버튼 클릭 시 폴더 드롭 없이 시맨틱 다이어그램이 생성된다
- [x] 가상 FileNode가 내부적으로 생성되어 기존 파싱/분석 파이프라인을 재사용한다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 데이터 흐름 | `ARCH.md` Phase 5 참조 |
| 파서 서비스 | `src/lib/services/parserService.ts` |
| 스켈레톤 추출 | `src/lib/services/skeletonExtractor.ts` |
| 프로젝트 스토어 | `src/lib/stores/projectStore.svelte.ts` |
