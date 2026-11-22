---
task_category: infra
status: Done
---

# TASK-INFRA3: 루트 deploy 스크립트 정정 + Pages/Workers 명령 분리

**상태**: Done
**우선순위**: P1
**요구사항 ID**: INFRA3

## 목표 (Goal)
루트 `package.json`의 `deploy` 스크립트가 Pages 프로젝트(`ropeman.dev`)에 잘못된 `wrangler deploy`(Workers 전용 명령)를 사용하고 있어 실행 시 실패한다. Pages용 명령으로 정정하고, 동시에 Pages·Workers 두 종류의 배포 대상이 명확히 구분되도록 npm 스크립트를 정리한다.

## 배경
- 스프린트 2026-04-09-01 종료 후 ropeman.dev에 D2 변경사항을 배포할 때 `npm run deploy`(= `wrangler deploy`)가 다음 에러로 실패함:
  ```
  WARNING  It seems that you have run `wrangler deploy` on a Pages project,
           `wrangler pages deploy` should be used instead.
  ERROR    Missing entry-point to Worker script or to assets directory
  ```
- 결국 수동으로 `npx wrangler pages deploy .svelte-kit/cloudflare --project-name=ropeman --branch=main` 을 실행해서 배포 완료(deployment `73d110f2.ropeman.pages.dev`).
- 같은 실수가 다음 스프린트에서 반복되지 않도록 스크립트 자체를 정정하고, Workers(edge-proxy)와 Pages(SvelteKit 앱)의 배포 명령이 한눈에 구분되게 정리한다.

## 현재 상태

**루트 `package.json`** (수정 대상)
```json
{
  "scripts": {
    "deploy": "npm run build && wrangler deploy"   // ❌ Workers 명령
  }
}
```

**`edge-proxy/package.json`** (정상 — 참고용)
```json
{
  "scripts": {
    "deploy:demo": "wrangler deploy -c wrangler.demo.toml",
    "deploy:proxy": "wrangler deploy -c wrangler.proxy.toml"
  }
}
```

## DoD (Definition of Done)

- [x] INFRA3-1: 루트 `package.json`의 `deploy` 스크립트를 Pages 명령으로 변경
  ```json
  "deploy": "npm run build && npx wrangler pages deploy .svelte-kit/cloudflare --project-name=ropeman --branch=main --commit-dirty=false"
  ```
- [x] INFRA3-2: 의도가 명확하도록 alias 추가 또는 rename — 후보:
  - `deploy:app` (SvelteKit Pages 앱)
  - `deploy:edge:demo` / `deploy:edge:proxy` (edge-proxy Workers — 루트에서 호출 가능하도록 위임)
  - `deploy` 는 기본 alias로 `deploy:app` 을 가리키게 둠
- [x] INFRA3-3: `--branch=main` 강제 — main 외 브랜치에서 실수로 production deploy되는 것을 방지
- [x] INFRA3-4: 배포 직전 git 상태 체크 — `wrangler.jsonc.bak` 같은 unrelated untracked 파일 때문에 `--commit-dirty=true` warning이 뜨지 않도록, 사전에 git status 확인 또는 명시적으로 dirty 허용
- [x] INFRA3-5: README 또는 CONTRIBUTING에 배포 절차 1~2 줄로 기록 — "사용법: main 브랜치에서 `npm run deploy`. edge-proxy 변경 시 `npm run deploy:edge:demo` / `deploy:edge:proxy`"
- [x] INFRA3-6: dry-run 검증 — 실제로 main 브랜치에서 `npm run deploy` 한 번 실행해 성공 확인 (또는 `--dry-run` 옵션이 wrangler에 있다면 활용)

## 결정 필요 사항

- **스크립트 네이밍**: `deploy` 단독으로 둘지(현재처럼 Pages 기본), `deploy:app` + `deploy:edge` 명확히 분리할지
- **edge-proxy deploy 위임 방식**: 루트에서 `npm --prefix edge-proxy run deploy:demo` 식으로 위임할지, 아예 루트에는 두지 않고 edge-proxy 디렉토리에서 직접 실행하도록 둘지
- **Branch guard**: `--branch=main` 만으로 충분한지, `git rev-parse --abbrev-ref HEAD` 체크를 추가할지

## 참고 사항

| 항목 | 위치 |
|------|------|
| 루트 package.json | `package.json` |
| Pages 빌드 출력 | `.svelte-kit/cloudflare/` |
| Pages wrangler 설정 | `wrangler.toml` (`pages_build_output_dir`) |
| Edge proxy package.json | `edge-proxy/package.json` |
| Edge proxy wrangler 설정 | `edge-proxy/wrangler.demo.toml`, `edge-proxy/wrangler.proxy.toml` |
| 실제 배포 사례 | Sprint 2026-04-09-01 changelog (`73d110f2.ropeman.pages.dev`) |
