-- Bravo Motors: make the first person to sign in the Owner.
-- After that, the owner adds staff from Admin → Settings → Team.
-- Anyone else who requests a magic link gets an account with no staff row,
-- so RLS gives them nothing.

create or replace function public.claim_first_owner() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.staff) then
    insert into public.staff (user_id, email, role) values (new.id, new.email, 'owner');
  elsif exists (select 1 from public.settings where key = 'invites' and value ? lower(new.email)) then
    insert into public.staff (user_id, email, role)
    values (new.id, new.email, coalesce((select value ->> lower(new.email) from public.settings where key = 'invites'), 'staff'));
  end if;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.claim_first_owner();
