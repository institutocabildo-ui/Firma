-- FIRMA! Blogger social core — idempotent expansion
-- Apply only after reviewing the target Supabase project. Never run against production without approval.

begin;

-- Posts can be notes, blog entries, photos, videos, or link posts.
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


-- First-class in-app contacts. This is not the phone address book.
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
-- Preserve any legacy duplicate rows; enforce pair uniqueness only when existing data permits it.
do $firma$
begin
  if not exists (
    select 1 from public.contacts
    group by least(requester_id, recipient_id), greatest(requester_id, recipient_id)
    having count(*) > 1
  ) and not exists (
    select 1 from pg_indexes where schemaname='public' and indexname='contacts_one_relation_per_pair'
  ) then
    create unique index contacts_one_relation_per_pair
      on public.contacts (least(requester_id, recipient_id), greatest(requester_id, recipient_id));
  end if;
end;
$firma$;
create index if not exists contacts_recipient_status_idx
  on public.contacts(recipient_id, status, created_at desc);
create index if not exists contacts_requester_status_idx
  on public.contacts(requester_id, status, created_at desc);
alter table public.contacts enable row level security;
-- Replace legacy policies on this table with the participant-only rules below.
do $firma$
declare pol record;
begin
  for pol in select policyname from pg_policies where schemaname='public' and tablename='contacts'
  loop execute format('drop policy %I on public.contacts', pol.policyname); end loop;
end;
$firma$;

drop policy if exists "contacts participants read" on public.contacts;
create policy "contacts participants read" on public.contacts
  for select to authenticated
  using (auth.uid() = requester_id or auth.uid() = recipient_id);

drop policy if exists "users request contacts" on public.contacts;
create policy "users request contacts" on public.contacts
  for insert to authenticated
  with check (auth.uid() = requester_id and requester_id <> recipient_id);

drop policy if exists "recipients respond to contacts" on public.contacts;
create policy "recipients respond to contacts" on public.contacts
  for update to authenticated
  using (auth.uid() = recipient_id and status = 'pending')
  with check (auth.uid() = recipient_id and status in ('accepted','declined'));

drop policy if exists "contacts participants remove relation" on public.contacts;
create policy "contacts participants remove relation" on public.contacts
  for delete to authenticated
  using (auth.uid() = requester_id or auth.uid() = recipient_id);

-- Extend notification types without changing existing notification records.
alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications add constraint notifications_type_check
  check (type in ('private_signature','post_signature','comment','contact_request','contact_accepted'));

create or replace function public.firma_notify_contact_change()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.notifications(recipient_id, actor_id, type)
    values (new.recipient_id, new.requester_id, 'contact_request');
  elsif tg_op = 'UPDATE' and old.status = 'pending' and new.status = 'accepted' then
    insert into public.notifications(recipient_id, actor_id, type)
    values (new.requester_id, new.recipient_id, 'contact_accepted');
  end if;
  return new;
end;
$$;

drop trigger if exists firma_contact_notification on public.contacts;
create trigger firma_contact_notification
  after insert or update of status on public.contacts
  for each row execute function public.firma_notify_contact_change();


-- Group posts are visible only to members; ordinary wall posts stay shared.
drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts for select to authenticated
 using (group_id is null or exists (select 1 from public.group_members gm where gm.group_id = posts.group_id and gm.user_id = auth.uid()));
drop policy if exists "users create own posts" on public.posts;
create policy "users create own posts" on public.posts for insert to authenticated
 with check (auth.uid() = user_id and (group_id is null or exists (select 1 from public.group_members gm where gm.group_id = posts.group_id and gm.user_id = auth.uid())));
drop policy if exists "comments readable" on public.comments;
create policy "comments readable" on public.comments for select to authenticated
 using (exists (select 1 from public.posts p where p.id = comments.post_id and (p.group_id is null or exists (select 1 from public.group_members gm where gm.group_id = p.group_id and gm.user_id = auth.uid()))));
drop policy if exists "users create own comments" on public.comments;
create policy "users create own comments" on public.comments for insert to authenticated
 with check (auth.uid() = user_id and exists (select 1 from public.posts p where p.id = comments.post_id and (p.group_id is null or exists (select 1 from public.group_members gm where gm.group_id = p.group_id and gm.user_id = auth.uid()))));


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


create or replace function public.firma_guard_contact_update()
returns trigger language plpgsql set search_path=public,pg_temp
as $firma$
begin
  if new.id <> old.id or new.requester_id <> old.requester_id or new.recipient_id <> old.recipient_id or new.created_at <> old.created_at then
    raise exception 'Contact participants and identity cannot be changed';
  end if;
  if old.status <> 'pending' or new.status not in ('accepted','declined') then
    raise exception 'Only a pending contact request can be answered';
  end if;
  new.updated_at := now();
  return new;
end;
$firma$;
drop trigger if exists firma_guard_contact_update on public.contacts;
create trigger firma_guard_contact_update before update on public.contacts
for each row execute function public.firma_guard_contact_update();

drop policy if exists "post signatures readable" on public.post_signatures;
create policy "post signatures readable" on public.post_signatures for select to authenticated
 using (exists (select 1 from public.posts p where p.id=post_signatures.post_id and (p.group_id is null or exists (select 1 from public.group_members gm where gm.group_id=p.group_id and gm.user_id=auth.uid()))));

notify pgrst, 'reload schema';
commit;
