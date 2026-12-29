# Repository Reconnaissance Report

> 이 문서는 Repository Reconnaissance 수행 시점의 현재 상태(Current State)를 보존하는 baseline record다. `Recommended Documentation Targets`는 향후 문서화할 대상에 대한 제안(Target State)이며, 현재 구현 상태와 구분한다.

> 과거 조사 기록: 아래 버전·구현·검증 결과는 현재 상태를 나타내지 않는다. 최초 조사 날짜와 기준 commit은 기록되어 있지 않으며, 2026-12-29에 참고 자료로 버전 관리에 추가했다. 현재 문서는 [Knowledge Base index](../README.md)를 통해 확인하고, 실제 코드·설정을 우선한다. 조사 이후 추가된 인증·배포 설정, UI·검색 개선과 검증 결과를 이 기록에 소급 반영하지 않는다.

조사 기준: `main` 브랜치, 작업 트리 clean 상태. 조사 과정에서 코드·설정·문서를 수정하거나 생성하지 않았고, 환경변수는 이름만 확인했으며 값은 출력하지 않았다.

## 1. Project Summary

현재 저장소는 npm Workspaces와 Turborepo로 구성된 프런트엔드 중심 monorepo다.

- 공개 블로그: Next.js App Router 애플리케이션
- 관리자: React + Vite SPA
- 공유 코드: Supabase 클라이언트, 인증 Context, 타입, 날짜 유틸리티
- 별도 API 서버/backend 애플리케이션: 없음
- 데이터·인증: 두 브라우저 애플리케이션이 Supabase에 직접 접근
- 데이터베이스 스키마, migration, RLS 정책, RPC 정의: 저장소에 없음
- 테스트 코드와 CI/CD 설정: 없음

실제 요청 흐름은 다음과 같다.

```text
사용자 브라우저
 ├─ Next.js client
 │    └─ Supabase JS SDK ──> Supabase REST/RPC ──> PostgreSQL
 └─ Vite admin
      ├─ Supabase Auth
      └─ Supabase JS SDK ──> Supabase REST ──> PostgreSQL
```

따라서 전통적인 의미의 `Frontend → Repository 내부 Backend → Database` 구조는 아니다.

## 2. Repository Map

```text
blog/
├─ apps/
│  ├─ client/                   # 공개 블로그, Next.js
│  │  ├─ src/app/              # App Router 페이지 및 layout
│  │  ├─ src/components/       # Header, Footer, QueryProvider
│  │  ├─ src/mock/             # About/Activities 정적 데이터
│  │  └─ src/supabase.ts       # client용 Supabase 초기화
│  └─ admin/                    # 관리자 SPA, React + Vite
│     ├─ src/components/       # 로그인, 대시보드, 글 관리, 분석
│     ├─ src/App.tsx           # 라우팅 및 탭 기반 화면 구성
│     └─ src/supabase.ts       # admin용 Supabase 초기화
├─ packages/
│  ├─ admin-auth/src/          # Supabase Auth Context
│  ├─ shared/src/              # 공통 Supabase factory
│  ├─ shared/types/            # Post, Activities 타입
│  └─ shared/utils/            # 날짜 포맷 유틸리티
├─ package.json                # npm workspaces, Turbo 명령
├─ package-lock.json           # monorepo lockfile
├─ turbo.json
├─ tsconfig.json
├─ eslint.config.mjs
└─ README.md
```

### 구조 판정

- [`package.json`](../../package.json)의 `workspaces: ["apps/*", "packages/*"]`에 따라 monorepo다.
- orchestration은 [`package.json`](../../package.json)과 [`turbo.json`](../../turbo.json)이 담당한다.
- `apps/client`와 `apps/admin`은 package manifest가 있다.
- `packages/shared`, `packages/admin-auth`에는 자체 `package.json`이 없다.
- 공유 코드는 publishable workspace package가 아니라 TypeScript path alias를 통해 소스 코드에 직접 접근한다.
- `packages/client-auth` 디렉터리는 존재하지만 파일은 없다.
- IDE 컨텍스트에 있던 `CLAUDE.md`는 조사 시점의 저장소에서 발견되지 않았다.
- `AGENTS.md`도 발견되지 않았다.

## 3. Technology Stack

### Frontend — 공개 블로그

근거: [`apps/client/package.json`](../../apps/client/package.json)

