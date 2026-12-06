-- SQL Editor only. Replace the placeholder LOCALLY; never commit a real user ID.
-- Create the author in Authentication > Users first. Re-running with another
-- author fails instead of silently transferring ownership.
begin;
insert into private.blog_author (singleton, user_id)
values (true, 'REPLACE_WITH_AUTH_USER_UUID'::uuid);
commit;
