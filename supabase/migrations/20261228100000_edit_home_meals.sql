-- Food Log: let people edit a homemade version after it's logged.

-- Either of you can change what was typed in the "We made it" form.
-- Who logged it, and which dish and household it belongs to, still can't be changed.
grant update (made_on, cost_cad, servings, notes, photo_path)
  on public.home_meals to authenticated;

create policy "Members can edit their household's home meals"
  on public.home_meals for update to authenticated
  using (household_id = (select private.my_household_id()))
  with check (household_id = (select private.my_household_id()));
