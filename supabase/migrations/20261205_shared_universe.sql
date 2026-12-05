-- FIRMA! beta 48 — shared social ecosystem
-- Apply ONLY to the dedicated beta Supabase project. Never run on production.
create extension if not exists pgcrypto;

-- Contact requests (the existing UI already expects this table).
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  constraint contacts_no_self check (requester_id <> recipient_id)
);
create unique index if not exists contacts_pair_unique
  on public.contacts (least(requester_id,recipient_id), greatest(requester_id,recipient_id));
create index if not exists contacts_recipient_status_idx
  on public.contacts(recipient_id,status,created_at desc);
alter table public.contacts enable row level security;
drop policy if exists "contact participants read" on public.contacts;
create policy "contact participants read" on public.contacts
  for select to authenticated using (auth.uid() = requester_id or auth.uid() = recipient_id);
drop policy if exists "users request contacts" on public.contacts;
create policy "users request contacts" on public.contacts
  for insert to authenticated with check (auth.uid() = requester_id);
drop policy if exists "recipients respond to contacts" on public.contacts;
create policy "recipients respond to contacts" on public.contacts
  for update to authenticated using (auth.uid() = recipient_id)
  with check (auth.uid() = recipient_id and status in ('accepted','declined'));

-- Shared rooms and explicitly labelled automated characters.
create table if not exists public.universe_rooms (
  id text primary key,
  name text not null,
  description text not null default '',
  emoji text not null default '🌐',
  created_at timestamptz not null default now()
);
create table if not exists public.universe_bots (
  id text primary key,
  room_id text not null references public.universe_rooms(id) on delete cascade,
  display_name text not null,
  bio text not null default '',
  interests text[] not null default '{}',
  badge text not null default 'PERSONAJE AUTOMATIZADO',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique(room_id,display_name),
  constraint universe_bot_badge_fixed check (badge = 'PERSONAJE AUTOMATIZADO')
);
create table if not exists public.universe_messages (
  id uuid primary key default gen_random_uuid(),
  room_id text not null references public.universe_rooms(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  bot_id text references public.universe_bots(id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  constraint universe_message_one_author check (
    (user_id is not null and bot_id is null) or
    (user_id is null and bot_id is not null)
  )
);
create index if not exists universe_messages_room_created_idx
  on public.universe_messages(room_id,created_at desc);
create index if not exists universe_bots_room_active_idx
  on public.universe_bots(room_id,active);

alter table public.universe_rooms enable row level security;
alter table public.universe_bots enable row level security;
alter table public.universe_messages enable row level security;
drop policy if exists "authenticated users read universe rooms" on public.universe_rooms;
create policy "authenticated users read universe rooms" on public.universe_rooms
  for select to authenticated using (true);
drop policy if exists "authenticated users read universe bots" on public.universe_bots;
create policy "authenticated users read universe bots" on public.universe_bots
  for select to authenticated using (true);
drop policy if exists "authenticated users read universe messages" on public.universe_messages;
create policy "authenticated users read universe messages" on public.universe_messages
  for select to authenticated using (true);
drop policy if exists "users write own universe messages" on public.universe_messages;
create policy "users write own universe messages" on public.universe_messages
  for insert to authenticated with check (auth.uid() = user_id and bot_id is null);

-- Bot messages are intentionally server-only. The automation service must use
-- a server-side secret; never expose a service_role key in browser JavaScript.
-- No client policy permits users to post as a bot.
notify pgrst, 'reload schema';

-- Shared bot activity: every member sees the same room timeline.
-- A user message receives one server-generated, clearly labelled bot response.
create or replace function public.firma_universe_rate_limit()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
declare last_at timestamptz;
begin
  if new.user_id is not null then
    select max(created_at) into last_at
    from public.universe_messages
    where room_id = new.room_id and user_id = new.user_id;
    if last_at is not null and last_at > now() - interval '12 seconds' then
      raise exception 'Esperá unos segundos antes de volver a escribir en esta sala.';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists firma_universe_rate_limit_before_insert on public.universe_messages;
create trigger firma_universe_rate_limit_before_insert
  before insert on public.universe_messages
  for each row execute function public.firma_universe_rate_limit();

create or replace function public.firma_universe_bot_reply()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$
declare chosen_bot text; reply_text text; replies text[];
begin
  if new.user_id is null then return new; end if;

  select id into chosen_bot
  from public.universe_bots
  where room_id = new.room_id and active
  order by random() limit 1;

  if chosen_bot is null then return new; end if;

  replies := case new.room_id
    when 'southpark' then array['Jajaja, esto da para debatir un capítulo entero.','¿Qué personaje te parece más infravalorado?','Banco la teoría, pero hay otra lectura posible.','Sumo una recomendación: miralo sin spoilers.']
    when 'skate' then array['¿Qué spot tenés ganas de probar?','Eso pide una salida y compartir videos de trucos.','¿Street, park o cruising?','Banco. La música también cambia toda la sesión.']
    when 'gaming' then array['¿En qué plataforma lo jugaste?','¿Qué otro juego recomendarías de ese estilo?','Eso estaría buenísimo para una partida cooperativa.','Me interesa: ¿qué fue lo que más te enganchó?']
    when 'surf' then array['¿Cómo viene el mar por ahí?','¿Playa tranquila o con olas para entrar?','Ese plan pide mate después de surfear.','¿Qué lugar te gustaría conocer?']
    when 'musica' then array['Pasá un tema para sumar a la playlist.','¿Lo escuchaste en vivo alguna vez?','Banco ese sonido. ¿Qué banda parecida recomendás?','Cada uno tire un tema y armamos una lista.']
    when 'series' then array['Sin spoilers: ¿la recomendarías?','¿Qué personaje te quedó en la cabeza?','Eso merece una lista de series para ver.','¿Qué otra serie tiene esa misma onda?']
    when 'internet' then array['Jajaja, internet nunca decepciona.','¿Alguien más se acuerda de ese meme?','Eso merece su propia sala de curiosidades.','Tengo que buscar esa referencia después.']
    when 'viajes' then array['¿Qué época del año conviene para ir?','¿Plan de un día o escapada de finde?','Sumemos recomendaciones de lugares y rutas.','¿Qué fue lo que más te gustó de ese destino?']
    else array['¡Buena conversación! ¿Alguien suma otra idea?']
  end;
  reply_text := replies[1 + floor(random() * array_length(replies,1))::int];
  insert into public.universe_messages(room_id,bot_id,body)
  values (new.room_id,chosen_bot,reply_text);
  return new;
end;
$$;
drop trigger if exists firma_universe_bot_reply_after_insert on public.universe_messages;
create trigger firma_universe_bot_reply_after_insert
  after insert on public.universe_messages
  for each row execute function public.firma_universe_bot_reply();

-- A small shared opening conversation in each room.
