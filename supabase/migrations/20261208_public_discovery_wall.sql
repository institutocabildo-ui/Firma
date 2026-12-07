-- FIRMA — muro de descubrimiento para usuarios autenticados.
-- Las publicaciones personales son visibles para cualquier usuario con sesión.
-- Las publicaciones de grupos siguen limitadas a sus miembros.
-- Las firmas privadas no se modifican.

drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts
for select to authenticated
using (
  group_id is null
  or exists (
    select 1
    from public.group_members gm
    where gm.group_id = posts.group_id
      and gm.user_id = auth.uid()
  )
);

-- Los comentarios solo se leen si la publicación padre es visible.
drop policy if exists "comments readable" on public.comments;
create policy "comments readable" on public.comments
for select to authenticated
using (exists (
  select 1 from public.posts p where p.id = comments.post_id
));

-- Las firmas públicas solo se leen si la publicación padre es visible.
drop policy if exists "post signatures readable" on public.post_signatures;
create policy "post signatures readable" on public.post_signatures
for select to authenticated
using (exists (
  select 1 from public.posts p where p.id = post_signatures.post_id
));

notify pgrst, 'reload schema';
