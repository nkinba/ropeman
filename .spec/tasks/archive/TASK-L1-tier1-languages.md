---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: Done
---

# TASK-L1: Tier 1 확장 언어 지원

**상태**: Done
**우선순위**: P0
**요구사항 ID**: L1

## 목표 (Goal)
Python/JS/TS 외 주요 언어(Go, Rust, Java, C/C++)로 AST 파싱을 확장하여 Polyglot 프로젝트 분석을 지원.

## DoD (Definition of Done)

### 기능 기준
- [x] L1-1: Tier 1 언어 WASM 추가 (Go, Rust, Java, C/C++) — tree-sitter WASM 문법 + 심볼 추출기
- [x] L1-2: Generic 심볼 추출기 — 전용 추출기 없는 언어를 위한 공통 AST 노드 패턴 fallback
- [x] L1-3: 멀티 언어 프로젝트 지원 — 파일별 언어 감지 → 해당 WASM 자동 로드 → 통합 astMap

### 흐름 기준
- [x] Tier 1 각 언어에 대해 WASM 파일이 `static/`에 존재한다
- [x] 각 언어 파일에서 function, class, import 심볼이 추출된다
- [x] Generic 추출기가 전용 추출기 없는 언어에서 기본 심볼을 추출한다
- [x] 단일 프로젝트 내 Python + Go + Rust 파일이 혼재 시 모두 파싱된다

## 참고 사항
| 항목 | 위치 |
|------|------|
| 파서 워커 | `src/lib/workers/parserWorker.ts` |
| 파서 서비스 | `src/lib/services/parserService.ts` |
| 언어 감지 | `src/lib/utils/languageDetector.ts` |
| WASM 바이너리 | `static/tree-sitter-*.wasm` |
