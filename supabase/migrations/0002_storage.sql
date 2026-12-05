-- =====================================================================
-- File storage (run after 0001_schema.sql)
--   avatars : student headshots. Each student can only write inside a folder
--             named after their own user id. 2 MB max, images only.
--   media   : images uploaded by admins (event photos, news covers, course
--             images). Only admins can write. 5 MB max, images only.
-- Both buckets are "public" so images load without a login. File names are
-- random, so a URL can't be guessed, but anyone who has a URL can open it.
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp']),
  ('media',   'media',   true, 5242880, array['image/png', 'image/jpeg', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

create policy "avatars: students write own folder"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars: students update own folder"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "avatars: students delete own folder"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "media: admins insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());

create policy "media: admins update"
  on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());

create policy "media: admins delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
