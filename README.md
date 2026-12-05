# FIRMA! — documentación del proyecto

FIRMA! es una aplicación social web conectada a Supabase. Esta documentación describe el estado del código; no implica que las migraciones de esta rama estén aplicadas en producción.

## Funciones presentes en el frontend
- Registro e inicio de sesión con Supabase Auth.
- Perfiles con nombre visible, biografía, avatar, intereses elegidos, zona aproximada opcional y objetivo de conexión.
- Descubrimiento de personas por rubros e intereses compartidos, con afinidades visibles y accesos a perfil, solicitud de contacto o firma privada.
- Muro compartido con publicaciones de texto, fotos y videos.
- Firmas públicas en publicaciones y correspondencia privada entre dos personas.
- Grupos y membresías.
- Notificaciones para firmas privadas, comentarios y firmas del muro.
- Contactos y solicitudes de amistad mediante `supabase/contacts.sql`.

**Importante:** las firmas privadas son correspondencia, no un chat en tiempo real. La pantalla de grupos no incluye todavía conversación grupal. Los personajes automatizados que aparecen en un piloto visual no equivalen a bots conectados al muro compartido. FIRMA todavía no tiene integración directa con la API de SoundCloud.

## Configuración inicial de Supabase
1. Crear un proyecto de Supabase.
2. Ejecutar `supabase/schema.sql` en SQL Editor.
3. Ejecutar `supabase/contacts.sql` para habilitar solicitudes y aceptación de contactos.
4. Ejecutar las migraciones incrementales en orden: primero `supabase/migrations/20261205_profile_contact_privacy.sql` y después `supabase/migrations/20261205_interest_discovery.sql` para habilitar los campos de afinidad. La segunda migración agrega columnas y permisos de lectura; no borra datos.
5. Configurar `config.js` con el Project URL y la clave pública/anon. Nunca colocar una `service_role` o secret key en el frontend.
6. Revisar Authentication → Providers → Email y las políticas RLS antes de habilitar usuarios reales.

Las migraciones dentro de `supabase/migrations/` son cambios incrementales. Deben revisarse y aplicarse en el proyecto de destino en el orden indicado. No ejecutar una migración de esta rama sobre producción sin una copia de seguridad y una verificación previa.

## Archivos principales
- `index.html`: aplicación web y lógica principal.
- `enhancements.js`: mejoras progresivas de formularios y multimedia.
- `config.js`: configuración pública del cliente Supabase.
- `sw.js`: service worker y versión de caché.
- `supabase/schema.sql`: tablas, funciones, políticas RLS y almacenamiento inicial.
- `supabase/contacts.sql`: solicitudes de contacto y permisos asociados.
- `supabase/migrations/`: cambios incrementales de base de datos.

## Pruebas antes de publicar
- Probar registro, inicio y cierre de sesión.
- Probar lectura y edición de perfil con dos cuentas distintas.
- Aplicar y verificar la migración de intereses; probar filtros por rubro, intereses en común, zona aproximada y objetivos de conexión con varias cuentas.
- Verificar que WhatsApp/Instagram no se puedan leer con una consulta directa a `profiles`.
- Probar que el enlace de contacto solo se entregue después de firmas privadas en ambas direcciones.
- Probar subida de JPG, PNG, WEBP, GIF, MP4, WEBM y MOV; confirmar mensajes claros para formatos no admitidos.
- Probar muro, comentarios, grupos, contactos y notificaciones desde dos dispositivos.
- Confirmar que el service worker entrega la versión nueva y no conserva scripts antiguos.

## SoundCloud
El primer alcance recomendado es permitir que artistas agreguen su perfil y compartan enlaces de SoundCloud como publicaciones. Los reproductores embebidos y la API OAuth requieren una revisión separada de permisos, términos y credenciales; no descargar ni volver a alojar audio de SoundCloud.