-- FIRMA! allow group creators to add their accepted contacts
-- Additive policy: existing self-join and member policies remain unchanged.
begin;

drop policy if exists "group creators invite accepted contacts" on public.group_members;
create policy "group creators invite accepted contacts"
on public.group_members
for insert
to authenticated
with check (
  exists (
    select 1
    from public.groups g
    where g.id = group_members.group_id
      and g.created_by = auth.uid()
  )
  and exists (
    select 1
    from public.contacts c
    where c.status = 'accepted'
      and (
        (c.requester_id = auth.uid() and c.recipient_id = group_members.user_id)
        or
        (c.recipient_id = auth.uid() and c.requester_id = group_members.user_id)
      )
  )
);

notify pgrst, 'reload schema';
commit;
