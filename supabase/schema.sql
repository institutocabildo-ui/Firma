-- FIRMA! v44 — ejecutar completo en Supabase SQL Editor
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Nuevo usuario',
  bio text not null default '',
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
do $$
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
$$;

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


-- Limpieza: eliminar el campo WhatsApp del perfil.
alter table public.profiles drop column if exists whatsapp_url;
notify pgrst, 'reload schema';


-- FIRMA! 2026 — perfiles artísticos y música (migración idempotente)
alter table public.profiles add column if not exists cover_url text;
alter table public.profiles add column if not exists artist_enabled boolean not null default false;
alter table public.profiles add column if not exists artist_name text not null default '';
alter table public.profiles add column if not exists artist_bio text not null default '';
alter table public.profiles add column if not exists spotify_url text not null default '';
alter table public.profiles add column if not exists soundcloud_url text not null default '';

create table if not exists public.artist_tracks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 120),
  audio_url text,
  source_url text,
  source_type text not null default 'audio' check (source_type in ('audio','link')),
  description text not null default '',
  created_at timestamptz not null default now(),
  constraint artist_track_has_source check (
    (audio_url is not null and length(trim(audio_url)) > 0)
    or (source_url is not null and length(trim(source_url)) > 0)
  )
);
create index if not exists artist_tracks_profile_created_idx
  on public.artist_tracks(profile_id, created_at desc);
alter table public.artist_tracks enable row level security;
drop policy if exists "artist tracks readable" on public.artist_tracks;
create policy "artist tracks readable" on public.artist_tracks
  for select to authenticated using (true);
drop policy if exists "artists publish own tracks" on public.artist_tracks;
create policy "artists publish own tracks" on public.artist_tracks
  for insert to authenticated with check (auth.uid() = profile_id);
drop policy if exists "artists update own tracks" on public.artist_tracks;
create policy "artists update own tracks" on public.artist_tracks
  for update to authenticated using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);
drop policy if exists "artists delete own tracks" on public.artist_tracks;
create policy "artists delete own tracks" on public.artist_tracks
  for delete to authenticated using (auth.uid() = profile_id);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('profile-covers','profile-covers',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=8388608,
  allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Profile cover owners upload" on storage.objects;
create policy "Profile cover owners upload" on storage.objects for insert to authenticated
with check (bucket_id='profile-covers' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Profile cover public read" on storage.objects;
create policy "Profile cover public read" on storage.objects for select to public using (bucket_id='profile-covers');
drop policy if exists "Profile cover owners delete" on storage.objects;
create policy "Profile cover owners delete" on storage.objects for delete to authenticated
using (bucket_id='profile-covers' and (storage.foldername(name))[1]=(select auth.uid()::text));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('artist-audio','artist-audio',true,52428800,array[
 'audio/mpeg','audio/mp3','audio/mp4','audio/aac','audio/wav','audio/x-wav',
 'audio/ogg','audio/webm','audio/flac','audio/x-flac','audio/m4a'
])
on conflict (id) do update set public=true,file_size_limit=52428800,
  allowed_mime_types=array['audio/mpeg','audio/mp3','audio/mp4','audio/aac','audio/wav','audio/x-wav','audio/ogg','audio/webm','audio/flac','audio/x-flac','audio/m4a'];
drop policy if exists "Artist audio owners upload" on storage.objects;
create policy "Artist audio owners upload" on storage.objects for insert to authenticated
with check (bucket_id='artist-audio' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "Artist audio public read" on storage.objects;
create policy "Artist audio public read" on storage.objects for select to public using (bucket_id='artist-audio');
drop policy if exists "Artist audio owners delete" on storage.objects;
create policy "Artist audio owners delete" on storage.objects for delete to authenticated
using (bucket_id='artist-audio' and (storage.foldername(name))[1]=(select auth.uid()::text));

notify pgrst, 'reload schema';
