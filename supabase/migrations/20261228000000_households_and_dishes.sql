-- Food Log: households, their members, and the dishes they log.
-- Row-level security (RLS) makes sure a household only sees its own data.

-- 1. Tables

create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 100),
  created_at timestamptz not null default now()
);

-- user_id is the primary key, so each person belongs to one household.
create table public.household_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  household_id uuid not null references public.households (id) on delete cascade
);

create index household_members_household_id_idx
  on public.household_members (household_id);

-- 2. A helper that answers "which household is the signed-in person in?"
-- It lives in a private schema, so it can't be called from the web.

create schema private;
grant usage on schema private to authenticated;

create function private.my_household_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select household_id
  from public.household_members
  where user_id = (select auth.uid());
$$;

revoke all on function private.my_household_id() from public;
grant execute on function private.my_household_id() to authenticated;

-- The database fills in household_id and created_by by itself.
-- created_by becomes empty if that person's account is ever deleted.
create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null default private.my_household_id()
    references public.households (id) on delete cascade,
  created_by uuid default auth.uid()
    references auth.users (id) on delete set null,
  restaurant text not null check (char_length(trim(restaurant)) between 1 and 100),
  dish text not null check (char_length(trim(dish)) between 1 and 100),
  price_cad numeric(8, 2) not null check (price_cad >= 0),
  eaten_on date not null,
  created_at timestamptz not null default now()
);

create index dishes_household_id_idx on public.dishes (household_id);
create index dishes_created_by_idx on public.dishes (created_by);

-- 3. Turn on RLS. With no matching policy, the answer is always "no".

alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.dishes enable row level security;

-- 4. Only signed-in people get access, and only to what the app needs today.
-- There is no edit or delete yet, because the app can't do those yet.

revoke all on public.households, public.household_members, public.dishes
  from anon, authenticated;

grant select on public.households, public.household_members to authenticated;
grant select, insert on public.dishes to authenticated;

create policy "Members can see their household"
  on public.households for select to authenticated
  using (id = (select private.my_household_id()));

create policy "Members can see who is in their household"
  on public.household_members for select to authenticated
  using (household_id = (select private.my_household_id()));

create policy "Members can see their household's dishes"
  on public.dishes for select to authenticated
  using (household_id = (select private.my_household_id()));

create policy "Members can add dishes to their household"
  on public.dishes for insert to authenticated
  with check (
    household_id = (select private.my_household_id())
    and created_by = (select auth.uid())
  );
