-- FIRMA! — habilitar videos y subidas reanudables de hasta 100 MB
-- Ejecutar una sola vez en Supabase > SQL Editor.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values (
  'post-media',
  'post-media',
  true,
  104857600,
  array[
    'image/jpeg','image/png','image/webp','image/gif',
    'video/mp4','video/webm','video/quicktime',
    'video/3gpp','video/3gpp2','video/x-m4v','video/ogg'
  ]
)
on conflict (id) do update
set public = true,
    file_size_limit = 104857600,
    allowed_mime_types = excluded.allowed_mime_types;


-- Las políticas también deben existir si se actualiza un proyecto anterior
-- sin volver a ejecutar el esquema completo.
drop policy if exists "Post media owners upload" on storage.objects;
create policy "Post media owners upload" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'post-media'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

drop policy if exists "Post media public read" on storage.objects;
create policy "Post media public read" on storage.objects
for select to public
using (bucket_id = 'post-media');

drop policy if exists "Post media owners delete" on storage.objects;
create policy "Post media owners delete" on storage.objects
for delete to authenticated
using (
  bucket_id = 'post-media'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
);

-- Refrescar el esquema que expone Supabase.
notify pgrst, 'reload schema';
