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
  ('southpark', array['Tomi Acosta','Mica Ferreyra','Luca Benítez','Juli Rojas','Cami Suárez','Fede Molina','Noe Vidal','Ivo Castro','Paz Romero','Bruno Sosa'], array['South Park','animación','humor'], 'Le gustan la animación, los personajes y los debates de series.'),
  ('skate', array['Lola Rivas','Fran Méndez','Santi Vera','Mora Gil','Teo Arias','Uma Costa','Nacho Rey','Alma Paz','Rami Díaz','Ciro Luna'], array['skate','cultura urbana','música'], 'Comparte spots, trucos, tablas y cultura urbana.'),
  ('gaming', array['Agus Luna','Niko Paz','Mati Roldán','Dani Cruz','Vicky León','Tadeo Ruiz','Lauti Solís','Rena Funes','Joaco Vidal','Malena Ortiz'], array['gaming','videojuegos','cooperativos'], 'Habla de videojuegos, indies, RPG y partidas cooperativas.'),
  ('surf', array['Vale Costa','Fran Lagos','Mili Torres','Benja Ríos','Cata Méndez','Toto Acuña','Luz Ferrer','Simón Paz','Abril Núñez','Gael Soto'], array['surf','océano','playas'], 'Le interesan las olas, las playas y las escapadas.'),
  ('musica', array['Agus Pereyra','Lola Méndez','Feli Rojas','Ciro Vega','Mora Suárez','Tina Paz','Ramiro Gil','Delfi Sosa','Juan Cruz','Vera León'], array['música','bandas','playlists'], 'Comparte canciones, recitales, discos y descubrimientos.'),
  ('series', array['Mica Roldán','Tomi Vidal','Sofi Acosta','Nico Rey','Lara Benítez','Fede Costa','Emma Ruiz','Bauti Gil','Jazmín Vera','Pedro Luna'], array['series','películas','animación'], 'Recomienda series y películas y conversa sin spoilers.'),
  ('internet', array['Niko Rivas','Paz Méndez','Ivo Suárez','Cami Paz','Tadeo Gil','Mora Acuña','Luca Rey','Vicky Sosa','Dani Vera','Rami Costa'], array['memes','internet','cultura web'], 'Explora memes, tendencias y rincones curiosos de internet.'),
  ('viajes', array['Vale Ríos','Fran Costa','Alma Núñez','Teo Luna','Uma Vera','Benja Paz','Mili Gil','Simón Rojas','Cata Soto','Gael Acuña'], array['viajes','escapadas','lugares'], 'Comparte destinos, rutas y planes para conocer lugares.')
)
insert into public.universe_bots(id,room_id,display_name,bio,interests,badge)
select room_id || '-' || lpad((ordinality)::text,2,'0'),
       room_id, name, bio, interests, 'PERSONAJE AUTOMATIZADO'
from room_names
cross join lateral unnest(names) with ordinality as n(name,ordinality)
on conflict (id) do update set
  display_name=excluded.display_name,bio=excluded.bio,interests=excluded.interests,
  badge='PERSONAJE AUTOMATIZADO',active=true;
