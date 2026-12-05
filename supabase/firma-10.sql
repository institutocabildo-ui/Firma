-- FIRMA! 10.0 — contactos y actividad social en notificaciones.
-- Ejecutar en Supabase SQL Editor después de contacts.sql, cultura.sql y notifications.sql.

alter table public.notifications
  drop constraint if exists notifications_type_check;
alter table public.notifications
  add constraint notifications_type_check
  check (type in (
    'private_signature','post_signature','comment',
    'contact_request','new_contact','new_follower','guestbook_signature'
  ));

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
drop trigger if exists firma_contact_request_notification on public.contacts;
create trigger firma_contact_request_notification
  after insert on public.contacts
  for each row execute function public.firma_notify_contact_request();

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
drop trigger if exists firma_contact_accepted_notification on public.contacts;
create trigger firma_contact_accepted_notification
  after update of status on public.contacts
  for each row execute function public.firma_notify_contact_accepted();

create or replace function public.firma_notify_new_follower()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.notifications(recipient_id, actor_id, type)
  values (new.following_id, new.follower_id, 'new_follower');
  return new;
end;
$$;
drop trigger if exists firma_new_follower_notification on public.profile_follows;
create trigger firma_new_follower_notification
  after insert on public.profile_follows
  for each row execute function public.firma_notify_new_follower();

create or replace function public.firma_notify_guestbook_signature()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  insert into public.notifications(recipient_id, actor_id, type)
  values (new.profile_id, new.author_id, 'guestbook_signature');
  return new;
end;
$$;
drop trigger if exists firma_guestbook_signature_notification on public.guestbook_signatures;
create trigger firma_guestbook_signature_notification
  after insert on public.guestbook_signatures
  for each row execute function public.firma_notify_guestbook_signature();

create index if not exists notifications_recipient_unread_created_idx
  on public.notifications(recipient_id, created_at desc) where read_at is null;

notify pgrst, 'reload schema';
