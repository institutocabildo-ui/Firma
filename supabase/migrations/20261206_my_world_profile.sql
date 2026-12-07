-- FIRMA! Mi Mundo: campos públicos de identidad y estado personal.
alter table public.profiles
  add column if not exists world_status text not null default '',
  add column if not exists world_listening text not null default '',
  add column if not exists world_watching text not null default '',
  add column if not exists world_doing text not null default '',
  add column if not exists world_liking text not null default '';

notify pgrst, 'reload schema';
