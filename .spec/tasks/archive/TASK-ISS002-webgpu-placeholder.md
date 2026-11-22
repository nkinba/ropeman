---
task_category: feature
cover: "[[task-cover-feature.png]]"
status: In-Progress
---

# TASK-ISS002: WebGPU 소형모델 PoC

**상태**: In-Progress
**우선순위**: P0
**요구사항 ID**: ISS002

## 목표 (Goal)
WebLLM + WebGPU로 브라우저 내 소형모델(Qwen2.5-Coder-1.5B 등)을 실행하여 API 키 없이 의미론적 분석을 수행하는 PoC 구현. 모델 다운로드 후 IndexedDB 캐싱.

## DoD (Definition of Done)

### 기능 기준
- [x] ISS002-1: WebLLM 패키지 통합 — 모델 다운로드 + WebGPU 추론 동작 (코드 완료, 브라우저 검증 미완)
- [x] ISS002-2: 기존 semanticAnalysisService에서 WebGPU 백엔드 선택 가능
- [x] ISS002-3: 모델 다운로드 확인 모달 — 모델 크기/소요시간 안내, 확인/취소 선택
- [x] ISS002-4: 모델 다운로드 진행률 표시 UI (취소 버튼 포함)
- [ ] ISS002-5: IndexedDB 캐싱 — 재방문 시 다운로드 스킵 (캐시 존재 시 확인 모달 생략) → **브라우저 테스트 필요**

### 흐름 기준
- [ ] AnalyzeModal에서 "Browser AI" 선택 → 다운로드 확인 모달 → 확인 시 다운로드 → 분석 실행 → **브라우저 테스트 필요**
- [ ] API 키 없이 의미론적 다이어그램이 생성된다 → **브라우저 테스트 필요**
- [x] WebGPU 미지원 브라우저에서 해당 옵션이 비활성화된다

## 구현 완료 내역
- `@mlc-ai/web-llm` 패키지 설치
- `webgpuStore.svelte.ts` — status, progress, isSupported 상태 관리
- `webllmWorker.ts` — Web Worker (init + generate + cancel)
- `webllmService.ts` — Worker 래퍼 (parserService 패턴)
- `WebGPUSetupModal.svelte` — 확인/다운로드/에러 화면
- `authStore` — 'webgpu' 트랙 추가
- `AnalyzeModal` — Browser AI 카드
- `OnboardingModal` — WebGPU 카드 활성화

## 남은 작업
- 브라우저에서 모델 다운로드(~900MB) + 추론 E2E 테스트
- IndexedDB 캐싱 동작 확인

## 참고 사항
| 항목 | 위치 |
|------|------|
| WebLLM | https://webllm.mlc.ai/ |
| Worker | `src/lib/workers/webllmWorker.ts` |
| Service | `src/lib/services/webllmService.ts` |
| Store | `src/lib/stores/webgpuStore.svelte.ts` |
| Modal | `src/lib/components/WebGPUSetupModal.svelte` |
| Bug Report | `docs/bug-report/B005-webgpu.md` |
