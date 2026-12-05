-- FIRMA! — proteger datos de contacto del perfil.
-- Ejecutar después de supabase/schema.sql. No modifica ni elimina datos existentes.

-- La comunidad puede seguir leyendo los campos públicos del perfil,
-- pero WhatsApp e Instagram dejan de estar disponibles en consultas directas.
revoke select on table public.profiles from public, anon, authenticated;
grant select (id, display_name, bio, created_at, avatar_url, username)
  on table public.profiles to authenticated;

-- Devuelve los datos de contacto únicamente al titular o cuando ambas
-- personas ya se enviaron al menos una firma privada mutuamente.
create or replace function public.firma_profile_contact(target_profile_id uuid)
returns table (whatsapp_url text, instagram_url text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.whatsapp_url, p.instagram_url
  from public.profiles as p
  where p.id = target_profile_id
    and auth.uid() is not null
    and (
      auth.uid() = target_profile_id
      or (
        exists (
          select 1 from public.private_signatures as sent
          where sent.sender_id = auth.uid()
            and sent.recipient_id = target_profile_id
        )
        and exists (
          select 1 from public.private_signatures as received
          where received.sender_id = target_profile_id
            and received.recipient_id = auth.uid()
        )
      )
    );
$$;

revoke all on function public.firma_profile_contact(uuid) from public, anon;
grant execute on function public.firma_profile_contact(uuid) to authenticated;

comment on function public.firma_profile_contact(uuid) is
  'Returns profile contact links only to the profile owner or after reciprocal private signatures.';
notify pgrst, 'reload schema';
