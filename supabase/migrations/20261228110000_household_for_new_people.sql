-- Food Log: give each new person their own private, empty household.
-- Without one, they couldn't save a dish.

-- This runs inside the database, so nobody can call it from the web.
create function private.create_household_for_new_person()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_household_id uuid;
begin
  -- Wait until they've confirmed their email, so made-up sign-ups
  -- don't leave empty households behind.
  if new.email_confirmed_at is null then
    return new;
  end if;

  -- Anyone who already has a household stays in it.
  if exists (
    select 1 from public.household_members where user_id = new.id
  ) then
    return new;
  end if;

  insert into public.households (name)
  values ('Our household')
  returning id into new_household_id;

  insert into public.household_members (user_id, household_id)
  values (new.id, new_household_id);

  return new;
end;
$$;

revoke all on function private.create_household_for_new_person() from public;

-- Run it when an account is added or its email is confirmed.
create trigger create_household_for_new_person
  after insert or update of email_confirmed_at on auth.users
  for each row execute function private.create_household_for_new_person();
