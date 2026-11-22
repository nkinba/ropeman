---
task_category: feature
status: To-Do
---

# TASK-F7-prior-analysis-context

**상태**: To-Do
**우선순위**: P1
**타입**: Feature

## 목표 (Goal)

캐싱된 시맨틱 분석 결과(모듈 라벨/설명/계층 구조 등 `semanticStore.currentLevel`의 콘텐츠)를 후속 AI 호출(채팅, 드릴다운 분석) 컨텍스트에 포함시켜, 재방문 시에도 이전 분석의 가치를 잃지 않고 일관된 의미론적 대화/분석이 가능하도록 한다.

## 배경 / 현재 문제

현재 AI 컨텍스트 빌딩 흐름을 코드 기준으로 정리:

1. **채팅 (`aiService.sendMessage` → `contextBuilder.buildContext(node)`)**
   - `buildContext`는 오직 다음만 포함:
     - 선택된 `GraphNode` (file/symbol 수준 — id, label, kind, filePath, lineStart/End, code)
     - 같은 파일의 AST 형제 심볼 (`projectStore.astMap`)
   - `semanticStore.currentLevel` (현재 보고 있는 시맨틱 다이어그램의 모듈 라벨/설명/구조) **전혀 참조 안 됨**.

2. **드릴다운 분석 (`semanticAnalysisService.analyzeDrilldown`)**
   - 부모 `SemanticNode`의 `filePaths`만 가져와서 새로운 AST sub-skeleton 추출 → AI에 보냄.
   - 부모 노드의 AI 생성 라벨/설명, 형제 모듈 정보 **모두 누락**.

→ 결과적으로 캐싱된 다이어그램을 로드해도, 후속 채팅·드릴다운은 "raw AST + 선택 노드"만 본다. 사용자가 화면에서 보고 있는 시맨틱 구조와 AI 답변 사이의 의미론적 단절이 발생.

## 구현 방향

### A. 채팅 컨텍스트 보강 (`contextBuilder.buildContext`)

- `semanticStore.currentLevel`이 존재할 때 다음 섹션 추가:

  ```
  ## Current Semantic Diagram
  Title: {currentLevel.title}
  Modules:
  - {node.label}: {node.description} (files: {filePaths.join(', ')})
  - ...
  ```

- 드릴다운 경로(`semanticStore.drilldownPath`)가 있으면 부모 시맨틱 노드들의 라벨/설명을 breadcrumb 형태로 추가:

  ```
  ## Path
  Root > Embedding Layer > Token Embedding
  ```

- 선택된 GraphNode가 시맨틱 노드의 파일에 속하면 해당 시맨틱 모듈을 명시:

  ```
  ## Selected File's Semantic Module
  - Token Embedding (depth 2): {description}
  ```

### B. 드릴다운 프롬프트 보강 (`semanticAnalysisService.analyzeDrilldown`)

- 부모 `SemanticNode`의 라벨/설명 + 형제 모듈 라벨을 시스템 프롬프트나 사용자 프롬프트 앞부분에 추가:

  ```
  Parent Module: {parentNode.label}
  Description: {parentNode.description}
  Sibling Modules: {siblings.map(s => s.label).join(', ')}
  ```

- 사용자가 보고 있는 시맨틱 컨텍스트를 AI가 인식하도록 함 → 라벨 일관성, 설명 톤 유지.

### C. 채팅 시작 시 옵션: 시맨틱 요약 인사

- ChatPopup이 열릴 때, `currentLevel`이 있으면 1회 자동 인사 메시지(예: "현재 보고 계신 X 모듈에 대해 무엇이 궁금하신가요?")로 시맨틱 모드 컨텍스트를 즉각 사용자에게 인지시킴. 선택적.

### D. 컨텍스트 크기 관리

- 시맨틱 정보 추가로 시스템 프롬프트가 커짐 → 토큰 한도 초과 방지를 위해:
  - 모듈 description은 길면 100자 truncate
  - 깊은 드릴다운(>3) 경로는 최근 3단계만 포함
  - `estimatePayloadSize` 유틸 재사용 + 한도 초과 시 단계적 축소

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/lib/utils/contextBuilder.ts` | buildContext — 시맨틱 정보 추가 대상 |
| `src/lib/services/aiService.ts` | sendMessage — buildContext 호출 |
| `src/lib/services/semanticAnalysisService.ts` | analyzeDrilldown — 부모 컨텍스트 주입 대상 |
| `src/lib/stores/semanticStore.svelte.ts` | currentLevel, drilldownPath, cachedLevels |
| `src/lib/services/skeletonExtractor.ts` | estimatePayloadSize (토큰 한도 계산) |
| `src/lib/types/semantic.ts` | SemanticNode, SemanticLevel 타입 |

## 테스트 계획

- 단위:
  - `buildContext`에 currentLevel 주입 시 출력에 시맨틱 섹션 포함 확인
  - drilldownPath 깊이에 따른 breadcrumb 생성
  - 토큰 한도 초과 시 description truncate 동작
- 통합: `analyzeDrilldown` 호출 시 시스템 프롬프트에 부모 라벨/형제 모듈 포함 확인 (callAI mock)
- 회귀: 기존 buildContext 호출 (currentLevel === null인 경우) 출력 변화 없음

## DoD

- [ ] `buildContext`가 `semanticStore.currentLevel` 존재 시 시맨틱 섹션 추가
- [ ] drilldownPath breadcrumb 포함
- [ ] 선택 GraphNode가 시맨틱 모듈에 속하면 해당 모듈 정보 명시
- [ ] `analyzeDrilldown`이 부모 라벨/설명 + 형제 모듈을 프롬프트에 주입
- [ ] 토큰 한도 초과 방지 (truncate + 단계적 축소)
- [ ] 단위/통합 테스트 (최소 8 cases)
- [ ] 회귀: currentLevel === null인 경우 기존 출력 동일
- [ ] (선택) ChatPopup 열림 시 시맨틱 요약 자동 인사 메시지

## 위험 / 고려사항

- 챗 캐시(`chatCache`)는 메시지 + 임베딩 기반인데, 시스템 프롬프트가 달라지면 의미가 같아도 응답이 달라질 수 있음 → 캐시 키 전략 검토 (현재는 message + nodeId 기반).
- BYOK Gemini는 토큰 한도가 1M으로 여유 있지만, WebGPU Phi-3-mini는 4K context — 시맨틱 정보 주입 시 한도 초과 가능. 트랙별 한도 인식 필요.
- 시맨틱 description은 사용자의 분석 언어(ko/en)에 따라 다름 — 시스템 프롬프트 언어 정합성 점검.
