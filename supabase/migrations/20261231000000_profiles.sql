-- Food Log: a name and a picture for each person.

-- 1. Names. Both are optional, so nobody has to add one.
-- photo_path says where the picture is stored, and it must be in your own folder.
create table public.profiles (
  user_id uuid primary key default auth.uid()
    references auth.users (id) on delete cascade,
  name text check (char_length(trim(name)) between 1 and 30),
  photo_path text,
  constraint photo_in_own_folder check (photo_path like user_id::text || '/%')
);

alter table public.profiles enable row level security;

-- You can see your household's names, but only add or change your own.
revoke all on public.profiles from anon, authenticated;
grant select, insert on public.profiles to authenticated;
grant update (name, photo_path) on public.profiles to authenticated;

create policy "Members can see their household's profiles"
  on public.profiles for select to authenticated
  using (
    user_id = (select auth.uid())
    or user_id in (
      select member.user_id from public.household_members as member
      where member.household_id = (select private.my_household_id())
    )
  );

create policy "People can add their own profile"
  on public.profiles for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "People can change their own profile"
  on public.profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- 2. A private bucket for the pictures. Small JPEGs only, up to 1 MB each.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-photos', 'profile-photos', false, 1048576, array['image/jpeg']);

-- 3. Each person has their own folder in the bucket, named with their ID.
-- It belongs to the person, not the household, so it comes along if they leave.
create policy "Members can see their household's profile photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'profile-photos'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or (storage.foldername(name))[1] in (
        select member.user_id::text from public.household_members as member
        where member.household_id = (select private.my_household_id())
      )
    )
  );

create policy "People can add their own profile photo"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- So an old picture is removed when you swap it.
create policy "People can delete their own profile photo"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'profile-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
