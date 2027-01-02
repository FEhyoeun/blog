# Build and Deployment

## Local verification

Repository root의 `.nvmrc`는 Node 22.14.0을 지정한다. `nvm use`로 선택하고 `node --version`을 확인한다. 다른 version manager를 사용해도 같은 버전을 선택한다. 이 파일은 전역 기본 버전을 변경하지 않으며, 자동 전환이 없는 셸에서는 직접 버전을 선택해야 한다. 디자인 스킬의 Node 22 이상 요구도 이 환경으로 충족한다.

Repository root에서 lockfile을 사용해 `npm ci`로 설치한다. 이후 다음 순서로 검증한다.

```bash
npm run lint
npm run type-check
npm run build
```

Root type-check는 Admin만 검사한다. Client의 TypeScript 검사는 Next.js build에 포함된다.

Client의 `next dev`와 `next build`는 같은 `apps/client/.next`를 사용하므로 동시에 실행하지 않는다. Build 전 개발 서버를 종료하고, 검증 후 다시 시작한다. 실행 중 build로 화면 초기화가 멈췄다면 개발 서버를 재시작하고 브라우저를 새로고침한다.

`turbo.json`의 `globalDependencies`에는 root `eslint.config.mjs`와 `.nvmrc`를 포함한다. 공통 lint 설정이나 지정 Node 버전이 바뀌면 기존 task cache를 재사용하지 않는다.

## React resolution

Root의 React와 React DOM은 공개 Client와 동일한 19.1.10으로 명시한다. Next.js가 root에서 resolve될 때 React 18을 사용하면 prerender 단계에서 실패할 수 있다. Admin은 기존 React 18을 유지하며 Vite의 `resolve.dedupe`로 React와 React DOM을 Admin root에서 resolve한다. Shared dependency가 다른 React runtime을 bundle에 추가하지 않도록 이 설정을 유지한다.

## Build configuration

| Application | Build command (repository root) | Output / runtime |
|---|---|---|
| Public Client | `npm run build -w client` | `apps/client/.next`; Next.js server runtime 필요 |
| Admin | `npm run build -w admin` | `apps/admin/dist`; static hosting |

Client는 `/posts/[id]` dynamic route를 사용하므로 현재 output을 단순 static hosting에 업로드하는 것으로 배포할 수 없다. Admin host는 React Router의 `/login` 직접 접근과 새로고침이 동작하도록 SPA fallback을 제공해야 한다.

Client build는 `next/font/google`의 Geist font를 다운로드하므로 Google Fonts에 대한 network 접근이 필요하다.

## Environment

- Client: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- Client 공유 URL은 `SITE_URL`에 지정한 공개 HTTPS origin을 우선 사용한다. 미지정 시 `VERCEL_PROJECT_PRODUCTION_URL`을 사용하고 둘 다 없으면 로컬 개발 주소로 설정한다. Vercel 외부 배포 시 `SITE_URL`을 빌드 전에 설정한다.
- Admin: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

모두 browser에 노출되는 값이다. Service-role key나 server secret을 사용하지 않는다. Hosting environment에 각각 설정하고 변경 시 rebuild한다. Turbo build task는 이 환경변수와 application의 `.env*` 파일을 cache input으로 반영한다. 실제 값은 문서나 Git에 저장하지 않는다.

## Deployment status and release checks

Vercel에서 같은 Git repository를 두 개의 project로 import하는 구성을 준비했다. 실제 배포 주소는 아직 없으며, checked-in 설정이나 로컬 build 성공이 실제 배포 성공을 의미하지 않는다.

### Vercel project settings

| Setting | Public Client | Admin |
|---|---|---|
| Root Directory | `apps/client` | `apps/admin` |
| Framework | Next.js | Vite |
| Install Command | `cd ../.. && npm ci` | `cd ../.. && npm ci` |
| Build Command | `npm run build` | `npm run build` |
| Output Directory | Next.js default | `dist` |
| Environment variables | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

Install/Build command는 각 project의 Root Directory에서 실행된다. Install은 repository root로 이동해 root lockfile을 사용하고, Build는 해당 app의 script를 실행한다. `apps/client/package-lock.json`을 기준으로 단독 install하지 않는다. 양쪽 모두 **Include source files outside of the Root Directory in the Build Step**을 활성화해 `packages/`의 shared source를 포함한다. 설정은 각 app의 `vercel.json`에 둔다.

두 project에 같은 repository와 Production Branch를 지정한다. Environment는 실제 공개할 Production에 설정한다. Preview에도 같은 Supabase를 연결하면 Preview Admin에서 운영 data를 변경할 수 있다. Preview를 독립 database 환경으로 간주하지 않는다.

Admin의 `vercel.json`에는 `index.html`로의 SPA rewrite를 설정해 `/login` 직접 접근과 새로고침을 지원한다. Public Client는 Next.js routing을 사용하며 이 rewrite를 적용하지 않는다.

### Initial release and redeployment

1. 변경을 리뷰하고 필요한 source, SQL과 설정을 Git에 commit/push한다. `.env*`, `.next`, `dist`와 개인 조사 기록은 포함하지 않는다.
2. Vercel Dashboard에서 repository를 import하고 위의 Root Directory와 environment를 설정해 deploy한다. 같은 repository를 별도 project로 다시 import해 다른 app도 deploy한다.
3. Admin의 확정된 HTTPS origin을 Supabase Auth의 Site URL로 설정한다. Redirect URL은 실제 필요한 URL로 제한한다.
4. 아래 release checks를 실제 HTTPS 주소에서 확인한다. 로컬 성공만으로 완료 처리하지 않는다.
5. 이후 Production Branch에 push해 두 project를 재배포한다. Environment 변경도 rebuild/redeploy가 필요하다.
6. 장애 시 Vercel Deployments에서 직전 정상 deployment로 rollback한다. 이 작업은 Supabase data/schema를 복원하지 않으며, SQL 변경은 별도 migration으로 관리한다.

### Security updates

공개 Client는 Next.js 15.5.29와 React/React DOM 19.1.10을 명시하고 `eslint-config-next`도 같은 Next.js version으로 맞춘다. 운영 중 [Next.js 보안 공지](https://nextjs.org/blog/november-2026-security-release)를 확인해 patch와 build 검증을 반복한다. 2026-12-15 [다음 보안 release 예고](https://nextjs.org/blog/upcoming-nextjs-security-release-december-2026)가 있으므로 공개 시 영향과 대상 version을 재확인한다.

Hosting 선택 후 Git branch 연결, repository root에서 dependency 설치, application별 build/output 설정과 environment를 구성한다. Release 시 실제 주소에서 다음을 확인한다.

- Public Home, 목록, Post 직접 URL 접근과 새로고침.
- 홈과 공개 글의 OG 제목·설명 및 이미지 절대 URL을 확인하고 카카오톡 URL 메타정보 관리 도구에서 이전 캐시를 초기화한다.
- Admin `/login` 직접 접근, 로그인, session 복원과 로그아웃.
- 작성자의 Draft 저장, 수정, 발행 및 Public 열람.
- Anonymous 사용자의 Draft 조회와 mutation 차단을 Supabase policy 근거와 함께 확인.
- 같은 절차로 후속 commit을 재배포할 수 있는지 확인.
