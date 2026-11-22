---
task_category: quality
cover: "[[task-cover-quality.png]]"
status: Done
---

# TASK-CI1: 린팅 및 포맷팅

**상태**: Done
**우선순위**: P0
**요구사항 ID**: CI1

## 목표 (Goal)
ESLint + Prettier 설정으로 코드 품질과 일관성을 보장하고, pre-commit hook으로 자동 검사를 적용.

## DoD (Definition of Done)

### 기능 기준
- [x] CI1-1: ESLint 설정 (`eslint` + `eslint-plugin-svelte` + `@typescript-eslint`)
- [x] CI1-2: Prettier 설정 (`.prettierrc` + `prettier-plugin-svelte`)
- [x] CI1-3: `npm run lint` / `npm run format` 스크립트 (package.json에 명령 추가)
- [x] CI1-4: lint-staged + Husky (pre-commit) — 커밋 시 변경 파일 자동 린트/포맷

### 흐름 기준
- [x] `npm run lint` 실행 시 전체 소스에 대해 ESLint + Svelte 검사가 수행된다
- [x] `npm run format` 실행 시 Prettier로 전체 소스가 포맷된다
- [ ] CI에서 lint 실패 시 빌드가 중단된다 (CI4 에서 처리)

## 참고 사항
| 항목 | 위치 |
|------|------|
| package.json | `package.json` |
| 설정 파일 (예정) | `.eslintrc.*`, `.prettierrc` |