- Framework: Next.js `15.3.4`
- Routing: App Router
- Language: TypeScript
- React: 선언 `^19.0.0`, lockfile 해석 버전 `19.1.0`
- Data fetching/cache: TanStack React Query `5.81.5`
- Database client: `@supabase/supabase-js` `2.50.3`
- Markdown: `react-markdown` `10.1.0`, `remark-gfm` `4.0.1`
- Animation: Framer Motion `12.23.0`
- Styling: Tailwind CSS `4.1.11`, PostCSS `8.5.6`
- UI tooling metadata: shadcn `2.7.0`; 현재 생성된 `components/ui`는 없음
- Date: date-fns `4.1.0`
- Build tool: Next.js build system
- Package manager: npm `10.8.2` 명시

전역 상태 라이브러리는 없다. 서버 데이터 상태는 React Query, 로컬 UI 상태는 React `useState`를 사용한다.

### Frontend — 관리자

근거: [`apps/admin/package.json`](../../apps/admin/package.json)

- Framework/UI: React SPA
- React: `18.3.1`
- Language: TypeScript
- Build/dev server: Vite, 선언 `^6.0.5`, lockfile `6.3.5`
- Routing: React Router DOM `7.6.3`
- Data fetching/cache: TanStack React Query `5.81.5`
- Authentication: Supabase Auth
- Markdown editor: `@uiw/react-md-editor` `4.0.7`
- Markdown renderer: root dependency의 `react-markdown`, `remark-gfm`
- Styling: Tailwind CSS, 선언 `^3.4.16`, lockfile `3.4.17`
- Package manager: monorepo의 npm

### Backend / infrastructure

- 별도 backend framework/runtime: 없음
- API 방식: Supabase JS SDK를 통한 PostgREST 스타일 table query, Auth, PostgreSQL RPC
- Database: Supabase PostgreSQL로 추정 가능하나 실제 project/schema는 저장소에 없음
- ORM: 없음
- Authentication: Supabase email/password authentication
- Authorization: 애플리케이션 UI의 `ProtectedRoute` 및 외부 Supabase RLS에 의존할 가능성
- External services: Supabase, Google-hosted Geist font를 사용하는 Next Font, 정적 콘텐츠의 GitHub/LinkedIn/email/외부 project 링크
- Container/Docker: 없음

## 4. Local Development

### 확인되는 설치 및 실행 방법

루트 lockfile을 기준으로 한 표준 절차는 다음과 같다.

```bash
npm ci
npm run dev
```

`npm run dev`는 `turbo dev`를 실행한다.

- client: `next dev`, 기본적으로 `http://localhost:3000`
- admin: `vite`, 명시적으로 `http://localhost:3001`

개별 실행도 가능하다.

```bash
npm run dev -w client
npm run dev -w admin
```

### 필요한 환경변수

Client:

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: 브라우저용 Supabase anon key

Admin:

- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: 브라우저 번들에 노출되는 Supabase anon key

기타:

- `ADMIN_PASSWORD`: 루트 `.env.local`에 이름은 존재하지만 코드에서 참조되지 않음

조사 시점에 확인된 ignored 환경파일은 다음 위치에 존재했다.

- `/.env.local`
- `/apps/client/.env.local`
- `/apps/admin/.env`

값은 조사하지 않았다.

### Database 실행

로컬 Supabase, Docker Compose, migration, seed, schema 설정이 없다. 따라서 저장소만으로 로컬 데이터베이스를 띄우는 절차는 제공되지 않는다. 현재 코드는 외부 Supabase project 접속을 전제로 한다.

### 선행 조건

- Node 버전 제약(`engines`, `.nvmrc`, `.node-version`) 없음
- 조사 환경에서 확인한 버전: Node `20.19.0`, npm `10.8.2`
- 요구되는 최소 Node 버전: `확인 필요`

### README와 실제 구성의 차이

[`README.md`](../../README.md)는 create-next-app 기본 문서에 가깝다.

- 저장소가 monorepo라는 설명이 없음
- admin 앱 및 포트 `3001` 설명이 없음
- Supabase 및 환경변수 설명이 없음
- DB 준비 절차가 없음
- 실제 client 소스는 루트 `app/page.tsx`가 아니라 `apps/client/src/app/page.tsx`
- yarn/pnpm/bun 사용 예가 있지만 저장소는 `packageManager: npm@10.8.2`와 npm lockfile을 사용
- 루트 `npm run dev`가 단일 Next 서버가 아니라 Turbo를 통해 client/admin을 모두 실행한다는 설명이 없음

