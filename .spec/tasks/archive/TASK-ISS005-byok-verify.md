---
task_category: verification
cover: "[[task-cover-verify.png]]"
status: Done
---

# TASK-ISS005: BYOK API Key 모드 검증

**상태**: Done
**우선순위**: P1
**요구사항 ID**: ISS005

## 목표 (Goal)
API Key(BYOK) 모드의 각 Provider별 동작을 검증한다. Proxy Worker를 통한 CORS 우회가 정상 동작하는지, 각 Provider의 응답이 올바르게 파싱되는지 확인.

## DoD (Definition of Done)

### 기능 기준
- [x] ISS005-1: Google Gemini API Key → 직접 호출 → 분석 + 다이어그램 정상
- [x] ISS005-2: Anthropic Claude API Key → Proxy Worker 경유 → 분석 + 다이어그램 정상
- [x] ISS005-3: AnalyzeModal에서 Provider/Model 변경 → 정상 반영
- [x] ISS005-4: API Key Test 버튼 → Google/Anthropic/OpenAI 모두 정상 동작
- [x] ISS005-5: OpenAI API Key → Proxy Worker 경유 → 분석 + 다이어그램 정상 (신규)

### 흐름 기준
- [x] BYOK 모드 선택 시 edgeEnabled가 false로 설정된다
- [x] Header 뱃지가 "API Key"로 표시된다
- [ ] Proxy Worker 에러 시 사용자에게 명확한 에러 메시지 표시 (U4 태스크로 이월)

## 참고 사항
| 항목 | 위치 |
|------|------|
| Proxy Worker | `edge-proxy/src/proxy.ts` |
| AI 서비스 | `src/lib/services/semanticAnalysisService.ts`, `aiService.ts` |
| Config | `src/lib/config.ts` (PROXY_URL) |
| Bug Report | `docs/bug-report/B002-edge-proxy.md` |
