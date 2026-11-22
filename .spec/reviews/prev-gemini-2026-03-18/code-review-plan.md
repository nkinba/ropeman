# 프로젝트 코드 리뷰 진행 계획서 (Code Review Plan)

본 계획서는 `GEMINI.md`에 명시된 프로젝트 컨벤션, 제약사항, 아키텍처 가이드라인을 바탕으로, `microgpt-viz` (Ropeman) 프로젝트의 전반적인 코드 품질, 구조적 안정성, 확장성 등을 종합적으로 점검하기 위해 수립되었습니다.

## 1. 평가 목적 및 개요
- **목표:** 현재 구현된 MVP 버전의 프로젝트가 `GEMINI.md`의 아키텍처 및 컨벤션을 제대로 준수하는지 점검하고, 기능 확장(특히 LLM 연동부)에 대비한 기반을 다집니다.
- **주요 점검 대상:** 
  - Svelte 5 (runes) 패턴 적용의 적절성
  - 싱글턴 스토어와 순수 함수 서비스 레이어 간의 분리도
  - 브라우저 기반 제약(FileSystem Access API) 내 성능 최적화
  - 다양한 AI Track (WebGPU, Edge Proxy, Bridge, BYOK) 연동부의 확장성

## 2. 주요 평가 요소 및 리뷰 기준

### A. 전체 프로젝트 구조 (Project Structure)
- **모듈화 및 컨벤션 준수:**
  - `src/lib/stores/`: 모듈 레벨 싱글턴 패턴 및 `$state`/`$derived`의 적절한 활용 여부.
  - `src/lib/services/`: 순수 함수 또는 상태를 갖지 않는(stateless) 구조 유지 여부.
  - `src/lib/components/`: Svelte 5 `$props()` 활용 및 UI 책임 집중 여부 점검.
  - `src/lib/types/`: 타입 정의의 중앙 집중화 및 엄격한 타입 안정성 점검.

### B. 기능별 책임 분리 (Separation of Concerns)
- **UI vs 비즈니스 로직:** 컴포넌트 내 복잡한 로직 및 API 호출 혼재 여부 검토.
- **파싱 파이프라인 구조:** Web Worker 통신(postMessage) 구조의 효율성 및 `web-tree-sitter`의 WASM 로딩/메모리 관리 검토.

### C. LLM 연동 부분의 확장성 (LLM Integration Extensibility)
- **유연한 Track 설계 (`aiService.ts`):** 단일 함수 내 결합도 점검 및 전략 패턴 분리 가능성 검토.
- **프롬프트 및 컨텍스트 관리:** 다양한 모델의 포맷 요구사항 적응성 평가.

### D. 코드의 가독성 및 유지보수성 (Code Readability)
- **Svelte 5 런타임 최적화:** `runes`의 관용적 사용 확인.
- **에러 핸들링 및 로깅:** 명시적인 에러 캐치 및 피드백 구현 여부 검토.

### E. 브라우저 전용 제약 사항 검토 (Browser Constraints)
- **FileSystem Access API 처리:** `MAX_FILES=2000`, `MAX_FILE_SIZE=500KB` 제약 검토.

## 3. 구현 계획 (Implementation Steps)

1. **리뷰 플랜 저장:**
   - 현재 본 계획서를 `docs/review/code-review-plan.md` 파일로 저장합니다.
2. **코드 리뷰 수행 및 결과 작성:**
   - 위 평가 요소(A~E)를 기반으로 코드를 리뷰합니다.
   - 리뷰 결과 및 분석 내용을 `docs/review/code-review-results.md` 파일로 작성하여 저장합니다.
3. **제약 사항 (중요):**
   - 어떠한 경우에도 `.spec/tasks/` 디렉터리에 태스크를 자동으로 생성하지 않습니다. 리뷰 결과를 사용자가 확인한 후 직접 판단할 수 있도록 문서화에만 집중합니다.
