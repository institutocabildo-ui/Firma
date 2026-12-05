-- FIRMA! Public wall migration
-- Allows visitors without an account to read public community content.
-- All write actions remain restricted to authenticated users by existing policies.

drop policy if exists "profiles readable by visitors" on public.profiles;
create policy "profiles readable by visitors"
on public.profiles for select to anon, authenticated
using (true);

drop policy if exists "posts readable by visitors" on public.posts;
create policy "posts readable by visitors"
on public.posts for select to anon, authenticated
using (true);

drop policy if exists "comments readable by visitors" on public.comments;
create policy "comments readable by visitors"
on public.comments for select to anon, authenticated
using (true);

drop policy if exists "post signatures readable by visitors" on public.post_signatures;
create policy "post signatures readable by visitors"
on public.post_signatures for select to anon, authenticated
using (true);
