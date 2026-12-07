-- FIRMA! v44 — ejecutar completo en Supabase SQL Editor
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Nuevo usuario',
  bio text not null default '',
  world_status text not null default '',
  world_listening text not null default '',
  world_watching text not null default '',
  world_doing text not null default '',
  world_liking text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null default '',
  image_url text,
  created_at timestamptz not null default now(),
  constraint post_has_content check (length(trim(body)) > 0 or image_url is not null)
);
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(trim(body)) > 0 and length(body) <= 2000),
  created_at timestamptz not null default now()
);
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 80),
  description text not null default '',
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id,user_id)
);
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  receiver_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(trim(body)) > 0 and length(body) <= 5000),
  created_at timestamptz not null default now(),
  constraint messages_no_self check (sender_id <> receiver_id)
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'display_name',''), split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_firma on auth.users;
create trigger on_auth_user_created_firma after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
drop policy if exists "profile owner updates" on public.profiles;
create policy "profile owner updates" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "profile owner inserts" on public.profiles;
create policy "profile owner inserts" on public.profiles for insert to authenticated with check (auth.uid() = id);

drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts for select to authenticated using (true);
drop policy if exists "users create own posts" on public.posts;
create policy "users create own posts" on public.posts for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "owners update posts" on public.posts;
create policy "owners update posts" on public.posts for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "owners delete posts" on public.posts;
create policy "owners delete posts" on public.posts for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "comments readable" on public.comments;
create policy "comments readable" on public.comments for select to authenticated using (true);
drop policy if exists "users create own comments" on public.comments;
create policy "users create own comments" on public.comments for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "owners delete comments" on public.comments;
create policy "owners delete comments" on public.comments for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "groups readable" on public.groups;
create policy "groups readable" on public.groups for select to authenticated using (true);
drop policy if exists "signed in create groups" on public.groups;
create policy "signed in create groups" on public.groups for insert to authenticated with check (auth.uid() = created_by);
drop policy if exists "creator updates groups" on public.groups;
create policy "creator updates groups" on public.groups for update to authenticated using (auth.uid() = created_by) with check (auth.uid() = created_by);
drop policy if exists "creator deletes groups" on public.groups;
create policy "creator deletes groups" on public.groups for delete to authenticated using (auth.uid() = created_by);

drop policy if exists "memberships readable" on public.group_members;
create policy "memberships readable" on public.group_members for select to authenticated using (true);
drop policy if exists "users join as self" on public.group_members;
create policy "users join as self" on public.group_members for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "users leave as self" on public.group_members;
create policy "users leave as self" on public.group_members for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "participants read messages" on public.messages;
create policy "participants read messages" on public.messages for select to authenticated using (auth.uid() = sender_id or auth.uid() = receiver_id);
drop policy if exists "sender sends message" on public.messages;
create policy "sender sends message" on public.messages for insert to authenticated with check (auth.uid() = sender_id);
drop policy if exists "sender deletes message" on public.messages;
create policy "sender deletes message" on public.messages for delete to authenticated using (auth.uid() = sender_id);

create index if not exists posts_created_at_idx on public.posts(created_at desc);
create index if not exists comments_post_id_idx on public.comments(post_id,created_at);
create index if not exists messages_pair_idx on public.messages(sender_id,receiver_id,created_at);

-- FIRMA! perfiles con foto y almacenamiento de avatares
alter table public.profiles add column if not exists avatar_url text;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public = true, file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];
drop policy if exists "Avatar owners can upload" on storage.objects;
create policy "Avatar owners can upload" on storage.objects
for insert to authenticated
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text));
drop policy if exists "Avatar owners can update" on storage.objects;
create policy "Avatar owners can update" on storage.objects
for update to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text))
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text));
drop policy if exists "Avatar owners can delete" on storage.objects;
create policy "Avatar owners can delete" on storage.objects
for delete to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text));


-- FIRMA! acceso con nombre de usuario (sin correo real)
alter table public.profiles add column if not exists username text;

update public.profiles
set username = 'user_' || substr(replace(id::text, '-', ''), 1, 12)
where username is null or btrim(username) = '';