또한 `apps/client/package-lock.json`이 별도로 존재하여 루트 lockfile과 중복된다. 어느 lockfile이 authoritative한지는 문서화되어 있지 않다.

## 5. Architecture & Data Flow

### 공개 블로그

1. Next.js root layout이 Header, Footer, React Query provider를 구성한다.
   - [`apps/client/src/app/layout.tsx`](../../apps/client/src/app/layout.tsx)
   - [`apps/client/src/components/QueryProvider.tsx`](../../apps/client/src/components/QueryProvider.tsx)
2. 글 목록 및 상세 페이지는 Client Component다.
   - [`apps/client/src/app/posts/page.tsx`](../../apps/client/src/app/posts/page.tsx)
   - [`apps/client/src/app/posts/[id]/page.tsx`](../../apps/client/src/app/posts/%5Bid%5D/page.tsx)
3. 이 페이지들이 browser-side Supabase client를 생성한다.
   - [`apps/client/src/supabase.ts`](../../apps/client/src/supabase.ts)
   - [`packages/shared/src/supabaseClient.ts`](../../packages/shared/src/supabaseClient.ts)
4. Supabase JS SDK가 `posts` table 또는 `increment_post_views` RPC를 직접 호출한다.

Next Route Handler, Server Action, API route는 없다.

### 관리자

1. Vite가 React SPA를 시작한다: [`apps/admin/src/main.tsx`](../../apps/admin/src/main.tsx)
2. React Router가 `/login`과 보호된 `/`를 구성한다.
   - [`apps/admin/src/App.tsx`](../../apps/admin/src/App.tsx)
   - [`apps/admin/src/components/ProtectedRoute.tsx`](../../apps/admin/src/components/ProtectedRoute.tsx)
3. `AuthProvider`가 Supabase session user를 조회하고 로그인/로그아웃을 제공한다.
   - [`packages/admin-auth/src/AuthContext.tsx`](../../packages/admin-auth/src/AuthContext.tsx)
4. 인증 후 Dashboard/PostManagement가 Supabase table에 직접 CRUD query를 전송한다.

### 신뢰 경계

브라우저에서 anon key를 사용하는 구조이므로 실제 읽기/쓰기 권한의 안전성은 Supabase의 RLS 및 DB policy에 달려 있다. 해당 policy가 저장소에 없어 검증할 수 없다.

## 6. Frontend Current State

### 공개 블로그 라우팅

| Route | 구현 |
|---|---|
| `/` | 소개 Hero, 기술/소프트 스킬 |
| `/about` | 소개, 경력, 학력, 연락처 |
| `/activities` | 활동 카드, 카드 뒤집기, 외부 링크 |
| `/posts` | 발행 글 목록, 검색, 페이지 번호 |
| `/posts/[id]` | Markdown 상세, 조회수 증가 |
| not-found | 단순 404 화면 |

### 데이터 출처

- Home: 컴포넌트 내부 정적 배열
- About: `apps/client/src/mock/about.ts`
- Activities: `apps/client/src/mock/activity.ts`
- Posts: Supabase `posts` table

### 상태 및 data fetching

- React Query provider는 전체 client 앱을 감싼다.
- 글 목록/상세에 React Query 사용
- 검색은 React Query가 아니라 직접 async 호출 후 component state에 저장
- 검색 입력은 500ms debounce
- Activities 카드 상태는 `Set<number>` 기반 local state

### Loading/error/empty

- 글 상세: skeleton loading 및 사용자에게 보이는 error 화면 구현. `post`가 없으면 `null` 반환
- 글 목록: `isLoading || error`이면 화면 전체가 `null`
- 빈 결과 UI는 있으나 일반 게시물 0건에도 “검색 결과가 없습니다”로 표시
- About/Activities/Home은 정적 데이터라 별도 상태 없음
- 전역 error boundary, `error.tsx`, `loading.tsx` 없음

### Authentication

공개 client에는 인증 처리가 없다. Post detail query도 코드상 `status = published` 조건이 없다.

### Responsive

- Tailwind breakpoint를 사용한다.
- 공통 container: `max-w-4xl`, 반응형 padding
- Header navigation과 태그는 작은 화면에서 overflow 가능성 있음
- Activities는 고정 높이 `h-96` 카드와 뒤집기 UI
- Admin은 `sm`, `md`, `lg` grid/layout 전환 사용

### 현재 확인된 UI 미완성/의심 영역

- 글 목록의 모바일 이전/다음 버튼에 `onClick`이 없음
- 데스크톱 이전/다음 화살표에도 `onClick`이 없음
- 검색 중 페이지 번호를 눌러도 검색 query가 현재 페이지로 다시 실행되지 않음
- 검색 중 총 포스트 수는 `searchCount`가 아니라 일반 `posts.totalCount`를 표시
- 글 목록의 loading/error가 모두 빈 화면
- `PageTransition` 컴포넌트는 존재하지만 현재 layout/template에서 사용되지 않음
- `template.tsx`는 children만 반환
- `<img>` 직접 사용 및 고정 높이 카드가 일부 반응형/최적화 문제를 만들 가능성
- Post detail effect dependency에 `post`가 없으며 lint 규칙이 이를 검사하지 않음
- 상세 조회는 draft 여부를 제한하지 않음. 노출 가능 여부는 RLS에 따라 달라짐

## 7. Backend Current State

저장소 내부 backend는 없다. 따라서 controller, route, service 계층도 없다.

### 실제 backend 역할

Supabase가 외부 backend 역할을 담당한다.

- Database CRUD: `posts` table
- Authentication: Supabase Auth
- RPC: `increment_post_views`
- API transport: `@supabase/supabase-js`

### 관리자 기능

[`apps/admin/src/components/PostManagement.tsx`](../../apps/admin/src/components/PostManagement.tsx):

- 전체 포스트 조회
- draft/published 글 생성
- 제목, 내용, 태그, 상태 수정
- 포스트 삭제
- Markdown 작성 및 preview
- author ID를 현재 Supabase user ID로 설정

[`apps/admin/src/components/Dashboard.tsx`](../../apps/admin/src/components/Dashboard.tsx):

- 전체 포스트 count
- 최근 published 포스트 5개
- 방문자 통계는 모두 0인 mock placeholder

[`apps/admin/src/components/Analytics.tsx`](../../apps/admin/src/components/Analytics.tsx):

- 방문자, 페이지뷰, 인기 페이지, 로그 모두 mock/static/random 데이터
- 기간 selector는 state만 변경하며 데이터에는 영향을 주지 않음

### Authentication/authorization

- 앱 시작 시 `auth.getUser()`
- 로그인은 `auth.signInWithPassword()`
- 로그아웃은 `auth.signOut()`
- 인증 user가 없으면 `/login`으로 redirect

중요한 현재 동작:

- `signInWithPassword` 반환값의 `error`를 검사하지 않는다.
- 따라서 Supabase가 일반적인 `{ data, error }` 실패 결과를 반환할 때 `login()`이 reject되지 않을 수 있다.
- Login UI의 `catch` 기반 오류 메시지가 표시되지 않고 일단 `/`로 이동했다가 보호 라우트가 다시 `/login`으로 보낼 가능성이 있다.
- UI 보호는 보안 경계가 아니다. 실제 authorization은 Supabase RLS 확인이 필요하다.

### Validation/error handling

- Login input에는 HTML `required`만 있음
- Post create/update에 제목·내용·status에 대한 명시적 runtime validation 없음
- DB 오류는 대체로 `console.error` 후 return
- 사용자에게 CRUD 실패 이유를 표시하는 UI 없음
- schema validation library 없음
- Dashboard count query의 error는 검사하지 않음

## 8. API & Data Model

HTTP endpoint 문자열은 코드에 직접 존재하지 않는다. Supabase SDK 호출 관계는 다음과 같다.

| 동작 | 방식 | Request/query | 사용 위치 | 처리 위치 |
|---|---|---|---|---|
| 발행 글 수 | Supabase `SELECT` | `posts`, exact count, `status=published` | client posts | 외부 Supabase |
| 발행 글 목록 | Supabase `SELECT` | `posts.*`, status filter, created desc, range | client posts | 외부 Supabase |
| 글 검색 | Supabase `SELECT` | title/content `ilike`, status filter, range | client posts | 외부 Supabase |
| 글 상세 | Supabase `SELECT` | `posts.*`, `id`, single | client detail | 외부 Supabase |
| 조회수 증가 | Supabase RPC | `increment_post_views({p_post_id})` | client detail | 외부 DB function |
| 인증 user 조회 | Supabase Auth | `getUser()` | AuthContext | Supabase Auth |
| 로그인 | Supabase Auth | email/password | AuthContext | Supabase Auth |
| 로그아웃 | Supabase Auth | `signOut()` | AuthContext | Supabase Auth |
| 관리자 목록 | Supabase `SELECT` | 모든 posts, created desc | PostManagement | 외부 Supabase |
| 글 생성 | Supabase `INSERT` | title/content/tags/status/author_id | PostManagement | 외부 Supabase |
| 글 수정 | Supabase `UPDATE` | title/content/tags/status by id | PostManagement | 외부 Supabase |
| 글 삭제 | Supabase `DELETE` | id | PostManagement | 외부 Supabase |

