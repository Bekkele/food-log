-- Food Log: more details for each dish, plus private photos.

-- 1. Only the dish name is required now.
alter table public.dishes
  alter column restaurant drop not null,
  alter column price_cad drop not null,
  alter column eaten_on drop not null;

-- 2. New optional details. photo_path says where the photo is stored,
-- and it must be inside the household's own folder.
alter table public.dishes
  add column location text check (char_length(trim(location)) between 1 and 100),
  add column tip_cad numeric(8, 2) check (tip_cad >= 0),
  add column notes text check (char_length(trim(notes)) between 1 and 1000),
  add column photo_path text,
  add constraint photo_in_household_folder
    check (photo_path like household_id::text || '/%');

-- 3. A private bucket (a folder for files). JPEG photos only, up to 5 MB each.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dish-photos', 'dish-photos', false, 5242880, array['image/jpeg']);

-- 4. Each household has its own folder in the bucket, named with its ID.
-- Members can only see and add photos in that folder.
create policy "Members can see their household's photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'dish-photos'
    and (storage.foldername(name))[1] = (select private.my_household_id())::text
  );

create policy "Members can add photos to their household's folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'dish-photos'
    and (storage.foldername(name))[1] = (select private.my_household_id())::text
  );
