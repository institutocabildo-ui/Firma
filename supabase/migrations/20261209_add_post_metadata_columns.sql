-- FIRMA: agregar los metadatos que usa el publicador.
-- Seguro para volver a ejecutar: no elimina usuarios ni publicaciones.

alter table public.posts
  add column if not exists title text,
  add column if not exists post_type text not null default 'note',
  add column if not exists link_url text,
  add column if not exists media_type text;

notify pgrst, 'reload schema';
