-- FIRMA direct messages: private one-to-one messages between accepted contacts.
create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  constraint direct_messages_not_self check (sender_id <> recipient_id)
);
create index if not exists direct_messages_pair_created_idx
  on public.direct_messages (sender_id, recipient_id, created_at);
create index if not exists direct_messages_recipient_created_idx
  on public.direct_messages (recipient_id, sender_id, created_at);
alter table public.direct_messages enable row level security;
drop policy if exists "Users can read their direct messages" on public.direct_messages;
create policy "Users can read their direct messages"
  on public.direct_messages for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = recipient_id);
drop policy if exists "Users can send messages to accepted contacts" on public.direct_messages;
create policy "Users can send messages to accepted contacts"
  on public.direct_messages for insert to authenticated
  with check (
    auth.uid() = sender_id
    and exists (
      select 1 from public.contacts c
      where c.status = 'accepted'
        and (
          (c.requester_id = sender_id and c.recipient_id = recipient_id)
          or
          (c.requester_id = recipient_id and c.recipient_id = sender_id)
        )
    )
  );
