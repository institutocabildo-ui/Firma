-- FIRMA! — notificaciones reales (migración idempotente)
-- Ejecutar una sola vez en Supabase SQL Editor.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null check (type in ('private_signature','post_signature','comment')),
  post_id uuid references public.posts(id) on delete cascade,
  private_signature_id uuid references public.private_signatures(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists notifications_recipient_created_idx
  on public.notifications(recipient_id, created_at desc);
create index if not exists notifications_unread_idx
  on public.notifications(recipient_id) where read_at is null;
alter table public.notifications enable row level security;
drop policy if exists "users read own notifications" on public.notifications;
create policy "users read own notifications" on public.notifications
  for select to authenticated using (auth.uid() = recipient_id);
drop policy if exists "users mark own notifications read" on public.notifications;
create policy "users mark own notifications read" on public.notifications
  for update to authenticated using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id);

create or replace function public.firma_notify_private_signature()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.notifications(recipient_id, actor_id, type, private_signature_id)
  values (new.recipient_id, new.sender_id, 'private_signature', new.id);
  return new;
end;
$$;
drop trigger if exists firma_private_signature_notification on public.private_signatures;
create trigger firma_private_signature_notification
  after insert on public.private_signatures
  for each row execute function public.firma_notify_private_signature();

create or replace function public.firma_notify_comment()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
declare post_owner uuid;
begin
  select user_id into post_owner from public.posts where id = new.post_id;
  if post_owner is not null and post_owner <> new.user_id then
    insert into public.notifications(recipient_id, actor_id, type, post_id, comment_id)
    values (post_owner, new.user_id, 'comment', new.post_id, new.id);
  end if;
  return new;
end;
$$;
drop trigger if exists firma_comment_notification on public.comments;
create trigger firma_comment_notification
  after insert on public.comments
  for each row execute function public.firma_notify_comment();

create or replace function public.firma_notify_post_signature()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
declare post_owner uuid;
begin
  select user_id into post_owner from public.posts where id = new.post_id;
  if post_owner is not null and post_owner <> new.user_id then
    insert into public.notifications(recipient_id, actor_id, type, post_id)
    values (post_owner, new.user_id, 'post_signature', new.post_id);
  end if;
  return new;
end;
$$;
drop trigger if exists firma_post_signature_notification on public.post_signatures;
create trigger firma_post_signature_notification
  after insert on public.post_signatures
  for each row execute function public.firma_notify_post_signature();

notify pgrst, 'reload schema';
