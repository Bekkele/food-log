-- Food Log: dishes your household would make again.
-- It works like saved_dishes: one shared mark per dish, on or off.

-- The dish is the primary key, so a dish can only be marked once,
-- even if you both tap the button at the same moment.
create table public.make_again (
  dish_id uuid primary key references public.dishes (id) on delete cascade,
  marked_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index make_again_marked_by_idx on public.make_again (marked_by);

alter table public.make_again enable row level security;

-- It's shared: either of you can turn it on or off.
revoke all on public.make_again from anon, authenticated;
grant select, insert, delete on public.make_again to authenticated;

create policy "Members can see what their household would make again"
  on public.make_again for select to authenticated
  using (
    dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );

create policy "Members can mark their household's dishes to make again"
  on public.make_again for insert to authenticated
  with check (
    marked_by = (select auth.uid())
    and dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );

create policy "Members can unmark their household's dishes"
  on public.make_again for delete to authenticated
  using (
    dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );
