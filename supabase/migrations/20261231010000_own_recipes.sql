-- Food Log: recipes you create yourselves, and cooking steps for any dish.

-- Your own recipes live with the dishes, so they get the same privacy rules,
-- photos and "We made it" log. is_own_recipe tells the two apart.
alter table public.dishes
  add column steps text
    check (char_length(trim(steps)) between 1 and 10000),
  add column is_own_recipe boolean not null default false;

-- Either of you can change the steps. Nobody can change is_own_recipe after saving,
-- so a restaurant dish can't turn into a recipe by accident.
grant update (steps) on public.dishes to authenticated;
