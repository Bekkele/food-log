-- Food Log: leave a household you share.
-- The shared log stays with your partner, and you start again with an empty one.

-- 1. Leaving

create function private.leave_household()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_home uuid := private.my_household_id();
  new_home uuid;
begin
  -- If you both tap "Leave" at once, the second person waits here. By then
  -- they're the only one left, so they stay and the log always has an owner.
  perform 1 from public.households where id = old_home for update;

  if (select count(*) from public.household_members where household_id = old_home) < 2 then
    raise exception 'You are the only person in this household' using errcode = '42501';
  end if;

  insert into public.households (name)
  values ('Our household')
  returning id into new_home;

  update public.household_members
  set household_id = new_home
  where user_id = auth.uid();
end;
$$;

-- The app can only call functions in "public", so this passes the call along.
create function public.leave_household()
returns void
language sql
set search_path = ''
as $$ select private.leave_household(); $$;

revoke all on function private.leave_household(), public.leave_household()
  from public, anon;
grant execute on function private.leave_household(), public.leave_household()
  to authenticated;

-- 2. Only show ratings from people who are in the household now.
-- Otherwise, a new partner could be shown an old partner's ratings as theirs.
-- Hidden ratings aren't deleted, so they come back if that person rejoins.

alter policy "Members can see ratings of their household's dishes"
  on public.ratings
  using (
    dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
    and user_id in (
      select member.user_id from public.household_members as member
      where member.household_id = (select private.my_household_id())
    )
  );

alter policy "Members can see ratings of their household's home meals"
  on public.home_ratings
  using (
    home_meal_id in (
      select id from public.home_meals
      where household_id = (select private.my_household_id())
    )
    and user_id in (
      select member.user_id from public.household_members as member
      where member.household_id = (select private.my_household_id())
    )
  );
