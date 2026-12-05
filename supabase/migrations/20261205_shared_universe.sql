-- FIRMA! beta 48 — shared social ecosystem
-- Apply ONLY to the dedicated beta Supabase project. Never run on production.
create extension if not exists pgcrypto;

-- Contact requests (the existing UI already expects this table).
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  constraint contacts_no_self check (requester_id <> recipient_id)
);
create unique index if not exists contacts_pair_unique
  on public.contacts (least(requester_id,recipient_id), greatest(requester_id,recipient_id));
create index if not exists contacts_recipient_status_idx
  on public.contacts(recipient_id,status,created_at desc);
alter table public.contacts enable row level security;
drop policy if exists "contact participants read" on public.contacts;
create policy "contact participants read" on public.contacts
  for select to authenticated using (auth.uid() = requester_id or auth.uid() = recipient_id);
drop policy if exists "users request contacts" on public.contacts;
create policy "users request contacts" on public.contacts
  for insert to authenticated with check (auth.uid() = requester_id);
drop policy if exists "recipients respond to contacts" on public.contacts;
create policy "recipients respond to contacts" on public.contacts
  for update to authenticated using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id and status in ('accepted','declined'));

-- Shared rooms and explicitly labelled automated characters.
create table if not exists public.universe_rooms (
  id text primary key,
  name text not null,
  description text not null default '',
  emoji text not null default '🌐',
  created_at timestamptz not null default now()
);
create table if not exists public.universe_bots (
  id text primary key,
  room_id text not null references public.universe_rooms(id) on delete cascade,
  display_name text not null,
  bio text not null default '',
  interests text[] not null default '{}',
  badge text not null default 'PERSONAJE AUTOMATIZADO',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(room_id,display_name),
  constraint universe_bot_badge_fixed check (badge = 'PERSONAJE AUTOMATIZADO')
);
create table if not exists public.universe_messages (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.universe_rooms(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  bot_id text references public.universe_bots(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  constraint universe_message_one_author check (
    (user_id is not null and bot_id is null) or
    (user_id is null and bot_id is not null)
  )
);
create index if not exists universe_messages_room_created_idx
  on public.universe_messages(room_id,created_at desc);
create index if not exists universe_bots_room_active_idx
  on public.universe_bots(room_id,active);

alter table public.universe_rooms enable row level security;
alter table public.universe_bots enable row level security;
alter table public.universe_messages enable row level security;
drop policy if exists "authenticated users read universe rooms" on public.universe_rooms;
create policy "authenticated users read universe rooms" on public.universe_rooms
  for select to authenticated using (true);
drop policy if exists "authenticated users read universe bots" on public.universe_bots;
create policy "authenticated users read universe bots" on public.universe_bots
  for select to authenticated using (true);
drop policy if exists "authenticated users read universe messages" on public.universe_messages;
create policy "authenticated users read universe messages" on public.universe_messages
  for select to authenticated using (true);
drop policy if exists "users write own universe messages" on public.universe_messages;
create policy "users write own universe messages" on public.universe_messages
  for insert to authenticated with check (auth.uid() = user_id and bot_id is null);

-- Bot messages are intentionally server-only. The automation service must use
-- a server-side secret; never expose a service_role key in browser JavaScript.
-- No client policy permits users to post as a bot.
notify pgrst, 'reload schema';
