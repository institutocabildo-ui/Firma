-- FIRMA! 10.0 — migración tolerante a instalaciones parciales.
-- Puede ejecutarse aunque notifications todavía no exista.
-- Requiere public.profiles. Los triggers se instalan cuando existe cada tabla origen.

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null default 'comment',
  created_at timestamptz not null default now(),
  read_at timestamptz
);

alter table public.notifications
  add column if not exists recipient_id uuid references public.profiles(id) on delete cascade,
  add column if not exists actor_id uuid references public.profiles(id) on delete set null,
  add column if not exists type text not null default 'comment',
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists read_at timestamptz;

alter table public.notifications
  drop constraint if exists notifications_type_check;
alter table public.notifications
  add constraint notifications_type_check
  check (type in (
    'private_signature','post_signature','comment',
    'contact_request','new_contact','new_follower','guestbook_signature'
  ));

create index if not exists notifications_recipient_unread_created_idx
  on public.notifications(recipient_id, created_at desc) where read_at is null;

create or replace function public.firma_notify_contact_request()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if new.status = 'pending' then
    insert into public.notifications(recipient_id, actor_id, type)
    values (new.recipient_id, new.requester_id, 'contact_request');
  end if;
  return new;
end;
$$;

create or replace function public.firma_notify_contact_accepted()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if old.status = 'pending' and new.status = 'accepted' then
    insert into public.notifications(recipient_id, actor_id, type)
    values (new.requester_id, new.recipient_id, 'new_contact');
  end if;
  return new;
end;
$$;

create or replace function public.firma_notify_new_follower()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.notifications(recipient_id, actor_id, type)
  values (new.following_id, new.follower_id, 'new_follower');
  return new;
end;
$$;

create or replace function public.firma_notify_guestbook_signature()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.notifications(recipient_id, actor_id, type)
  values (new.profile_id, new.author_id, 'guestbook_signature');
  return new;
end;
$$;

do $$
begin
  if to_regclass('public.contacts') is not null then
    execute 'drop trigger if exists firma_contact_request_notification on public.contacts';
    execute 'create trigger firma_contact_request_notification after insert on public.contacts for each row execute function public.firma_notify_contact_request()';
    execute 'drop trigger if exists firma_contact_accepted_notification on public.contacts';
    execute 'create trigger firma_contact_accepted_notification after update of status on public.contacts for each row execute function public.firma_notify_contact_accepted()';
  end if;

  if to_regclass('public.profile_follows') is not null then
    execute 'drop trigger if exists firma_new_follower_notification on public.profile_follows';
    execute 'create trigger firma_new_follower_notification after insert on public.profile_follows for each row execute function public.firma_notify_new_follower()';
  end if;

  if to_regclass('public.guestbook_signatures') is not null then
    execute 'drop trigger if exists firma_guestbook_signature_notification on public.guestbook_signatures';
    execute 'create trigger firma_guestbook_signature_notification after insert on public.guestbook_signatures for each row execute function public.firma_notify_guestbook_signature()';
  end if;
end;
$$;

notify pgrst, 'reload schema';
