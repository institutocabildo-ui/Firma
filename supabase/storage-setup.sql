-- FIRMA: reparar Storage de forma idempotente.
-- Ejecutar en Supabase SQL Editor del proyecto conectado a FIRMA.
-- No borra archivos ni modifica perfiles.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
 ('avatars','avatars',true,15728640,array['image/jpeg','image/png','image/webp','image/gif']),
 ('post-media','post-media',true,104857600,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']),
 ('profile-covers','profile-covers',true,20971520,array['image/jpeg','image/png','image/webp']),
 ('artist-audio','artist-audio',true,52428800,array['audio/mpeg','audio/mp4','audio/wav','audio/ogg','audio/aac','audio/x-m4a'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

-- Lectura pública para que las URL guardadas puedan mostrar medios.
drop policy if exists "FIRMA public read media" on storage.objects;
create policy "FIRMA public read media"
on storage.objects for select
to public
using (bucket_id in ('avatars','post-media','profile-covers','artist-audio'));

-- Cada usuario puede subir, actualizar y borrar únicamente dentro de su carpeta:
-- bucket/user_id/archivo.ext
drop policy if exists "FIRMA users upload own media" on storage.objects;
create policy "FIRMA users upload own media"
on storage.objects for insert
to authenticated
with check (
 bucket_id in ('avatars','post-media','profile-covers','artist-audio')
 and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "FIRMA users update own media" on storage.objects;
create policy "FIRMA users update own media"
on storage.objects for update
to authenticated
using (
 bucket_id in ('avatars','post-media','profile-covers','artist-audio')
 and (storage.foldername(name))[1] = auth.uid()::text
)
with check (
 bucket_id in ('avatars','post-media','profile-covers','artist-audio')
 and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "FIRMA users delete own media" on storage.objects;
create policy "FIRMA users delete own media"
on storage.objects for delete
to authenticated
using (
 bucket_id in ('avatars','post-media','profile-covers','artist-audio')
 and (storage.foldername(name))[1] = auth.uid()::text
);
