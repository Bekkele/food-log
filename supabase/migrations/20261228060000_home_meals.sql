-- Food Log: each time you cook a dish at home.

-- How many servings the restaurant price covered, so costs can be compared fairly.
alter table public.dishes
  add column servings smallint check (servings between 1 and 99);

-- Cooking a dish again adds a new row, so a second try never replaces the first.
create table public.home_meals (
  id uuid primary key default gen_random_uuid(),
  dish_id uuid not null references public.dishes (id) on delete cascade,
  household_id uuid not null default private.my_household_id()
    references public.households (id) on delete cascade,
  created_by uuid default auth.uid()
    references auth.users (id) on delete set null,
  made_on date,
  cost_cad numeric(8, 2) check (cost_cad >= 0),
  servings smallint check (servings between 1 and 99),
  notes text check (char_length(trim(notes)) between 1 and 1000),
  photo_path text,
  created_at timestamptz not null default now(),
  constraint photo_in_household_folder
    check (photo_path like household_id::text || '/%')
);

create index home_meals_dish_id_idx on public.home_meals (dish_id);
create index home_meals_household_id_idx on public.home_meals (household_id);
create index home_meals_created_by_idx on public.home_meals (created_by);

alter table public.home_meals enable row level security;

-- There is no edit or delete yet, because the app can't do those yet.
revoke all on public.home_meals from anon, authenticated;
grant select, insert on public.home_meals to authenticated;

create policy "Members can see their household's home meals"
  on public.home_meals for select to authenticated
  using (household_id = (select private.my_household_id()));

-- The meal and the dish it copies must both belong to your household.
create policy "Members can add home meals for their household's dishes"
  on public.home_meals for insert to authenticated
  with check (
    household_id = (select private.my_household_id())
    and created_by = (select auth.uid())
    and dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );
