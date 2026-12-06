-- Apply once to a NEW Supabase project using SQL Editor as postgres.
begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- A singleton configured only through SQL Editor. No browser can self-enrol.
create table private.blog_author (
  singleton boolean primary key default true check (singleton),
  user_id uuid not null unique references auth.users(id) on delete restrict
);
alter table private.blog_author enable row level security;
revoke all on private.blog_author from public, anon, authenticated;

create function public.is_blog_author()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from private.blog_author where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_blog_author() from public, anon, authenticated;
grant execute on function public.is_blog_author() to anon, authenticated;

create table public.posts (
  id integer generated always as identity primary key,
  title text not null default '',
  content text not null default '',
  author_id uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'draft' check (status in ('draft', 'published')),
  views integer not null default 0 check (views >= 0),
  tags text[] not null default '{}',
  constraint published_content_required check (
    status <> 'published' or (length(btrim(title)) > 0 and length(btrim(content)) > 0)
  )
);
create index posts_public_created_at_idx on public.posts (created_at desc, id desc)
  where status = 'published';

alter table public.posts enable row level security;
revoke all on public.posts from public, anon, authenticated;
revoke all on sequence public.posts_id_seq from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (title, content, author_id, status, tags) on public.posts to authenticated;
grant update (title, content, status, tags) on public.posts to authenticated;
grant delete on public.posts to authenticated;
grant usage on sequence public.posts_id_seq to authenticated;

create policy read_published on public.posts for select to anon, authenticated
  using (status = 'published');
create policy author_read on public.posts for select to authenticated
  using ((select public.is_blog_author()) and author_id = (select auth.uid()));
create policy author_insert on public.posts for insert to authenticated
  with check ((select public.is_blog_author()) and author_id = (select auth.uid()));
create policy author_update on public.posts for update to authenticated
  using ((select public.is_blog_author()) and author_id = (select auth.uid()))
  with check ((select public.is_blog_author()) and author_id = (select auth.uid()));
create policy author_delete on public.posts for delete to authenticated
  using ((select public.is_blog_author()) and author_id = (select auth.uid()));

create function private.set_post_updated_at()
returns trigger language plpgsql
set search_path = ''
as $$
begin
  -- View increments do not count as editorial changes.
  if row(new.title, new.content, new.status, new.tags)
     is distinct from row(old.title, old.content, old.status, old.tags) then
    new.updated_at := now();
  end if;
  return new;
end;
$$;
revoke all on function private.set_post_updated_at() from public, anon, authenticated;
create trigger posts_updated_at before update on public.posts
  for each row execute function private.set_post_updated_at();

-- The ONLY anonymous mutation: increment a published post by exactly one.
-- Missing and draft IDs have the same empty response.
create function public.increment_post_views(p_post_id integer)
returns void language sql security definer
set search_path = ''
as $$
  update public.posts set views = views + 1
  where id = p_post_id and status = 'published' and views < 2147483647;
$$;
revoke all on function public.increment_post_views(integer) from public, anon, authenticated;
grant execute on function public.increment_post_views(integer) to anon, authenticated;

commit;
