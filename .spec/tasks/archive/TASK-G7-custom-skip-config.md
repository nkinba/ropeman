---
task_category: feature
status: Done
---

# TASK-G7-custom-skip-config

**상태**: Done
**우선순위**: —
**타입**: Feature

## 목표 (Goal)

파싱 대상 디렉토리 필터를 사용자가 JSON/YAML 설정으로 커스터마이징할 수 있도록 한다.
현재 `SKIP_DIRS`는 하드코딩이라 대규모 레포에서 중요한 파일(테스트 인프라, 통합 테스트 등)이 누락될 수 있다.

## 배경

- Tokio (Rust): 파싱 대상 ~477건 — `tests/`에 핵심 통합 로직이 있지만 제외됨
- Spring Boot (Java): `11,684` 전체 파일 중 파싱 대상 ~1,700건 — 일부 누락 가능
- 프로젝트 특성에 따라 `tests/`, `examples/`, `docs/`가 분석에 중요한 경우가 존재

## 설계 방향

### 2단계 SKIP_DIRS 분리

| 카테고리 | 항목 | 기본 동작 |
|---|---|---|
| **빌드/도구 (항상 제외)** | `node_modules`, `.git`, `dist`, `build`, `__pycache__`, `.svelte-kit`, `.next`, `.nuxt`, `.venv`, `venv`, `.tox`, `*_cache`, `.eggs`, `.coverage`, `htmlcov`, `.idea`, `.vscode`, `vendor` | 제외 (변경 불가) |
| **소스 보조 (토글 가능)** | `tests`, `test`, `docs`, `doc`, `examples`, `benchmarks`, `benchmark`, `benchmark_v2`, `notebooks`, `fixtures`, `coverage` | 기본 제외, 사용자 설정으로 포함 가능 |

### 사용자 설정 UI

- Settings 패널에 JSON/YAML 에디터 영역 추가
- 기본 설정 JSON을 제공하고 사용자가 수정 가능
- 예시:
  ```json
  {
    "includePatterns": ["tests", "examples"],
    "excludePatterns": ["vendor", "generated"],
    "maxFiles": 2000,
    "maxFileSize": 500000
  }
  ```
- 입력값 유효성 검증 + 미리보기 (예상 파일 수 표시)

### 저장

- `settingsStore`에 `customSkipConfig` 필드 추가
- `localStorage` 영속화 (기존 settingsStore 패턴 재사용)
- `getEffectiveSkipDirs()` 함수로 기본값 + 사용자 오버라이드 병합

## DoD (Definition of Done)

- [ ] `SKIP_DIRS`를 빌드/도구(고정)와 소스 보조(토글 가능)로 분리
- [ ] `settingsStore`에 커스텀 skip 설정 필드 추가 + localStorage 저장
- [ ] Settings UI에 JSON 에디터 영역 (기본값 제공 + 편집 가능)
- [ ] `getEffectiveSkipDirs()` 함수: 기본값 + 사용자 오버라이드 병합
- [ ] `fileSystemService`, `githubLoader`, `skeletonExtractor`가 동적 skip 설정 사용
- [ ] 입력값 유효성 검증 (잘못된 패턴 경고)
- [ ] 단위 테스트 추가

## 참고 파일

| 파일 | 역할 |
|---|---|
| `src/lib/utils/filePriority.ts` | `SKIP_DIRS`, `shouldSkipPath` |
| `src/lib/services/fileSystemService.ts` | 로컬 파일 수집 |
| `src/lib/services/githubLoader.ts` | GitHub 파일 수집 |
| `src/lib/services/skeletonExtractor.ts` | skeleton 추출 (EXCLUDE_DIR_PATTERNS) |
| `src/lib/stores/settingsStore.svelte.ts` | 설정 관리 |
