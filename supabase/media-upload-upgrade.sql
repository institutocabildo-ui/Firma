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

-- Refrescar el esquema que expone Supabase.
notify pgrst, 'reload schema';
