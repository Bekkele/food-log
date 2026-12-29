-- Food Log: let people edit a dish after it's logged.

-- Either of you can change what was typed in the "Log a dish" form.
-- Who logged it, when, and which household it belongs to still can't be changed.
grant update (
  dish, restaurant, location, eaten_on, price_cad, tip_cad, servings, notes, photo_path
) on public.dishes to authenticated;

-- The rule stays the same (only your household's dishes), but it now covers
-- more than recipes, so its name should say so.
alter policy "Members can change recipes for their household's dishes"
  on public.dishes
  rename to "Members can edit their household's dishes";
