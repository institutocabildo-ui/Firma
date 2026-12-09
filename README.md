# FIRMA!

FIRMA es una red social mobile-first para creadores: viajes, videos, fotos, ideas, blogs y comunidades. Su identidad visual combina azul tinta, papel cálido y naranja quemado. El muro, los perfiles y las publicaciones son el centro de la experiencia.

## Funciones actuales del frontend

- Registro e inicio de sesión con Supabase Auth.
- Perfiles públicos con foto, biografía y estado personal.
- Editor de perfil con vista previa en vivo.
- Muro con publicaciones de texto, fotos, videos, blogs y enlaces.
- Círculo de amigos destacado al entrar al muro.
- Búsqueda de personas por nombre visible o nombre de usuario.
- Solicitudes y aceptación de contactos.
- Comunidades y publicaciones asociadas a grupos.
- Comentarios, firmas públicas y correspondencia privada.

## Estado del proyecto

El código de frontend está en evolución y **todavía no debe considerarse listo para producción**. La integración visual no demuestra por sí sola que los flujos funcionen contra una base real. Antes de abrirlo al público hay que aplicar y verificar las migraciones necesarias en Supabase, probar dos o más cuentas reales, validar las políticas RLS y comprobar cargas de imágenes y videos.

No se deben presentar personajes automatizados ni interacciones de demostración como actividad de personas reales. Los módulos experimentales 3D y FIRMA LAB no se cargan en la experiencia principal.

La carga de videos actual publica el archivo en FIRMA mediante Supabase Storage. **Todavía no existe publicación automática en YouTube**: para eso hace falta integrar OAuth/API de YouTube y que el creador autorice su canal. Hasta entonces, el video se publica por separado en YouTube y se puede compartir su enlace en FIRMA.

El bucket `post-media` está configurado como público para permitir la reproducción directa de fotos y videos. Por eso, los archivos multimedia deben tratarse como contenido público: no subir material que deba permanecer privado.

## Supabase: instalación y migraciones

1. Creá o seleccioná el proyecto Supabase correcto.
2. En **SQL Editor**, ejecutá primero `supabase/schema.sql`.
3. Aplicá, en orden, las migraciones requeridas por las funciones que vayas a habilitar:

   - `20261205_blogger_social_core.sql` — publicaciones enriquecidas, grupos, contactos y notificaciones.
   - `20261205_performance_indexes.sql` — índices para muro y consultas de interacción.
   - `20261206_direct_messages.sql` — mensajes directos.
   - `20261206_group_friend_invites.sql` — invitaciones de contactos aceptados a grupos.
   - `20261206_my_world_profile.sql` — campos de estado e identidad del perfil.
   - `20261207_friend_wall_privacy.sql` — política inicial del muro limitado a publicaciones propias, contactos aceptados y grupos donde participa la persona.
   - `20261208_public_discovery_wall.sql` — política aprobada para FIRMA: todas las publicaciones personales son visibles para cualquier usuario autenticado; las publicaciones de grupos siguen limitadas a sus miembros.

4. En proyectos existentes donde falte el bucket o sus políticas, revisá y ejecutá `supabase/media-upload-upgrade.sql`; crea el bucket `post-media` y sus permisos de carga/lectura/borrado.
5. Ejecutá `20261208_public_discovery_wall.sql` después de las migraciones anteriores para activar el muro de descubrimiento. Los comentarios y firmas públicas siguen sujetos a que la publicación padre sea visible. Los mensajes privados no se vuelven públicos.
6. Revisá cada SQL y ejecutalo primero en un proyecto de prueba. Tomá un respaldo antes de modificar una base con usuarios.

Las migraciones no se ejecutan automáticamente desde el navegador. El código de la app ya está preparado para mostrar el muro público, pero la visibilidad entre cuentas depende de que esta migración quede aplicada en el proyecto Supabase conectado.

## Configuración

El archivo `config.js` ya apunta al proyecto Supabase configurado para esta app y usa una clave pública `publishable`. Si cambiás de proyecto, reemplazá esos dos valores por el Project URL y la clave pública del nuevo proyecto.

La clave pública puede estar en el frontend; la protección de datos depende de políticas RLS correctas. **Nunca** publiques una clave `service_role`.

En Supabase Auth, revisá la configuración de confirmación de correo según el flujo de registro que quieras ofrecer.

## Publicación en Vercel

El repositorio está preparado como sitio estático:

- Framework preset: **Other**.
- Build command: vacío.
- Output directory: `.`.

Conectá el repositorio `institutocabildo-ui/Firma` en Vercel y elegí la rama que quieras publicar. Verificá el estado del deployment antes de compartir el enlace.

## Pruebas mínimas antes de producción

- Crear dos cuentas independientes e iniciar sesión en dos dispositivos.
- Completar y guardar perfiles; verificar que la vista pública coincide con lo guardado.
- Buscar por nombre y por username; abrir perfiles y enviar/aceptar solicitudes.
- Confirmar qué publicaciones puede ver cada cuenta según la política RLS elegida.
- Publicar texto, foto y video; verificar almacenamiento, vista previa y reproducción.
- Crear un grupo, unirse con otra cuenta y comprobar los permisos de lectura y publicación.
- Comentar, dejar firmas y probar correspondencia privada.
- Revisar el comportamiento en iPhone y Android, incluidos teclado, navegación y conexión lenta.

## Archivos principales

- `index.html`: interfaz principal y flujos sociales.
- `firma-tech.css`: tema visual y ajustes responsive.
- `config.js`: configuración pública de Supabase.
- `supabase/schema.sql` y `supabase/migrations/`: esquema, políticas y migraciones.
- `sw.js`: caché de la aplicación instalable.
