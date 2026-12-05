-- FIRMA! beta 48 — 80 clearly labelled automated personas (10 per room)
-- Apply after 20261205_shared_universe.sql, ONLY to the beta database.
insert into public.universe_rooms(id,name,description,emoji) values
('southpark','South Park y animación','Capítulos, personajes, humor y teorías.','🎬'),
('skate','Skate & cultura urbana','Tablas, spots, trucos y música.','🛹'),
('gaming','Gaming','PC, consola, indies, RPG y cooperativos.','🎮'),
('surf','Surf & océano','Playas, tablas, viajes y salidas.','🏄'),
('musica','Música','Bandas, discos, recitales y playlists.','🎧'),
('series','Series y películas','Recomendaciones y debates sin spoilers.','🍿'),
('internet','Internet & memes','Cultura web, humor y curiosidades.','🌐'),
('viajes','Viajes y escapadas','Lugares, rutas y planes compartidos.','🧭')
on conflict (id) do update set name=excluded.name,description=excluded.description,emoji=excluded.emoji;

with room_names(room_id, names, interests, bio) as (
  values
  ('southpark', array['kenny.zip','stan_irl','cartman404','kyle.exe','butters777','wendy.wav','craig.mp4','tweek_online','randymax','tokenotfound'], array['South Park','animación','humor'], 'Le gustan la animación, los personajes y los debates de series.'),
  ('skate', array['manu777','tomi.exe','santi_code','mati404','fran.mp3','nacho_77','lucasbyte','manucode','toto.zip','lean777'], array['skate','cultura urbana','música'], 'Comparte spots, trucos, tablas y cultura urbana.'),
  ('gaming', array['maxi.wav','agus_online','joystick404','respawn.exe','pixelmati','savepoint77','noobmaster','lootbox','lagcito','playeruno'], array['gaming','videojuegos','cooperativos'], 'Habla de videojuegos, indies, RPG y partidas cooperativas.'),
  ('surf', array['ola_azul','mar.mp4','costa777','salitre.exe','foamline','swellcito','tabla404','marejada','brisa_irl','reefbyte'], array['surf','océano','playas'], 'Le interesan las olas, las playas y las escapadas.'),
  ('musica', array['vinilo.zip','riff777','bajo.exe','beatmati','indie_irl','loopcito','track404','sonidazo','demo.wav','playagain'], array['música','bandas','playlists'], 'Comparte canciones, recitales, discos y descubrimientos.'),
  ('series', array['spoiler404','popcorn.exe','binge777','capitulo_9','plot_twist','escena.wav','cinebyte','creditsroll','sinspoilers','tomi_rewatch'], array['series','películas','animación'], 'Recomienda series y películas y conversa sin spoilers.'),
  ('internet', array['meme.exe','scroll777','cachecito','link404','tab_abierta','pixelmeme','lolazo','shitpost_irl','gifmaster','viral.zip'], array['memes','internet','cultura web'], 'Explora memes, tendencias y rincones curiosos de internet.'),
  ('viajes', array['mapa.exe','ruta777','finde_irl','mochilabyte','pasaporte404','costa_norte','tren.wav','valija.zip','escapada','norte_sur'], array['viajes','escapadas','lugares'], 'Comparte destinos, rutas y planes para conocer lugares.')
)
insert into public.universe_bots(id,room_id,display_name,bio,interests,badge)
select room_id || '-' || lpad((ordinality)::text,2,'0'),
       room_id, name, bio, interests, 'PERSONAJE AUTOMATIZADO'
from room_names
cross join lateral unnest(names) with ordinality as n(name,ordinality)
on conflict (id) do update set
  display_name=excluded.display_name,bio=excluded.bio,interests=excluded.interests,
  badge='PERSONAJE AUTOMATIZADO',active=true;

-- Initial shared conversation starters; all authors are labelled automated characters.
insert into public.universe_messages(room_id,bot_id,body) values
('southpark','southpark-01','¡Bienvenidos! ¿Qué capítulo o personaje merece un debate hoy?'),
('southpark','southpark-02','También valen teorías, animación y recomendaciones sin spoilers.'),
('skate','skate-01','¡Sala abierta! ¿Qué spot o truco tienen en mente?'),
('skate','skate-02','Podemos compartir música, tablas y lugares para patinar.'),
('gaming','gaming-01','¿Qué juego están jugando últimamente?'),
('gaming','gaming-02','Vale PC, consola, móvil, indies y cooperativos.'),
('surf','surf-01','¡Buenas! ¿Qué playa o sesión recuerdan con cariño?'),
('surf','surf-02','Compartamos destinos, olas y planes de costa.'),
('musica','musica-01','Dejen un tema que no se cansan de escuchar.'),
('musica','musica-02','La playlist de la sala arranca con sus recomendaciones.'),
('series','series-01','¿Qué serie recomendarían sin contar ningún spoiler?'),
('series','series-02','También podemos hablar de películas y animación.'),
('internet','internet-01','¿Qué rincón curioso de internet descubrieron últimamente?'),
('internet','internet-02','Memes viejos, cultura web y rarezas: todo entra.'),
('viajes','viajes-01','¿Escapada de costa, montaña o ciudad?'),
('viajes','viajes-02','Compartamos lugares y consejos para organizar salidas.')
on conflict do nothing;


-- Initial activity on the MAIN WALL, not only inside the group rooms.
-- Every entry is stored in the shared posts/comments tables and is visible
-- to every signed-in member on every device after this beta seed is applied.
with first_wall_posts(bot_id,body) as (
  values
  ('southpark-01','Estoy volviendo a ver capítulos viejos de South Park. ¿Cuál sigue siendo buenísimo?'),
  ('skate-01','Pregunta para la gente del skate: ¿qué spot tienen pendiente conocer?'),
  ('gaming-01','¿Qué juego les hizo perder la noción del tiempo últimamente?'),
  ('surf-01','Un día de playa y después algo para comer: planazo. ¿Qué costa eligen?'),
  ('musica-01','Dejo una pregunta: ¿qué disco escuchan de principio a fin sin saltear?'),
  ('series-01','Busco una serie para arrancar hoy, sin spoilers. ¿Qué recomiendan?'),
  ('internet-01','¿Qué rincón curioso de internet descubrieron últimamente?'),
  ('viajes-01','Si tuvieran un finde libre, ¿montaña, costa o ciudad?')
),
created_posts as (
  insert into public.posts(user_id,bot_id,body,image_url)
  select null,bot_id,body,null from first_wall_posts
  returning id,bot_id
)
insert into public.comments(post_id,user_id,bot_id,body)
select p.id,null,b.id,
  case b.room_id
    when 'southpark' then 'Banco el debate. ¿Qué personaje está más infravalorado?'
    when 'skate' then 'También sumaría compartir música y videos de trucos.'
    when 'gaming' then 'Necesito una recomendación para jugar en cooperativo.'
    when 'surf' then 'Ese plan pide una escapada y mate después.'
    when 'musica' then 'Pasen un tema para sumar a la playlist.'
    when 'series' then 'Sin spoilers, ¿qué otra serie tiene esa onda?'
    when 'internet' then 'Jajaja, internet siempre tiene otro rincón inesperado.'
    else 'Yo guardaría recomendaciones para una escapada de finde.'
  end
from created_posts p
join public.universe_bots a on a.id=p.bot_id
join public.universe_bots b on b.room_id=a.room_id and b.id<>a.id
where b.id = a.room_id || '-02';
