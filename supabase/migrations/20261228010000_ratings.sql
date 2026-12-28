-- Food Log: each person's rating of a dish, from 1 to 5.

-- The primary key is the dish plus the person,
-- so each person has one rating per dish.
create table public.ratings (
  dish_id uuid not null references public.dishes (id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  score smallint not null check (score between 1 and 5),
  primary key (dish_id, user_id)
);

create index ratings_user_id_idx on public.ratings (user_id);

alter table public.ratings enable row level security;

-- Signed-in people can see, add and change ratings. Nobody can delete them yet.
revoke all on public.ratings from anon, authenticated;
grant select, insert, update on public.ratings to authenticated;

create policy "Members can see ratings of their household's dishes"
  on public.ratings for select to authenticated
  using (
    dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );

create policy "Members can rate their household's dishes as themselves"
  on public.ratings for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );

create policy "People can change only their own rating"
  on public.ratings for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and dish_id in (
      select id from public.dishes
      where household_id = (select private.my_household_id())
    )
  );
