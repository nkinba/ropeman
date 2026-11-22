---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-L2: Tier 2 언어 추가

**상태**: Done
**우선순위**: P0
**요구사항 ID**: L2

## 목표 (Goal)
Ruby, PHP, Swift, Kotlin, C#, Scala 등 추가 언어의 tree-sitter WASM 문법과 심볼 추출 지원.

## DoD (Definition of Done)

### 기능 기준
- [x] L2-1: Ruby, PHP, Swift, Kotlin, C#, Scala WASM 추가 (각 언어 tree-sitter WASM 문법 + 심볼 추출)

### 흐름 기준
- [x] 각 Tier 2 언어 파일에서 기본 심볼이 추출된다
- [x] Generic 추출기 + 언어별 전용 핸들러 적용 (Ruby module, PHP trait, Kotlin object, Scala trait/object, Swift protocol, C# struct/namespace)

## 참고 사항
| 항목 | 위치 |
|------|------|
| 선행 태스크 | TASK-L1 (Generic 추출기 구현 필요) |
| 파서 워커 | `src/lib/workers/parserWorker.ts` |
| 언어 감지 | `src/lib/utils/languageDetector.ts` |
| WASM 바이너리 | `static/tree-sitter-*.wasm` |
