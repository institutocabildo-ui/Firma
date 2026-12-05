-- FIRMA! — habilitar firmas en publicaciones del muro
create table if not exists public.post_signatures (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.post_signatures enable row level security;

drop policy if exists "post signatures readable" on public.post_signatures;
create policy "post signatures readable"
  on public.post_signatures for select to authenticated
  using (true);

drop policy if exists "users leave own post signatures" on public.post_signatures;
create policy "users leave own post signatures"
  on public.post_signatures for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "users remove own post signatures" on public.post_signatures;
create policy "users remove own post signatures"
  on public.post_signatures for delete to authenticated
  using (auth.uid() = user_id);

create index if not exists post_signatures_post_id_idx
  on public.post_signatures (post_id, created_at desc);

notify pgrst, 'reload schema';
