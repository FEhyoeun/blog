-- Run as postgres in SQL Editor on the NEW project, after assigning its author.
-- All fixture rows and edits roll back. Any exception means verification failed.
begin;
do $$
begin
  if (select count(*) from private.blog_author) <> 1 then
    raise exception 'Assign the author before running verification';
  end if;
end;
$$;
insert into public.posts (id, title, content, status, author_id)
overriding system value
select -2147483648, 'Authorization test draft', 'Fixture', 'draft', user_id from private.blog_author
union all
select -2147483647, 'Authorization test published', 'Fixture', 'published', user_id from private.blog_author;

set local role anon;
select set_config('request.jwt.claim.sub', '', true);
do $$
begin
  if exists (select 1 from public.posts where id = -2147483648) then
    raise exception 'Anonymous draft leak';
  end if;
  if not exists (select 1 from public.posts where id = -2147483647) then
    raise exception 'Published post is unreadable';
  end if;
  if public.is_blog_author() then raise exception 'Anonymous is author'; end if;
  begin
    update public.posts set title = 'Forbidden' where id = -2147483647;
    raise exception 'Anonymous update allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.posts where id = -2147483647;
    raise exception 'Anonymous delete allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.posts (title, content, author_id)
      values ('Forbidden', 'Fixture', '00000000-0000-0000-0000-000000000001');
    raise exception 'Anonymous insert allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    perform 1 from private.blog_author;
    raise exception 'Author registry exposed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
select public.increment_post_views(-2147483648);
select public.increment_post_views(-2147483647);
reset role;
do $$
begin
  if (select views from public.posts where id = -2147483648) <> 0 then
    raise exception 'RPC modified draft';
  end if;
  if (select views from public.posts where id = -2147483647) <> 1 then
    raise exception 'RPC did not increment published post once';
  end if;
end;
$$;

-- A signed-in identity absent from the author registry must still be denied.
select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
set local role authenticated;
do $$
declare affected integer;
begin
  if public.is_blog_author() then raise exception 'Non-author admitted'; end if;
  if exists (select 1 from public.posts where id = -2147483648) then
    raise exception 'Non-author draft leak';
  end if;
  update public.posts set title = 'Forbidden' where id = -2147483647;
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Non-author update allowed'; end if;
  delete from public.posts where id = -2147483647;
  get diagnostics affected = row_count;
  if affected <> 0 then raise exception 'Non-author delete allowed'; end if;
  begin
    insert into public.posts (title, content, author_id)
      values ('Forbidden', 'Fixture', auth.uid());
    raise exception 'Non-author insert allowed';
  exception when insufficient_privilege then null;
  end;
end;
$$;
reset role;

do $$
begin
  perform set_config('request.jwt.claim.sub', (select user_id::text from private.blog_author), true);
end;
$$;
set local role authenticated;
do $$
declare affected integer;
begin
  if not public.is_blog_author() then raise exception 'Author denied'; end if;
  if not exists (select 1 from public.posts where id = -2147483648) then
    raise exception 'Author cannot read draft';
  end if;
  update public.posts set status = 'published' where id = -2147483648;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'Author cannot publish'; end if;
  update public.posts set status = 'draft' where id = -2147483648;
  begin
    update public.posts set views = 999 where id = -2147483647;
    raise exception 'Direct view overwrite allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.posts set author_id = auth.uid() where id = -2147483647;
    raise exception 'Author identity overwrite allowed';
  exception when insufficient_privilege then null;
  end;
  begin
    update public.posts set title = '' where id = -2147483647;
    raise exception 'Empty published title allowed';
  exception when check_violation then null;
  end;
  delete from public.posts where id = -2147483648;
  get diagnostics affected = row_count;
  if affected <> 1 then raise exception 'Author cannot delete'; end if;
end;
$$;
reset role;
rollback;
