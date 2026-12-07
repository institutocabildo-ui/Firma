-- FIRMA! performance indexes — additive and safe to re-run
-- These indexes support the wall's newest-first feed and per-post interaction lookups.
begin;

create index if not exists posts_created_at_id_desc_idx
  on public.posts (created_at desc, id desc);

create index if not exists comments_post_created_at_idx
  on public.comments (post_id, created_at asc);

create index if not exists post_signatures_post_user_idx
  on public.post_signatures (post_id, user_id);

create index if not exists group_members_group_user_idx
  on public.group_members (group_id, user_id);

commit;
