-- Food Log: each person's rating of a homemade version, from 1 to 5.
-- These are separate from the restaurant ratings, so the two can be compared.

-- The primary key is the meal plus the person,
-- so each person has one rating for each time you cooked.
create table public.home_ratings (
  home_meal_id uuid not null references public.home_meals (id) on delete cascade,
  user_id uuid not null default auth.uid()
    references auth.users (id) on delete cascade,
  score smallint not null check (score between 1 and 5),
  comment text check (char_length(trim(comment)) between 1 and 200),
  primary key (home_meal_id, user_id)
);

create index home_ratings_user_id_idx on public.home_ratings (user_id);

alter table public.home_ratings enable row level security;

-- Signed-in people can see, add and change ratings. Nobody can delete them yet.
revoke all on public.home_ratings from anon, authenticated;
grant select, insert, update on public.home_ratings to authenticated;

create policy "Members can see ratings of their household's home meals"
  on public.home_ratings for select to authenticated
  using (
    home_meal_id in (
      select id from public.home_meals
      where household_id = (select private.my_household_id())
    )
  );

create policy "Members can rate their household's home meals as themselves"
  on public.home_ratings for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and home_meal_id in (
      select id from public.home_meals
      where household_id = (select private.my_household_id())
    )
  );

create policy "People can change only their own home rating"
  on public.home_ratings for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and home_meal_id in (
      select id from public.home_meals
      where household_id = (select private.my_household_id())
    )
  );
