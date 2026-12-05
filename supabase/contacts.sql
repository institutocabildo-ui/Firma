-- FIRMA! contacts: friend requests and accepted contacts
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  constraint contacts_no_self check (requester_id <> recipient_id)
);

-- Prevent duplicate requests in either direction.
drop index if exists public.contacts_unique_pair;
create unique index contacts_unique_pair
on public.contacts (least(requester_id, recipient_id), greatest(requester_id, recipient_id))
where status <> 'declined';

alter table public.contacts enable row level security;

drop policy if exists "contacts_select_participant" on public.contacts;
create policy "contacts_select_participant"
on public.contacts for select to authenticated
using (requester_id = auth.uid() or recipient_id = auth.uid());

drop policy if exists "contacts_insert_requester" on public.contacts;
create policy "contacts_insert_requester"
on public.contacts for insert to authenticated
with check (requester_id = auth.uid() and recipient_id <> auth.uid() and status = 'pending');

drop policy if exists "contacts_recipient_respond" on public.contacts;
create policy "contacts_recipient_respond"
on public.contacts for update to authenticated
using (recipient_id = auth.uid() and status = 'pending')
with check (recipient_id = auth.uid() and status in ('accepted','declined'));

notify pgrst, 'reload schema';
