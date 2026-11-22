---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-V2: File Explorer 사이드바

**상태**: Done
**우선순위**: —
**요구사항 ID**: V2

## 목표 (Goal)
IDE식 파일 트리뷰 사이드바를 제공하여 시맨틱 다이어그램과 양방향으로 연동되는 파일 탐색 기능 구현.

## DoD (Definition of Done)

### 기능 기준
- [x] V2-1: IDE식 파일 트리뷰
- [x] V2-2: 파일 선택 → Code 모드 전환
- [x] V2-3: 다이어그램 영역 클릭 시 자동 네비게이션

### 흐름 기준
- [x] 프로젝트 로딩 후 좌측 사이드바에 파일 트리가 렌더링된다
- [x] 폴더 접기/펼치기가 동작한다
- [x] 시맨틱 노드 클릭 시 해당 소속 파일이 Explorer에서 하이라이트된다
- [x] Explorer에서 파일 클릭 시 Code 모드로 전환되어 코드가 표시된다
- [x] 파일 클릭 후 디테일 패널을 닫아도 코드 뷰어의 내용이 유지된다
- [x] 파일 A를 보는 중 파일 B를 클릭하면 B의 내용으로 교체된다
- [x] 비지원 확장자 파일(`.md`, `.json` 등) 클릭 시 plain text로 표시된다
- [x] Dev 테스트 모드(`?testDir=`)에서도 파일 내용이 정상 로드된다

## 참고 사항
| 항목 | 위치 |
|------|------|
| File Explorer | `src/lib/components/FileExplorer.svelte` |
| 코드 뷰어 | `src/lib/components/CodeViewer.svelte` |
