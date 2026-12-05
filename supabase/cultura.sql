-- FIRMA! Cultura / perfiles creativos / comunidades con muro
create extension if not exists pgcrypto;

alter table public.profiles
  add column if not exists cover_url text,
  add column if not exists artist_enabled boolean not null default false,
  add column if not exists artist_name text not null default '',
  add column if not exists artist_bio text not null default '',
  add column if not exists spotify_url text not null default '',
  add column if not exists soundcloud_url text not null default '';

create table if not exists public.profile_follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint profile_follows_no_self check (follower_id <> following_id)
);
alter table public.profile_follows enable row level security;
drop policy if exists "follows readable" on public.profile_follows;
create policy "follows readable" on public.profile_follows for select to authenticated using (true);
drop policy if exists "follow as self" on public.profile_follows;
create policy "follow as self" on public.profile_follows for insert to authenticated with check (auth.uid() = follower_id and follower_id <> following_id);
drop policy if exists "unfollow as self" on public.profile_follows;
create policy "unfollow as self" on public.profile_follows for delete to authenticated using (auth.uid() = follower_id);

create table if not exists public.guestbook_signatures (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 800),
  created_at timestamptz not null default now(),
  constraint guestbook_no_self check (profile_id <> author_id)
);
alter table public.guestbook_signatures enable row level security;
drop policy if exists "guestbook readable" on public.guestbook_signatures;
create policy "guestbook readable" on public.guestbook_signatures for select to authenticated using (true);
drop policy if exists "guestbook write as author" on public.guestbook_signatures;
create policy "guestbook write as author" on public.guestbook_signatures for insert to authenticated with check (auth.uid() = author_id and author_id <> profile_id);
drop policy if exists "guestbook delete own" on public.guestbook_signatures;
create policy "guestbook delete own" on public.guestbook_signatures for delete to authenticated using (auth.uid() = author_id or auth.uid() = profile_id);

create table if not exists public.artist_tracks (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 120),
  audio_url text,
  source_url text,
  source_type text not null default 'audio' check (source_type in ('audio','spotify','soundcloud')),
  description text not null default '',
  created_at timestamptz not null default now(),
  constraint artist_track_has_source check (audio_url is not null or source_url is not null)
);
alter table public.artist_tracks enable row level security;
drop policy if exists "artist tracks readable" on public.artist_tracks;
create policy "artist tracks readable" on public.artist_tracks for select to authenticated using (true);
drop policy if exists "artists manage own tracks" on public.artist_tracks;
create policy "artists manage own tracks" on public.artist_tracks for all to authenticated using (auth.uid() = profile_id) with check (auth.uid() = profile_id);

create table if not exists public.group_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);
alter table public.group_posts enable row level security;
drop policy if exists "group posts readable" on public.group_posts;
create policy "group posts readable" on public.group_posts for select to authenticated using (true);
drop policy if exists "group members publish" on public.group_posts;
create policy "group members publish" on public.group_posts for insert to authenticated with check (
  auth.uid() = user_id and exists (
    select 1 from public.group_members gm
    where gm.group_id = group_posts.group_id and gm.user_id = auth.uid()
  )
);
drop policy if exists "group post owner deletes" on public.group_posts;
create policy "group post owner deletes" on public.group_posts for delete to authenticated using (auth.uid() = user_id);

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('profile-covers','profile-covers',true,8388608,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=8388608,allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "profile cover upload own folder" on storage.objects;
create policy "profile cover upload own folder" on storage.objects for insert to authenticated
with check (bucket_id='profile-covers' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "profile cover update own folder" on storage.objects;
create policy "profile cover update own folder" on storage.objects for update to authenticated
using (bucket_id='profile-covers' and (storage.foldername(name))[1]=(select auth.uid()::text))
with check (bucket_id='profile-covers' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "profile cover delete own folder" on storage.objects;
create policy "profile cover delete own folder" on storage.objects for delete to authenticated
using (bucket_id='profile-covers' and (storage.foldername(name))[1]=(select auth.uid()::text));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('artist-audio','artist-audio',true,52428800,array['audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/webm'])
on conflict (id) do update set public=true,file_size_limit=52428800,allowed_mime_types=array['audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','audio/x-wav','audio/webm'];
drop policy if exists "artist audio upload own folder" on storage.objects;
create policy "artist audio upload own folder" on storage.objects for insert to authenticated
with check (bucket_id='artist-audio' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "artist audio update own folder" on storage.objects;
create policy "artist audio update own folder" on storage.objects for update to authenticated
using (bucket_id='artist-audio' and (storage.foldername(name))[1]=(select auth.uid()::text))
with check (bucket_id='artist-audio' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "artist audio delete own folder" on storage.objects;
create policy "artist audio delete own folder" on storage.objects for delete to authenticated
using (bucket_id='artist-audio' and (storage.foldername(name))[1]=(select auth.uid()::text));

create index if not exists group_posts_group_created_idx on public.group_posts(group_id,created_at desc);
create index if not exists guestbook_profile_created_idx on public.guestbook_signatures(profile_id,created_at desc);
create index if not exists artist_tracks_profile_created_idx on public.artist_tracks(profile_id,created_at desc);
notify pgrst, 'reload schema';