### 코드상 Post 모델

근거: [`packages/shared/types/post.ts`](../../packages/shared/types/post.ts)

```text
id: number
title: string
content: string
author_id: string
created_at: string
status: "published" | "draft"
views: number
updated_at?: string
tags?: string[]
```

이는 TypeScript 수동 타입일 뿐 DB schema에서 생성된 타입은 아니다. 실제 nullability, default, foreign key, index, constraint와 일치하는지 확인할 수 없다.

### 연결 불일치 가능성

- 상세 조회는 목록과 달리 `published` filter가 없음
- 코드가 요구하는 `increment_post_views` RPC 정의가 저장소에 없음
- `views`가 실제 DB에서 null이면 `toLocaleString()` 호출이 실패할 수 있음
- 생성 시 `author_id`는 `user && user.id`여서 타입상 `string | null` 가능
- 검색 문자열을 Supabase `.or(...)` filter 문자열에 직접 조합하므로 특수문자 처리 동작 확인 필요
- mutation 성공 후 상세 cache만 invalidate하며 목록 cache의 조회수는 직접 갱신하지 않음

## 9. Environment & Configuration

### 주요 설정

- Root workspaces/scripts: [`package.json`](../../package.json)
- Turbo pipeline: [`turbo.json`](../../turbo.json)
- Shared TS config: [`tsconfig.json`](../../tsconfig.json)
- ESLint flat config: [`eslint.config.mjs`](../../eslint.config.mjs)
- Next config: [`apps/client/next.config.ts`](../../apps/client/next.config.ts)
- Vite config: [`apps/admin/vite.config.ts`](../../apps/admin/vite.config.ts)

### 환경변수 로딩

- Client는 `apps/client/.env.local`의 `NEXT_PUBLIC_*` 이름과 일치
- Admin은 `apps/admin/.env`의 `VITE_*` 이름과 일치
- 루트 `.env.local`의 Supabase 변수는 client 이름과 같지만, 각 workspace CLI가 루트 파일을 자동으로 읽는다고 보장하는 설정은 없음
- `ADMIN_PASSWORD`는 미사용
- `.env.example` 없음
- 모든 `.env*` 파일은 `.gitignore` 대상

### Next 설정

- Supabase 공개 변수를 `next.config.ts`의 `env`에 명시적으로 노출
- `trailingSlash: true`
- static export 설정 없음
- rewrites/redirects/image remote config 없음
- production/development 분기 없음

### Vite 설정

- 개발 포트 `3001`
- `@`와 `@shared` alias
- `base`, proxy, production API URL, rewrite 설정 없음

### CORS

애플리케이션 차원의 CORS 설정은 없다. 브라우저가 Supabase에 직접 요청하므로 Supabase project 설정에 의존한다. lockfile의 `cors` package는 transitive dependency이며 이 프로젝트가 직접 구성한 backend CORS는 아니다.

## 10. Verification

### 제공되는 script

| 검증 | Root | Client | Admin | 실제 확인 |
|---|---|---|---|---|
| lint | `turbo lint` | `next lint` | `eslint . --max-warnings 0` | client 통과, admin 실패 |
| typecheck | `turbo type-check` | 없음 | `tsc --noEmit` | client 직접 검사 통과, admin 실패 |
| build | `turbo build` | `next build` | `vite build` | script 존재, read-only 제약상 미실행 |
| unit test | 없음 | 없음 | 없음 | 불가 |
| integration test | 없음 | 없음 | 없음 | 불가 |
| e2e test | 없음 | 없음 | 없음 | 불가 |

### 실제 실행 결과

파일 쓰기 없이 실행한 결과:

- Client lint: 성공
  - 단, “Next.js plugin이 ESLint configuration에서 감지되지 않았다”는 경고 출력
- Client TypeScript 검사: 성공
- Admin lint: 실패, 3 errors
  - CommonJS config의 `module`을 browser global 기준으로 검사
  - `PostManagement.tsx`의 control-character regex
- Admin TypeScript 검사: 실패
  - `main.tsx`의 `.tsx` extension import
  - `ImportMeta.env` 타입 선언 누락 2건
- 실행 후 `git status`: clean

추가 사항:

- Client에는 `type-check` script가 없어 루트 `turbo type-check` 대상에서 빠진다.
- 테스트 framework/config/test file은 발견되지 않았다.
- CI workflow도 발견되지 않았다.
- Build는 `.next`와 `dist`를 변경하므로 reconnaissance 단계에서는 실행하지 않았다.

## 11. Deployment

### 현재 존재하는 배포 관련 요소

- README에 일반적인 Vercel 배포 링크만 있음
- `vercel.json`, `.vercel` tracked config 없음
- Dockerfile/Compose/Procfile 없음
- GitHub Actions 없음
- Client production: `next build`, `next start`
- Admin production: `vite build`; production server 명령은 없고 `vite preview`만 있음
- Root: `turbo build`; root production `start` script 없음

### Production 환경변수

Client deployment:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Admin deployment:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

모두 public browser bundle용 값이다. service-role key를 사용하면 안 되지만 실제 배포 설정은 저장소에서 확인할 수 없다.

### 배포 실패 가능 지점 — 가설

- Vercel project root/output 설정이 저장소에 없어 client와 admin 중 무엇을 어떤 방식으로 배포하는지 불명확
- root build는 두 앱을 모두 build하지만 단일 배포 artifact 위치가 정의되지 않음
- admin은 BrowserRouter를 사용하지만 SPA fallback/rewrite 설정이 없어 `/login` 직접 접근 시 hosting 환경에서 404가 날 수 있음
- admin production serving 방식이 없음
- shared/admin-auth가 정식 workspace package가 아니라 alias 기반 source import라 isolated app deployment에서 resolution 문제가 날 수 있음
- client/admin이 root dependencies에 일부 의존하므로 app 디렉터리만 떼어 설치하면 실패할 수 있음
- Next Font의 Geist 다운로드가 제한된 build network에서 실패할 가능성
- Supabase 환경변수가 deploy project마다 정확한 prefix로 설정되어야 함
- Supabase RLS/CORS/auth redirect configuration 상태를 저장소에서 검증할 수 없음
- 최근 Git history에 “정적 배포 설정 삭제”, “SSR 비활성화 테스트 중” 기록이 있으나 현재 코드는 static export가 아닌 일반 Next 설정임. 과거 배포 문제와의 연관성은 확인 필요

## 12. Existing Documentation

발견된 개발 문서는 [`README.md`](../../README.md) 하나뿐이다.

없는 문서:

- architecture 문서
- API 문서
- database/schema 문서
- environment variable 예시
- deployment runbook
- testing 문서
- contribution guide
- `AGENTS.md`
- `CLAUDE.md`
- ADR
- Supabase migration/RLS/RPC 문서

README는 현재 구현과 상당 부분 불일치하거나 누락되어 있다.

- monorepo와 Turbo 미기재
- admin 앱 미기재
- Supabase 미기재
- 실제 경로 미반영
- npm 외 package manager 예시가 현재 lockfile 정책과 불일치
- 배포 설명이 generic Vercel template 수준
- 검증 명령 및 현재 실패 상태 미기재

## 13. Incomplete / Suspicious Areas

### 명확한 미완성 상태

- Dashboard 방문자 수 3종이 TODO/mock이며 항상 0
- Analytics 전체가 mock/random 데이터
- 페이지네이션 화살표 버튼 미연결
- 검색 페이지네이션 미연결
- Client type-check script 없음
- 테스트와 CI 없음
- `.env.example` 없음
- 로컬 DB 구성 및 schema 없음
- `packages/client-auth` 비어 있음
- `PageTransition` 미사용

### 구조적 의심 사항

