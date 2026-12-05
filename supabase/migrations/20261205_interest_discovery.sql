-- FIRMA! — intereses de perfil y descubrimiento por afinidad.
-- Ejecutar después de 20261205_profile_contact_privacy.sql.
-- Solo agrega columnas; no altera ni elimina perfiles existentes.

alter table public.profiles
  add column if not exists interests text[] not null default '{}',
  add column if not exists area_label text,
  add column if not exists connection_intent text not null default 'Amistad';

alter table public.profiles
  drop constraint if exists profiles_connection_intent_check;

alter table public.profiles
  add constraint profiles_connection_intent_check
  check (connection_intent in ('Amistad', 'Compartir actividad', 'Colaborar', 'Conversar'));

-- La migración de privacidad anterior restringe SELECT a columnas explícitas.
-- Concedemos lectura pública solo a estos nuevos campos no sensibles.
grant select (interests, area_label, connection_intent)
  on table public.profiles to authenticated;

comment on column public.profiles.interests is
  'Intereses públicos elegidos por el titular para descubrir afinidades en FIRMA.';
comment on column public.profiles.area_label is
  'Zona aproximada opcional elegida por el titular; nunca coordenadas ni ubicación precisa.';
comment on column public.profiles.connection_intent is
  'Tipo de vínculo que la persona desea encontrar en FIRMA.';

notify pgrst, 'reload schema';
