-- FIRMA! — reparación de contactos y correspondencia privada
-- Ejecutar completo en Supabase SQL Editor del proyecto conectado en config.js.

create extension if not exists pgcrypto;

-- Solicitudes de contacto y contactos aceptados.
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  constraint contacts_no_self check (requester_id <> recipient_id)
);

create unique index if not exists contacts_unique_pair_idx
  on public.contacts (least(requester_id,recipient_id), greatest(requester_id,recipient_id));

alter table public.contacts enable row level security;
drop policy if exists "contacts participants read" on public.contacts;
create policy "contacts participants read" on public.contacts
  for select to authenticated
  using (auth.uid() = requester_id or auth.uid() = recipient_id);

drop policy if exists "users request contacts" on public.contacts;
create policy "users request contacts" on public.contacts
  for insert to authenticated
  with check (auth.uid() = requester_id and requester_id <> recipient_id);

drop policy if exists "recipients respond contacts" on public.contacts;
create policy "recipients respond contacts" on public.contacts
  for update to authenticated
  using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id and status in ('accepted','declined'));

create index if not exists contacts_requester_created_idx
  on public.contacts (requester_id, created_at desc);
create index if not exists contacts_recipient_created_idx
  on public.contacts (recipient_id, created_at desc);

-- Correspondencia privada (no es un chat público).
create table if not exists public.private_signatures (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 1200),
  created_at timestamptz not null default now(),
  constraint private_signatures_no_self check (sender_id <> recipient_id)
);

create index if not exists private_signatures_pair_idx
  on public.private_signatures (sender_id, recipient_id, created_at desc);

alter table public.private_signatures enable row level security;
drop policy if exists "participants read private signatures" on public.private_signatures;
create policy "participants read private signatures" on public.private_signatures
  for select to authenticated
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

drop policy if exists "send own private signatures" on public.private_signatures;
create policy "send own private signatures" on public.private_signatures
  for insert to authenticated
  with check (auth.uid() = sender_id and sender_id <> recipient_id);

drop policy if exists "sender deletes private signatures" on public.private_signatures;
create policy "sender deletes private signatures" on public.private_signatures
  for delete to authenticated
  using (auth.uid() = sender_id);

notify pgrst, 'reload schema';
