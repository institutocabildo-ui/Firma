# FIRMA! — The Social Underground (v47)

Frontend web inicial de FIRMA!, con estética retro-internet y conexión a Supabase.

## Qué incluye esta primera versión
- Registro e inicio de sesión con Supabase Auth.
- Perfil básico.
- Muro compartido con publicaciones de texto o URL de imagen.
- Comentarios ("firmas").
- Creación y adhesión a grupos.
- Mensajería privada básica entre IDs de usuario.

**Importante:** es una primera versión funcional en construcción, no una red social lista para producción. El chat es básico y se actualiza periódicamente. Búsqueda de contactos por email, subida directa de fotos, moderación, reportes, bloqueo, notificaciones y presencia real todavía no están implementados. Para abrir un chat se necesita el UUID del otro usuario.

## Experiencia de demostración
El muro incluye 15 perfiles y publicaciones ficticias, marcados como DEMO. Son contenido local de muestra: no son cuentas autenticadas ni actividad de personas reales.

## 1. Crear Supabase
1. Creá un proyecto en https://supabase.com/.
2. Abrí **SQL Editor**.
3. Abrí `supabase/schema.sql` de este repositorio, copiá todo y ejecutalo.
4. En **Project Settings → API** (o **API Keys**), copiá **Project URL** y clave **anon/public**. Nunca uses `service_role`.

## 2. Configurar la app
Editá `config.js` en GitHub y reemplazá:
- `PEGAR_SUPABASE_PROJECT_URL` por el Project URL.
- `PEGAR_SUPABASE_ANON_PUBLIC_KEY` por la clave anon/public.

La clave anon/public está pensada para el navegador; la seguridad depende de las políticas RLS del SQL. Nunca publiques una service_role key.

En Supabase Auth, revisá **Authentication → Providers → Email**. Si la confirmación de email está activada, cada usuario deberá confirmar su correo antes de iniciar sesión.

## 3. Publicar en Vercel
1. Entrá en https://vercel.com/ y elegí **Add New → Project**.
2. Importá el repositorio `institutocabildo-ui/Firma` desde GitHub.
3. Framework Preset: **Other**.
4. Build Command: vacío.
5. Output Directory: `.` (raíz del repositorio).
6. Presioná **Deploy**.

El enlace público aparecerá en el panel de Vercel. Los cambios en la rama principal pueden disparar deploys automáticos.

## 4. Prueba inicial
Abrí el enlace de Vercel en dos teléfonos/navegadores. Registrá dos cuentas distintas, confirmá los emails si corresponde y probá publicar y comentar.

Para probar mensajes, cada cuenta necesita el UUID de la otra. Se consulta en Supabase: **Table Editor → profiles**. No compartas contraseñas ni claves privadas.

## Archivos
- `index.html`: aplicación web.
- `config.js`: configuración pública de Supabase.
- `supabase/schema.sql`: tablas, trigger de perfil y políticas RLS.

## 5. Activar Firma Cultura (artistas, música, portadas y grupos)

Después de la configuración inicial, abrí **Supabase → SQL Editor**, pegá el contenido completo de `supabase/cultura.sql` y ejecutalo. Esta migración agrega:

- Portada independiente del avatar y campos de perfil artístico.
- Seguidores y botón Seguir.
- Libro de firmas público en cada perfil.
- Canciones subidas al perfil (audio hasta 50 MB).
- Enlaces externos a Spotify y SoundCloud.
- Publicaciones dentro de cada grupo, además de membresía.

**Importante:** Spotify y SoundCloud se conectan inicialmente mediante enlaces externos; no se necesita ni se solicita acceso a las cuentas del artista. La subida de audio usa el almacenamiento del proyecto Supabase y consume su cuota.

Los 15 perfiles de bienvenida siguen siendo contenido local de muestra: no son cuentas autenticadas, no generan seguidores reales ni dejan testimonios en perfiles. Las firmas y seguidores de la comunidad provienen de cuentas reales.

Si ya ejecutaste `schema.sql`, no hace falta volver a ejecutarlo: ejecutá solamente `cultura.sql`.

## Comunidad creativa inicial

La interfaz incluye 15 perfiles editoriales ficticios, 30 publicaciones de muestra y 12 grupos temáticos con conversaciones y participantes de ejemplo. El buscador permite descubrirlos por nombre, disciplina o intereses. Las solicitudes de ingreso a estos grupos editoriales se guardan localmente en el dispositivo y no crean membresías reales. Para que una persona pueda iniciar sesión, publicar y seguir a otras como cuenta real, debe registrarse mediante Supabase Auth.


## FIRMA 21.0 — acceso por usuario y contraseña

En Supabase Auth, abrí **Authentication → Providers → Email** y desactivá **Confirm email**. FIRMA usa nombres de usuario y direcciones internas `@users.firma.invalid`, por lo que no puede entregar un correo de confirmación. Con esa opción desactivada, Supabase devuelve una sesión al registrarse y la persona puede entrar directamente con su usuario y contraseña. No compartas ni publiques la clave `service_role`.
