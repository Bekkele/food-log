-- Food Log: a recipe link and ingredient list for each dish.
-- They belong to the dish, so taking it off the home list doesn't lose them.

-- Links must start with http:// or https://, so nobody can save a link
-- that runs code when it's tapped.
alter table public.dishes
  add column recipe_url text
    check (recipe_url ~* '^https?://' and char_length(recipe_url) <= 2000),
  add column ingredients text
    check (char_length(trim(ingredients)) between 1 and 5000);

-- People can change only these two columns. The rest of a dish stays as it was logged.
grant update (recipe_url, ingredients) on public.dishes to authenticated;

create policy "Members can change recipes for their household's dishes"
  on public.dishes for update to authenticated
  using (household_id = (select private.my_household_id()))
  with check (household_id = (select private.my_household_id()));
