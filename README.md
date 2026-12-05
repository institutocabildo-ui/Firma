# FIRMA! — The Social Underground (v44)

Frontend web inicial de FIRMA!, con estética retro-internet y conexión a Supabase.

## Qué incluye esta primera versión
- Registro e inicio de sesión con Supabase Auth.
- Perfil básico.
- Muro compartido con notas, entradas de blog, fotos, videos y enlaces.
- Firmas públicas en publicaciones y comentarios.
- Contactos internos con solicitud, aceptación y eliminación; no usa la agenda del teléfono.
- Comunidades con publicaciones visibles solo para sus integrantes.
- Firmas privadas como correspondencia entre personas.

**Importante:** es una primera versión funcional en construcción, no una red social lista para producción. El chat es básico y se actualiza periódicamente. Búsqueda de contactos por email, subida directa de fotos, moderación, reportes, bloqueo, notificaciones y presencia real todavía no están implementados. Para abrir un chat se necesita el UUID del otro usuario.


## Actualización social/blogger (2026-12-05)

Si ya tenés una base Supabase creada, ejecutá una sola vez el archivo
`supabase/migrations/20261205_blogger_social_core.sql` desde **SQL Editor** en el proyecto correcto.
Esta migración agrega los campos de blog y enlaces, publicaciones de grupo, comentarios encadenables,
contactos internos y notificaciones de solicitudes/aceptaciones. También aplica reglas RLS para que
las publicaciones de un grupo solo sean visibles y editables por sus integrantes.

No ejecutes esta migración en producción sin revisar primero que el proyecto seleccionado sea el correcto
y tener un respaldo reciente. La migración está preparada en el repositorio; no se ejecuta automáticamente
desde el navegador.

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
