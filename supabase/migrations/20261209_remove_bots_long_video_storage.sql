-- FIRMA: retirar definitivamente las cuentas automatizadas y habilitar videos largos.
-- Ejecutar una vez en Supabase SQL Editor después de desplegar la versión correspondiente.

-- Completar las columnas que usa el publicador y las vistas de publicaciones.
-- IF NOT EXISTS permite aplicar esta migración aunque algunas ya existan.
alter table public.posts
  add column if not exists title text,
  add column if not exists post_type text not null default 'note',
  add column if not exists link_url text,
  add column if not exists media_type text;


alter table public.profiles add column if not exists is_bot boolean not null default false;

-- El borrado de auth.users elimina en cascada el perfil y sus publicaciones asociadas.
-- No se borran publicaciones ni cuentas humanas.
delete from auth.users u
using public.profiles p
where p.id = u.id and p.is_bot is true;

-- Videos de hasta 2 GiB por archivo. La cuota global y el plan de Supabase siguen aplicando.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('post-media','post-media',true,2147483648,array[
'image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm',
'video/quicktime','video/3gpp','video/3gpp2','video/x-m4v','video/ogg'
])
on conflict (id) do update set public=true,file_size_limit=2147483648,allowed_mime_types=excluded.allowed_mime_types;

notify pgrst, 'reload schema';
