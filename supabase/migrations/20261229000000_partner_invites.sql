-- Food Log: invite a partner to your household with a code.

-- 1. Each household has one code at most. A new code replaces the old one.

create table public.household_invites (
  household_id uuid primary key references public.households (id) on delete cascade,
  code text not null unique,
  created_by uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '7 days'
);

create index household_invites_created_by_idx
  on public.household_invites (created_by);

-- You can see your own household's code. Nobody can add, change or delete
-- codes directly: that only happens through the two functions below.

alter table public.household_invites enable row level security;
revoke all on public.household_invites from anon, authenticated;
grant select on public.household_invites to authenticated;

create policy "Members can see their household's invite"
  on public.household_invites for select to authenticated
  using (household_id = (select private.my_household_id()));

-- 2. Make a code. It has 8 characters, without look-alikes such as 0 and O.

create function private.create_invite()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  letters constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  random_bytes bytea := extensions.gen_random_bytes(8);
  my_home uuid := private.my_household_id();
  new_code text := '';
begin
  if my_home is null
    or (select count(*) from public.household_members where household_id = my_home) > 1
  then
    raise exception 'This household cannot invite anyone' using errcode = '42501';
  end if;

  for position in 0..7 loop
    new_code := new_code
      || substr(letters, get_byte(random_bytes, position) % length(letters) + 1, 1);
  end loop;

  insert into public.household_invites (household_id, code, created_by)
  values (my_home, new_code, auth.uid())
  on conflict (household_id) do update
    set code = excluded.code,
        created_by = excluded.created_by,
        expires_at = excluded.expires_at;
end;
$$;

-- 3. Join with a code. The answer is one of:
--    joined, invalid, own_code, already_shared, has_dishes

create function private.join_household(invite_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  my_home uuid := private.my_household_id();
  new_home uuid;
begin
  if me is null then
    return 'invalid';
  end if;

  -- "for update" makes a second person using the same code wait their turn.
  select household_id into new_home
  from public.household_invites
  where code = upper(regexp_replace(invite_code, '[^a-zA-Z0-9]', '', 'g'))
    and expires_at > now()
  for update;

  if new_home is null then
    return 'invalid';
  end if;

  if new_home = my_home then
    return 'own_code';
  end if;

  -- Two people at most.
  if (select count(*) from public.household_members where household_id = new_home) > 1 then
    return 'invalid';
  end if;

  if my_home is not null then
    -- Nobody can add a dish to the old household while we check that it's empty.
    perform 1 from public.households where id = my_home for update;

    if (select count(*) from public.household_members where household_id = my_home) > 1 then
      return 'already_shared';
    end if;

    if exists (select 1 from public.dishes where household_id = my_home) then
      return 'has_dishes';
    end if;
  end if;

  insert into public.household_members (user_id, household_id)
  values (me, new_home)
  on conflict (user_id) do update set household_id = excluded.household_id;

  -- The code has done its job, and the old household is empty.
  delete from public.household_invites where household_id = new_home;
  delete from public.households where id = my_home;

  return 'joined';
end;
$$;

-- 4. The app can only call functions in "public", so these two pass the call along.

create function public.create_invite()
returns void
language sql
set search_path = ''
as $$ select private.create_invite(); $$;

create function public.join_household(invite_code text)
returns text
language sql
set search_path = ''
as $$ select private.join_household(invite_code); $$;

-- Only signed-in people can use them.
revoke all on function private.create_invite(), private.join_household(text),
  public.create_invite(), public.join_household(text)
  from public, anon;
grant execute on function private.create_invite(), private.join_household(text),
  public.create_invite(), public.join_household(text)
  to authenticated;
