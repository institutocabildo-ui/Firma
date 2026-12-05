-- FIRMA! grupos con conversaciones
-- Ejecutar una vez en Supabase SQL Editor antes de publicar la versión que usa el chat.
create table if not exists public.group_messages (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists group_messages_group_created_idx
  on public.group_messages(group_id, created_at asc);
alter table public.group_messages enable row level security;
drop policy if exists "group members read messages" on public.group_messages;
create policy "group members read messages" on public.group_messages
  for select to authenticated
  using (exists (
    select 1 from public.group_members gm
    where gm.group_id = group_messages.group_id and gm.user_id = auth.uid()
  ));
drop policy if exists "group members send messages" on public.group_messages;
create policy "group members send messages" on public.group_messages
  for insert to authenticated
  with check (
    auth.uid() = user_id and exists (
      select 1 from public.group_members gm
      where gm.group_id = group_messages.group_id and gm.user_id = auth.uid()
    )
  );
notify pgrst, 'reload schema';
