-- FIRMA — muro personal y privacidad de publicaciones.
-- Ejecutar una vez en Supabase SQL Editor.
-- El muro principal solo muestra contenido propio y de contactos aceptados.
-- Las publicaciones de grupo solo se leen dentro de los grupos a los que se pertenece.

drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts
for select to authenticated
using (
  (
    group_id is not null
    and exists (
      select 1 from public.group_members gm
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
        select 1 from public.contacts c
        where c.status = 'accepted'
          and (
            (c.requester_id = auth.uid() and c.recipient_id = posts.user_id)
            or
            (c.recipient_id = auth.uid() and c.requester_id = posts.user_id)
          )
      )
    )
  )
);

drop policy if exists "comments readable" on public.comments;
create policy "comments readable" on public.comments
for select to authenticated
using (exists (
  select 1 from public.posts p where p.id = comments.post_id
));

drop policy if exists "users create own comments" on public.comments;
create policy "users create own comments" on public.comments
for insert to authenticated
with check (
  auth.uid() = user_id
  and exists (select 1 from public.posts p where p.id = comments.post_id)
);

drop policy if exists "post signatures readable" on public.post_signatures;
create policy "post signatures readable" on public.post_signatures
for select to authenticated
using (exists (
  select 1 from public.posts p where p.id = post_signatures.post_id
));

drop policy if exists "users leave own post signatures" on public.post_signatures;
create policy "users leave own post signatures" on public.post_signatures
for insert to authenticated
with check (
  auth.uid() = user_id
  and exists (select 1 from public.posts p where p.id = post_signatures.post_id)
);

notify pgrst, 'reload schema';
