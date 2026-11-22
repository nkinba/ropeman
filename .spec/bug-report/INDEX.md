# Bug Report Index

버그를 **유형별 카탈로그**로 분류하여 빠르게 원인을 파악하고 해결할 수 있도록 합니다.

## 등재 기준

모든 버그를 여기에 기록하지 않습니다. 아래 **둘 다** 해당할 때만 신규 B-ID 생성:

1. **재발 가능성**: 동일/유사 유형이 다시 발생할 수 있음 (기능이 진화할수록 재등장)
2. **진단 가이드 가치**: 증상 → 원인 추적 경로가 특수해서 문서화하지 않으면 다음에도 시간 소요

다음은 **bug-report 대상이 아닙니다**:
- 일회성 UI 튜닝 (스크롤·색상·여백·오타) → history + 커밋 메시지만
- 코드 구조 변경으로 자연 해결된 버그 (컴포넌트 제거 등) → history
- 안티패턴으로 일반화 가능한 버그 → `.claude/skills/code-reviewer/references/common_antipatterns.md`의 AP-N으로 승격
- 아키텍처 결정이 동반되는 버그 → `.spec/ARCH.md`의 ADR로 승격

## 유형별 문서

| ID   | 유형              | 증상                                                    | 문서                                               |
| ---- | ----------------- | ------------------------------------------------------- | -------------------------------------------------- |
| B001 | JSON 파싱 실패    | `No JSON found in response`, `JSON parse failed`        | [B001-json-parse.md](./B001-json-parse.md)         |
| B002 | Edge Proxy 오류   | `Edge proxy error: 4xx/5xx`, CORS, 지역 제한, Demo 402·404 조용한 실패, pages.dev 403 | [B002-edge-proxy.md](./B002-edge-proxy.md)         |
| B003 | 응답 Truncation   | 불완전한 다이어그램, 일부 노드 누락                     | [B003-truncation.md](./B003-truncation.md)         |
| B004 | Track/Mode 오작동 | 잘못된 모드로 호출, activeTrack 불일치                  | [B004-track-mismatch.md](./B004-track-mismatch.md) |
| B005 | WebGPU/WebLLM     | 모델 로드 실패, 추론 오류, IndexedDB                    | [B005-webgpu.md](./B005-webgpu.md)                 |
| B006 | 의존성/빌드 오류  | `effect_orphan`, SvelteFlow 미렌더링, node_modules 오염, build 가끔 `Maximum call stack size exceeded` | [B006-dependency.md](./B006-dependency.md)         |
| B007 | 파일 로딩 범위 불일치 | GitHub URL vs 로컬 folder open의 Analyze 결과 다름, 일부 폴더 누락 | [B007-github-url-scope.md](./B007-github-url-scope.md) |
| B008 | 로컬 임베딩 OOM (agent/) | 색인 중 exit 137, traceback 없음 | [B008-local-embedding-oom.md](./B008-local-embedding-oom.md) |
| B009 | LLM 401 키 오류 (agent/) | `invalid x-api-key`, 충전 후에도 401 | [B009-llm-401-key.md](./B009-llm-401-key.md) |
| B010 | 파서 워커 WASM 힙 누수 | 약 1만 번 파싱 뒤 모든 파일 `Parse failed` | [B010-parser-wasm-heap-leak.md](./B010-parser-wasm-heap-leak.md) |

## 빠른 진단 가이드

```
에러 발생
  ├─ 콘솔에 "JSON" 키워드 → B001
  ├─ 콘솔에 "Edge proxy error" / "Proxy error" → B002
  ├─ 다이어그램이 나오지만 노드가 적거나 edge 누락 → B003
  ├─ 설정한 모드와 다른 API가 호출됨 → B004
  ├─ WebGPU 관련 에러 → B005
  ├─ 콘솔에 "effect_orphan" / 다이어그램 빈 화면 / 빌드 에러 → B006
  └─ 로컬 folder open vs GitHub URL open 분석 결과가 다름 → B007
```

## 공통 디버깅 절차

1. **브라우저 콘솔** 확인 (F12 → Console)
2. **Network 탭**에서 실패한 요청의 Response body 확인
3. 에러 메시지에서 유형 판별 → 해당 문서 참조
4. 해결 후 해당 문서의 '해결 이력' 섹션에 날짜 + 문제 + 해결 추가
