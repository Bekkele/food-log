-- Food Log: the "Make it at home" list.

-- The dish is the primary key, so a dish can only be on the list once,
-- even if you both save it at the same moment.
create table public.saved_dishes (
  dish_id uuid primary key references public.dishes (id) on delete cascade,
  saved_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index saved_dishes_saved_by_idx on public.saved_dishes (saved_by);

alter table public.saved_dishes enable row level security;

-- It's a shared list: either of you can add a dish or take it off.
revoke all on public.saved_dishes from anon, authenticated;
grant select, insert, delete on public.saved_dishes to authenticated;

create policy "Members can see their household's saved dishes"
  on public.saved_dishes for select to authenticated
  using (
    dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );

create policy "Members can save their household's dishes"
  on public.saved_dishes for insert to authenticated
  with check (
    saved_by = (select auth.uid())
    and dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );

create policy "Members can take their household's dishes off the list"
  on public.saved_dishes for delete to authenticated
  using (
    dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );
