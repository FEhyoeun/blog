# New Supabase setup

Client와 Admin은 하나의 새 Supabase project를 사용한다. 기존 project나 data를 변경하지 않는다. 아래 SQL은 저장소에 준비된 구현이며, 실제 project 적용 및 runtime 검증 전에는 운영 보안이 검증됐다고 판단하지 않는다.

## 1. Project와 작성자 계정

1. 본인의 Supabase Dashboard에서 새 project를 생성한다. Database password는 password manager에 보관하고 Git이나 채팅에 붙여 넣지 않는다.
2. Authentication 설정에서 **Allow new users to sign up**을 끈다. Anonymous sign-in도 비활성화하고 사용하지 않는 provider는 활성화하지 않는다.
3. Authentication > Users에서 작성자 계정 하나를 직접 생성한다. 로그인 가능한 이메일·비밀번호와 확인 상태를 설정한다. 비밀번호는 본인이 직접 입력한다.
4. SQL Editor에서 `supabase/migrations/202612060001_initial_blog.sql` 전체를 실행한다. 새 project 전용이며, 이미 적용한 SQL을 반복 실행하지 않는다. 후속 schema 변경은 별도의 migration으로 추가한다.
5. `supabase/setup/assign-author.sql`을 SQL Editor에 복사한다. placeholder를 위 계정의 Auth User UUID로 바꾸고 실행한다. 실제 UUID를 파일에 저장하지 않는다. 이미 작성자가 있으면 실패하므로 계정을 실수로 교체하지 않는다.

작성자 지정 전에는 모든 browser의 글 작성·변경이 거부된다. Auth 계정을 만들었다는 이유만으로 CMS 권한이 생기지 않는다.

## 2. 두 application 연결

Project URL과 **publishable key**(또는 legacy anon key)를 확인하고 로컬의 아래 파일에 직접 설정한다. 두 앱에 같은 project URL과 공개용 key를 사용한다. 기존 파일의 값은 새 project 값으로 교체하며, 실제 값은 commit하지 않는다.

`apps/client/.env.local`:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=<project-url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<publishable-key>
```

`apps/admin/.env`:

```dotenv
VITE_SUPABASE_URL=<project-url>
VITE_SUPABASE_ANON_KEY=<publishable-key>
```

변수명의 `ANON_KEY`는 기존 코드 호환을 위해 유지한다. Secret key, service-role key, DB password는 넣지 않는다. 개발 server를 재시작하고 배포 시에는 hosting environment에도 각각 설정한 뒤 rebuild한다. 배포 주소가 정해지면 Auth의 Site URL 및 필요한 Redirect URL을 실제 Admin 주소에 맞춘다.

## 3. Data와 authorization contract

- `public.posts`: 현재 `Post` type에 대응한다. 숫자 identity ID, 제목, 본문, 작성자 UUID, 생성·수정 timestamp, draft/published, 조회수, tag 배열을 사용한다. Summary·Slug·Cover Image는 이번 초안 범위에 없다.
- Published에는 공백이 아닌 제목과 본문이 필요하다. Draft는 빈 내용도 저장 가능하다. 수정 timestamp는 DB trigger로 관리하며 조회수 변경은 수정일에 반영하지 않는다.
- `private.blog_author`: 최대 한 명의 작성자만 등록한다. Browser에는 schema/table 접근 권한이 없으며 SQL Editor에서만 관리한다. 이 schema를 Data API exposed schemas에 추가하지 않는다.
- `is_blog_author()`: 현재 인증 주체가 지정된 작성자인지만 반환한다. Admin의 화면 접근 확인과 RLS에서 사용한다. Client UI보다 RLS가 최종 권한 경계다.
- Anonymous 및 작성자가 아닌 로그인 사용자는 Published만 조회 가능하다. 작성자는 본인 글의 Draft 조회와 생성·수정·삭제가 가능하다.
- Browser는 `views`, `author_id`, timestamp, ID를 직접 수정할 수 없다. Insert 시에는 본인의 `author_id`만 허용된다.
- `increment_post_views(integer)`만 익명 mutation을 허용한다. Published의 조회수만 1 증가시키며 Draft·없는 ID에는 같은 빈 응답을 반환한다. 반복 호출 방지·방문자 중복 제거는 없으므로 운영 통계나 보안 판단에 쓰지 않는다.
- Security definer 함수는 빈 `search_path`와 schema-qualified relation을 사용하고 실행 권한을 명시한다.

## 4. Verification before deployment

먼저 새 project의 SQL Editor에서 `supabase/tests/authorization.sql` 전체를 실행한다. 익명·비작성자·작성자 role로 전환해 Draft 차단, mutation 권한, 조회수 RPC와 Published 입력 검증을 확인한다. Fixture data 변경은 마지막에 rollback한다. 오류 발생 시 그 transaction도 rollback하고 원인을 해결한다. 이 SQL은 JWT claim을 모사하므로 실제 Auth token 검증을 대신하지 않는다.

이어서 실제 브라우저와 Supabase Data API에서 확인한다.

| 주체 | 확인 |
|---|---|
| 비로그인 | Published 목록·상세 조회 가능; Draft ID 직접 조회는 빈 결과 또는 단건 조회 오류; insert/update/delete 차단 |
| 작성자 | 로그인 실패 안내, 새로고침 시 session 복원, Draft 생성·수정, 발행·취소·삭제, 로그아웃 |
| 다른 로그인 계정 | Admin 접근 거부, Draft 조회 차단, 글 mutation 차단 |
| Public RPC | Published만 +1; Draft ID와 없는 ID는 데이터 반환·수정 없음 |

다른 계정이 없는 경우 비작성자 role SQL 검증만 수행했다고 구분하고 실제 token 검증은 미검증으로 기록한다. 브라우저 Network에서 인증 요청·응답이나 token을 복사해 공유하지 않는다. SQL Editor를 postgres로 실행해 조회된 결과만으로 RLS가 통과했다고 판단하지 않는다.

실제 project 생성·연결, SQL 실행, Auth provider 설정, token 기반 API 권한과 배포는 환경별로 검증하고 SQL 파일의 존재만으로 성공 처리하지 않는다.

## References

- [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Database function security](https://supabase.com/docs/guides/database/functions)
- [Auth general configuration](https://supabase.com/docs/guides/auth/general-configuration)
- [API keys](https://supabase.com/docs/guides/api/api-keys)
