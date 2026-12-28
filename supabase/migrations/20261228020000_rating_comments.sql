-- Food Log: an optional short comment to go with each rating.
-- The privacy rules on the ratings table already cover this new column.

alter table public.ratings
  add column comment text
  check (char_length(trim(comment)) between 1 and 200);
