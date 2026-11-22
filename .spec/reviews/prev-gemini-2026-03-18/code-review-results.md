# 코드 리뷰 결과 보고서 (Code Review Results)

본 문서는 `docs/review/code-review-plan.md`에 명시된 기준을 바탕으로 Ropeman 프로젝트 코드를 분석한 결과입니다.

## 1. 종합 평가 (Summary)
프로젝트는 Svelte 4에서 Svelte 5(runes)로 넘어가는 과도기적 형태를 보이고 있습니다. 다수의 스토어가 `$state`를 사용하여 모듈 레벨 싱글턴 패턴을 훌륭하게 따르고 있으나, 일부 레거시 스토어가 혼재되어 있고 서비스 레이어의 무상태성(statelessness)과 UI 컴포넌트의 책임 분리 측면에서 개선이 필요합니다. 또한 다양한 AI 모드를 지원하는 `aiService.ts`는 향후 확장을 위해 아키텍처 개선(전략 패턴 도입)이 권장됩니다.

## 2. 세부 리뷰 결과 (Detailed Findings)

### A. 프로젝트 구조 및 컨벤션 (Project Structure & Convention)
- **스토어 (Stores):** `architectureStore.svelte.ts`, `projectStore.svelte.ts` 등은 Svelte 5 `$state`/`$derived`를 올바르게 사용하여 싱글턴 패턴을 구현했습니다. 그러나 `chatStore.ts`, `i18nStore.ts`, `themeStore.ts`는 여전히 Svelte 4의 `writable`을 사용하고 있어, Svelte 5 컨벤션으로의 통합(Refactoring)이 필요합니다.
- **서비스 (Services):** `GEMINI.md` 컨벤션상 서비스는 '순수 함수 또는 stateless 모듈'이어야 하나, `parserService.ts`는 워커 인스턴스(상태)를 내부에 유지하고 `projectStore`를 직접 업데이트하는 부수 효과(Side-effect)를 가지고 있습니다. `bridgeService.ts` 또한 WebSocket 연결 상태를 지니고 있습니다. 상태는 스토어로 분리하고 서비스는 로직만 담당하도록 리팩토링을 고려해야 합니다.

### B. 기능별 책임 분리 (Separation of Concerns)
- **UI vs 비즈니스 로직:** `AnalyzeModal.svelte` 등 일부 UI 컴포넌트에 API 키 유효성 검증, 브릿지 연결 관리 등의 무거운 비즈니스 로직이 혼재되어 있습니다. 이러한 로직은 분리하여 서비스 계층(예: `authService`, `bridgeService`)으로 위임하는 것이 좋습니다.
- **파싱 파이프라인:** `parserWorker.ts`는 Web Worker를 통해 트리시터(tree-sitter) WASM 로딩과 언어별 문법(Grammar) 지연 로딩을 비동기적으로 효율성 있게 잘 처리하고 있습니다.

### C. LLM 연동 부분의 확장성 (LLM Integration Extensibility)
- **aiService.ts 결합도:** 현재 `sendMessage` 함수 하나가 `webgpu`, `edge`, `bridge`, `BYOK (anthropic/gemini)` 등 모든 트랙을 거대한 `if-else` 블록으로 분기 처리하고 있습니다. 이는 새로운 AI 제공자가 추가될 때마다 해당 함수가 비대해지는 원인이 됩니다.
- **개선 제안:** 각 트랙을 캡슐화하는 전략 패턴(Strategy Pattern)을 도입하여, 특정 트랙 어댑터(Adapter)를 동적으로 주입받아 실행하도록 `aiService.ts`를 리팩토링하는 것이 바람직합니다.

### D. 코드의 가독성 및 에러 핸들링 (Readability & Error Handling)
- **Svelte 5 런타임 최적화:** 최신 컴포넌트에서는 `$props()`, `$state()`, `$derived()`가 관용적으로 잘 활용되고 있습니다.
- **에러 핸들링:** 에러 처리는 되어 있으나 구조화되어 있지 않습니다. 예를 들어 `aiService.ts`의 경우 에러 발생 시 `throw`나 에러 객체를 반환하는 대신 `content` 문자열에 에러 메시지를 담아 반환하고 있습니다. 이는 컴포넌트 단에서 에러 상태(Fallback UI)를 명확히 구분하여 보여주기 어렵게 만듭니다.

### E. 브라우저 전용 제약 사항 (Browser Constraints)
- **파일 시스템 제약:** `fileSystemService.ts`에서 폴더 스캔 시 `MAX_FILES=2000` 제약을 정상적으로 강제하고 있습니다. 
- **최적화 필요 지점:** 파일 크기 제한인 `MAX_FILE_SIZE=500KB`는 파일 읽기(`fileSystemService.ts`) 단계가 아닌, 데이터를 넘겨받은 `parserService.ts` 단에서 처리되고 있습니다. 메모리 사용량 최적화를 위해 파일을 메모리에 로드하기 전 파일 시스템 핸들 수준에서 파일 크기를 확인하여 스킵하도록 로직을 앞당기는 것을 권장합니다.

## 3. 권장 개선 사항 (Recommendations for Next Sprint)
*(본 문서는 태스크를 자동 생성하지 않으며, 아래 항목은 검토 후 수동으로 태스크화할 것을 권장합니다.)*

1. **레거시 스토어 마이그레이션:** `chatStore.ts`, `i18nStore.ts`, `themeStore.ts`를 Svelte 5 `runes` 문법으로 전환.
2. **서비스 레이어 Stateless 리팩토링:** `parserService`, `bridgeService`의 상태 의존성을 스토어로 분리.
3. **aiService 확장성 개선:** `sendMessage`의 하드코딩된 분기문을 디자인 패턴(전략 패턴 등)으로 분리.
4. **대용량 파일 스킵 로직 최적화:** `MAX_FILE_SIZE` 체크 로직을 `fileSystemService.ts`의 디렉터리 탐색 시점으로 이동.
5. **에러 핸들링 표준화:** 비즈니스 로직 에러를 규격화된 포맷으로 UI 레이어에 전달할 수 있도록 타입 및 에러 컨벤션 재정비.
