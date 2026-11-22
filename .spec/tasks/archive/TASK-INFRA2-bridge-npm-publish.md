---
task_category: infra
status: Done
---

# TASK-INFRA2: Bridge 서버 npm 패키지 퍼블리시

**상태**: Done
**우선순위**: —
**요구사항 ID**: INFRA2

## 목표 (Goal)
Bridge 서버를 `@ropeman/bridge` npm 패키지로 퍼블리시하여, 사용자가 `npx @ropeman/bridge` 명령으로 간편하게 로컬 Bridge 서버를 실행할 수 있도록 한다.

## 배경
- 현재 `bridge/` 디렉토리는 로컬 개발용으로만 존재
- 프로덕션(ropeman.dev)에서 Bridge 모드 사용 시 사용자가 별도로 서버를 실행해야 함
- npm 패키지로 배포하면 `npx @ropeman/bridge --port 9800` 한 줄로 실행 가능

## DoD (Definition of Done)

- [ ] INFRA2-1: bridge/package.json에 npm 퍼블리시용 메타데이터 추가 (name, version, bin, repository, license 등)
- [ ] INFRA2-2: bin 엔트리포인트 설정 (`ropeman-bridge` CLI 명령어)
- [ ] INFRA2-3: TypeScript → JavaScript 빌드 파이프라인 확인 (dist/ 출력)
- [ ] INFRA2-4: .npmignore 또는 files 필드로 배포 대상 파일 제한
- [ ] INFRA2-5: npm publish --access public 으로 @ropeman/bridge 퍼블리시
- [ ] INFRA2-6: `npx @ropeman/bridge` 실행 테스트 (별도 디렉토리에서)
- [ ] INFRA2-7: README.md에 Bridge 모드 사용법 안내 추가
- [ ] INFRA2-8: Help 모달 AI 모드 설명에 설치 명령어 안내 추가

## 참고 사항
| 항목 | 위치 |
|------|------|
| Bridge 서버 소스 | bridge/src/server.ts |
| Bridge 빌드 출력 | bridge/dist/ |
| Bridge package.json | bridge/package.json |
| Help 모달 | src/lib/components/HelpModal.svelte |
| AnalyzeModal Bridge 섹션 | src/lib/components/AnalyzeModal.svelte |
