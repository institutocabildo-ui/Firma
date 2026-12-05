-- FIRMA! beta 49 — automated characters participate in the shared wall.
-- Apply ONLY to the dedicated beta Supabase project, never to production.
alter table public.posts add column if not exists bot_id text references public.universe_bots(id) on delete cascade;
alter table public.comments add column if not exists bot_id text references public.universe_bots(id) on delete cascade;

-- A wall entry has exactly one author: a real member or an explicitly labelled bot.
alter table public.posts alter column user_id drop not null;
alter table public.comments alter column user_id drop not null;
do $$ begin
  if not exists (select 1 from pg_constraint where conrelid='public.posts'::regclass and conname='posts_exactly_one_author') then
    alter table public.posts add constraint posts_exactly_one_author check (
      (user_id is not null and bot_id is null) or (user_id is null and bot_id is not null)
    );
  end if;
  if not exists (select 1 from pg_constraint where conrelid='public.comments'::regclass and conname='comments_exactly_one_author') then
    alter table public.comments add constraint comments_exactly_one_author check (
      (user_id is not null and bot_id is null) or (user_id is null and bot_id is not null)
    );
  end if;
end $$;

create index if not exists posts_bot_created_idx on public.posts(bot_id,created_at desc) where bot_id is not null;
create index if not exists comments_bot_created_idx on public.comments(bot_id,created_at desc) where bot_id is not null;

-- Bots are visible to all signed-in members; browser clients cannot write as bots.
alter table public.universe_bots enable row level security;
drop policy if exists "authenticated users read universe bots" on public.universe_bots;
create policy "authenticated users read universe bots" on public.universe_bots
  for select to authenticated using (true);

-- Keep existing member policies. The service-role automation worker bypasses RLS
-- and is the only component allowed to create bot-authored wall entries.
notify pgrst, 'reload schema';