- workspace glob에 포함된 `packages/*`에 package manifest가 없음
- `@shared/shared/...`처럼 중복되어 보이는 alias 경로
- `AuthContext`가 `"admin/src/supabase"`를 import하여 공유 package가 admin 구현에 역방향 의존
- 앱별 dependency와 root dependency의 경계가 불명확
- client 전용 lockfile과 root lockfile 중복
- Client와 Admin이 React major version을 다르게 사용
- Next 15 + 전역 일반 React ESLint config 조합에서 Next plugin이 활성화되지 않음
- client에는 global `QueryProvider`가 있으나 정적 페이지까지 모두 provider 아래에 놓임
- `next.config.ts`에서 `NEXT_PUBLIC_*`를 `env`로 재노출하는 설정은 중복일 가능성
- admin login error 처리와 Supabase 반환 계약 불일치
- 공개 상세에서 draft filter 없음
- CRUD error가 사용자에게 표시되지 않음

## 14. Confirmed / Suspected / Unknown

### Confirmed

- npm Workspaces + Turborepo monorepo
- Next.js client와 Vite admin 두 앱 존재
- 별도 repository-internal backend 없음
- 두 앱이 Supabase를 브라우저에서 직접 호출
- `posts` CRUD, 검색, 조회수 RPC, Supabase Auth 구현
- About/Activities는 mock/static 데이터
- Analytics와 방문자 통계는 mock
- 환경변수 example 없음
- DB migration/schema/RLS/RPC source 없음
- 테스트와 CI 없음
- Admin lint/typecheck 실패
- Client lint/direct typecheck 통과
- README가 실제 구조를 충분히 설명하지 않음
- 조사 종료 시 tracked worktree clean

### Suspected

- Supabase RLS가 적절하지 않으면 anon client로 draft 조회 또는 글 mutation이 가능할 위험
- admin login 실패 메시지가 정상 작동하지 않을 가능성
- admin SPA의 `/login` 직접 진입이 배포 환경에서 404가 될 가능성
- app-only deployment/install 시 공유 alias 및 root dependency 해석 실패 가능성
- 검색 filter에 특정 특수문자가 포함되면 query parsing 문제가 생길 가능성
- 중복 lockfile로 dependency resolution 차이가 생길 가능성
- Post DB schema가 수동 TypeScript 타입과 불일치할 가능성
- 배포 project root/output 설정 누락으로 Vercel 배포가 모호할 가능성

### Unknown

- 실제 Supabase project와 database schema
- `posts` table의 constraint/default/index/nullability
- RLS 활성화 여부와 policy
- `increment_post_views` 함수 존재 여부 및 권한/원자성
- Auth provider 설정과 관리자 계정 관리 방식
- 배포된 client/admin URL
- Vercel project 설정과 환경변수 등록 상태
- production API/Supabase URL
- Supabase allowed origins 및 auth redirect URL
- 실제 deployment 성공 여부
- 사용 중인 Node 최소/표준 버전
- 루트 또는 client lockfile 중 공식 기준
- 분석 기능의 최종 요구사항
- 백업, migration, rollback 운영 방식

## 15. Recommended Documentation Targets

> 이 절은 Current State가 아니라 향후 문서화할 가치가 있는 대상에 대한 제안(Target State)이다. 아직 해당 파일이나 체계가 구현되어 있다는 의미가 아니다.

### 향후 `AGENTS.md` 후보

- monorepo map과 각 앱의 책임
- npm만 사용한다는 package-manager 규칙
- authoritative lockfile
- 앱별 실행/lint/typecheck/build 명령
- 공유 코드 import 및 dependency boundary 규칙
- 환경변수 이름과 파일 위치
- Supabase를 직접 호출한다는 architecture 제약
- 변경 전후 필수 검증 기준
- 생성 산출물과 수정 금지 대상
- client/admin 각각의 React/Tailwind 버전 차이
- 현재 알려진 lint/typecheck baseline

### 향후 `docs/` 후보

- `docs/architecture.md`: client/admin/Supabase 데이터 흐름과 신뢰 경계
- `docs/local-development.md`: 설치, 포트, 환경변수, 외부 Supabase 준비
- `docs/database.md`: 실제 schema, indexes, constraints, generated types
- `docs/security.md`: RLS policy, admin 권한 모델, anon key 허용 범위
- `docs/api-data-contracts.md`: Supabase query 및 `increment_post_views` RPC 계약
- `docs/deployment.md`: Vercel project root/output, SPA rewrite, production env
- `docs/verification.md`: lint/typecheck/build/test 명령과 통과 기준
- `docs/current-limitations.md`: mock analytics, pagination, error-state 등 현재 미완성 기능
- ADR: 별도 backend 없이 Supabase direct-access 구조를 선택한 이유와 향후 변경 기준