create unique index if not exists profiles_username_unique
on public.profiles (lower(username));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  chosen_username text;
begin
  chosen_username := lower(coalesce(
    nullif(new.raw_user_meta_data->>'username', ''),
    'user_' || substr(replace(new.id::text, '-', ''), 1, 12)
  ));

  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    chosen_username,
    coalesce(nullif(new.raw_user_meta_data->>'display_name',''), chosen_username)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- FIRMA! v45 — firmas privadas, firmas del muro, enlaces voluntarios y multimedia
alter table public.profiles add column if not exists whatsapp_url text;
alter table public.profiles add column if not exists instagram_url text;
alter table public.posts add column if not exists media_type text;

create table if not exists public.post_signatures (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id,user_id)
);

-- Reparación idempotente: CREATE TABLE IF NOT EXISTS no agrega FKs
-- si la tabla ya existía de una versión anterior.
do $post_signature_fix$
begin
  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.post_signatures'::regclass
      and conname = 'post_signatures_post_id_fkey'
  ) then
    alter table public.post_signatures
      add constraint post_signatures_post_id_fkey
      foreign key (post_id) references public.posts(id) on delete cascade;
  end if;
end;
$post_signature_fix$;

alter table public.post_signatures enable row level security;
drop policy if exists "post signatures readable" on public.post_signatures;
create policy "post signatures readable" on public.post_signatures for select to authenticated using (true);
drop policy if exists "users leave own post signatures" on public.post_signatures;
create policy "users leave own post signatures" on public.post_signatures for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "users remove own post signatures" on public.post_signatures;
create policy "users remove own post signatures" on public.post_signatures for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.private_signatures (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 1200),
  created_at timestamptz not null default now(),
  constraint private_signatures_no_self check (sender_id <> recipient_id)
);
create index if not exists private_signatures_pair_idx on public.private_signatures(sender_id,recipient_id,created_at desc);
alter table public.private_signatures enable row level security;
drop policy if exists "participants read private signatures" on public.private_signatures;
create policy "participants read private signatures" on public.private_signatures for select to authenticated using (auth.uid() = sender_id or auth.uid() = recipient_id);
drop policy if exists "send own private signatures" on public.private_signatures;
create policy "send own private signatures" on public.private_signatures for insert to authenticated with check (auth.uid() = sender_id);
drop policy if exists "sender deletes private signatures" on public.private_signatures;
create policy "sender deletes private signatures" on public.private_signatures for delete to authenticated using (auth.uid() = sender_id);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('post-media','post-media',true,104857600,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime','video/3gpp','video/3gpp2','video/x-m4v','video/ogg'])
on conflict (id) do update set public=true,file_size_limit=104857600,allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime','video/3gpp','video/3gpp2','video/x-m4v','video/ogg'];
drop policy if exists "Post media owners upload" on storage.objects;
create policy "Post media owners upload" on storage.objects for insert to authenticated
with check (bucket_id='post-media' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Post media public read" on storage.objects;
create policy "Post media public read" on storage.objects for select to public using (bucket_id='post-media');
drop policy if exists "Post media owners delete" on storage.objects;
create policy "Post media owners delete" on storage.objects for delete to authenticated
using (bucket_id='post-media' and (storage.foldername(name))[1]=(select auth.uid()::text));

-- El intercambio de firmas es correspondencia, no chat. Desactivar las
-- políticas heredadas de mensajes para que no quede un Messenger utilizable.
drop policy if exists "participants read messages" on public.messages;
drop policy if exists "sender sends message" on public.messages;
drop policy if exists "sender deletes message" on public.messages;

-- La correspondencia privada se ve solo entre sus dos participantes.

-- Actualizar la caché de relaciones que usa la API REST de Supabase.
notify pgrst, 'reload schema';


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


-- FIRMA! blogger social core: contactos propios, entradas de blog y comentarios encadenados.
alter table public.posts add column if not exists post_type text not null default 'note';
alter table public.posts add column if not exists title text;
alter table public.posts add column if not exists link_url text;
alter table public.posts add column if not exists group_id uuid references public.groups(id) on delete set null;
alter table public.posts drop constraint if exists posts_post_type_check;
alter table public.posts add constraint posts_post_type_check check (post_type in ('note','blog','photo','video','link'));
alter table public.posts drop constraint if exists posts_title_length_check;
alter table public.posts add constraint posts_title_length_check check (title is null or length(title) <= 160);
alter table public.posts drop constraint if exists posts_link_url_check;
alter table public.posts add constraint posts_link_url_check check (link_url is null or link_url ~* '^https?://');
alter table public.posts drop constraint if exists post_has_content;
alter table public.posts add constraint post_has_content check (length(trim(body)) > 0 or image_url is not null or link_url is not null);
create index if not exists posts_group_created_idx on public.posts(group_id, created_at desc);
create index if not exists posts_type_created_idx on public.posts(post_type, created_at desc);
create table if not exists public.contacts (
 id uuid primary key default gen_random_uuid(),
 requester_id uuid not null references public.profiles(id) on delete cascade,
 recipient_id uuid not null references public.profiles(id) on delete cascade,
 status text not null default 'pending' check (status in ('pending','accepted','declined')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint contacts_no_self check (requester_id <> recipient_id)
);
alter table public.contacts add column if not exists created_at timestamptz not null default now();
alter table public.contacts add column if not exists updated_at timestamptz not null default now();
do $firma$ begin if not exists (select 1 from public.contacts group by least(requester_id,recipient_id),greatest(requester_id,recipient_id) having count(*)>1) and not exists (select 1 from pg_indexes where schemaname='public' and indexname='contacts_one_relation_per_pair') then create unique index contacts_one_relation_per_pair on public.contacts (least(requester_id,recipient_id),greatest(requester_id,recipient_id)); end if; end; $firma$;
create index if not exists contacts_recipient_status_idx on public.contacts(recipient_id,status,created_at desc);
create index if not exists contacts_requester_status_idx on public.contacts(requester_id,status,created_at desc);
alter table public.contacts enable row level security;
do $firma$ declare pol record; begin for pol in select policyname from pg_policies where schemaname='public' and tablename='contacts' loop execute format('drop policy %I on public.contacts',pol.policyname); end loop; end; $firma$;
drop policy if exists "contacts participants read" on public.contacts;
create policy "contacts participants read" on public.contacts for select to authenticated using (auth.uid()=requester_id or auth.uid()=recipient_id);
drop policy if exists "users request contacts" on public.contacts;
create policy "users request contacts" on public.contacts for insert to authenticated with check (auth.uid()=requester_id and requester_id<>recipient_id);
drop policy if exists "recipients respond to contacts" on public.contacts;
create policy "recipients respond to contacts" on public.contacts for update to authenticated using (auth.uid()=recipient_id and status='pending') with check (auth.uid()=recipient_id and status in ('accepted','declined'));
drop policy if exists "contacts participants remove relation" on public.contacts;
create policy "contacts participants remove relation" on public.contacts for delete to authenticated using (auth.uid()=requester_id or auth.uid()=recipient_id);

-- Los creadores pueden invitar únicamente a contactos que ya aceptaron la relación.
drop policy if exists "group creators invite accepted contacts" on public.group_members;
create policy "group creators invite accepted contacts" on public.group_members
for insert to authenticated
with check (
  exists (
    select 1 from public.groups g
    where g.id = group_members.group_id and g.created_by = auth.uid()
  )
  and exists (
    select 1 from public.contacts c
    where c.status = 'accepted'
      and (
        (c.requester_id = auth.uid() and c.recipient_id = group_members.user_id)
        or (c.recipient_id = auth.uid() and c.requester_id = group_members.user_id)
      )
  )
);
alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications add constraint notifications_type_check check (type in ('private_signature','post_signature','comment','contact_request','contact_accepted'));
create or replace function public.firma_notify_contact_change() returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
 if tg_op='INSERT' then insert into public.notifications(recipient_id,actor_id,type) values(new.recipient_id,new.requester_id,'contact_request');
 elsif tg_op='UPDATE' and old.status='pending' and new.status='accepted' then insert into public.notifications(recipient_id,actor_id,type) values(new.requester_id,new.recipient_id,'contact_accepted'); end if;
 return new;
end; $$;
drop trigger if exists firma_contact_notification on public.contacts;
create trigger firma_contact_notification after insert or update of status on public.contacts for each row execute function public.firma_notify_contact_change();
-- Group posts are visible and writable only to members. Main-wall posts remain shared.
-- Muro personal: solo publicaciones propias, de contactos aceptados o de grupos propios.
drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts for select to authenticated
 using (
  group_id is null
  or exists (select 1 from public.group_members gm where gm.group_id=posts.group_id and gm.user_id=auth.uid())
 );
drop policy if exists "users create own posts" on public.posts;
create policy "users create own posts" on public.posts for insert to authenticated
 with check (auth.uid()=user_id and (group_id is null or exists (select 1 from public.group_members gm where gm.group_id=posts.group_id and gm.user_id=auth.uid())));
drop policy if exists "comments readable" on public.comments;
create policy "comments readable" on public.comments for select to authenticated
 using (exists (select 1 from public.posts p where p.id=comments.post_id));
drop policy if exists "users create own comments" on public.comments;
create policy "users create own comments" on public.comments for insert to authenticated
 with check (auth.uid()=user_id and exists (select 1 from public.posts p where p.id=comments.post_id));
drop policy if exists "post signatures readable" on public.post_signatures;
create policy "post signatures readable" on public.post_signatures for select to authenticated
 using (exists (select 1 from public.posts p where p.id=post_signatures.post_id));
drop policy if exists "users leave own post signatures" on public.post_signatures;
create policy "users leave own post signatures" on public.post_signatures for insert to authenticated
 with check (auth.uid()=user_id and exists (select 1 from public.posts p where p.id=post_signatures.post_id));

drop policy if exists "owners update posts" on public.posts;
create policy "owners update posts" on public.posts for update to authenticated
 using (auth.uid()=user_id and (group_id is null or exists (select 1 from public.group_members gm where gm.group_id=posts.group_id and gm.user_id=auth.uid())))
 with check (auth.uid()=user_id and (group_id is null or exists (select 1 from public.group_members gm where gm.group_id=posts.group_id and gm.user_id=auth.uid())));
drop policy if exists "owners delete posts" on public.posts;
create policy "owners delete posts" on public.posts for delete to authenticated
 using (auth.uid()=user_id and (group_id is null or exists (select 1 from public.group_members gm where gm.group_id=posts.group_id and gm.user_id=auth.uid())));
drop policy if exists "users leave own post signatures" on public.post_signatures;
create policy "users leave own post signatures" on public.post_signatures for insert to authenticated
 with check (auth.uid()=user_id and exists (select 1 from public.posts p where p.id=post_signatures.post_id and (p.group_id is null or exists (select 1 from public.group_members gm where gm.group_id=p.group_id and gm.user_id=auth.uid()))));


drop policy if exists "post signatures readable" on public.post_signatures;
create policy "post signatures readable" on public.post_signatures for select to authenticated
 using (exists (select 1 from public.posts p where p.id=post_signatures.post_id and (p.group_id is null or exists (select 1 from public.group_members gm where gm.group_id=p.group_id and gm.user_id=auth.uid()))));
create or replace function public.firma_guard_contact_update()
returns trigger language plpgsql set search_path=public,pg_temp as $firma$
begin
 if new.id<>old.id or new.requester_id<>old.requester_id or new.recipient_id<>old.recipient_id or new.created_at<>old.created_at then raise exception 'Contact participants and identity cannot be changed'; end if;
 if old.status<>'pending' or new.status not in ('accepted','declined') then raise exception 'Only a pending contact request can be answered'; end if;
 new.updated_at:=now();return new;
end; $firma$;
drop trigger if exists firma_guard_contact_update on public.contacts;
create trigger firma_guard_contact_update before update on public.contacts for each row execute function public.firma_guard_contact_update();
notify pgrst, 'reload schema';


-- FIRMA: portadas personales y fondos de muro independientes
alter table public.profiles add column if not exists cover_url text;
alter table public.profiles add column if not exists wall_background_url text;
notify pgrst, 'reload schema';
