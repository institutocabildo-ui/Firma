-- FIRMA — publicaciones de cuentas automatizadas en el muro.
-- Las cuentas bot pueden dar movimiento al muro sin abrir las publicaciones
-- personales de usuarios humanos ni modificar la privacidad de grupos.

alter table public.profiles
  add column if not exists is_bot boolean not null default false;

drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts
for select to authenticated
using (
  (
    group_id is not null
    and exists (
      select 1
      from public.group_members gm
      where gm.group_id = posts.group_id
        and gm.user_id = auth.uid()
    )
  )
  or
  (
    group_id is null
    and (
      user_id = auth.uid()
      or exists (
        select 1
        from public.contacts c
        where c.status = 'accepted'
          and (
            (c.requester_id = auth.uid() and c.recipient_id = posts.user_id)
            or
            (c.recipient_id = auth.uid() and c.requester_id = posts.user_id)
          )
      )
      or exists (
        select 1
        from public.profiles bot_profile
        where bot_profile.id = posts.user_id
          and bot_profile.is_bot = true
      )
    )
  )
);

notify pgrst, 'reload schema';
