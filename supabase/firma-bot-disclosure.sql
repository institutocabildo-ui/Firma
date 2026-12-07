-- FIRMA: marca explícita para cuentas automatizadas.
-- El indicador se muestra únicamente al abrir el perfil; el muro conserva el diseño limpio.
alter table public.profiles
  add column if not exists is_bot boolean not null default false;
comment on column public.profiles.is_bot is
  'True when this profile is operated by automation or AI; disclosed on the public profile.';
