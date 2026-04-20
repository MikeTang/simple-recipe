-- =============================================================
-- Storage bucket for recipe photos
-- Run once against your Supabase project via the SQL editor
-- (the Supabase CLI does not yet manage Storage in migrations).
-- =============================================================

-- Create the bucket (no-op if it already exists)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'recipe-photos',
  'recipe-photos',
  true,                                  -- publicly readable (for thumbnail display)
  5242880,                               -- 5 MB per file
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------
-- RLS policies on storage.objects
-- Because this is a single-user app (no auth), we allow all
-- operations from the service-role / anon key.  Tighten if you
-- later add auth.
-- ---------------------------------------------------------------

-- Public read (so img src URLs work without a signed URL)
create policy "recipe-photos: public read"
  on storage.objects for select
  using ( bucket_id = 'recipe-photos' );

-- Allow inserts (upload)
create policy "recipe-photos: allow upload"
  on storage.objects for insert
  with check ( bucket_id = 'recipe-photos' );

-- Allow updates (overwrite / metadata)
create policy "recipe-photos: allow update"
  on storage.objects for update
  using ( bucket_id = 'recipe-photos' );

-- Allow deletes
create policy "recipe-photos: allow delete"
  on storage.objects for delete
  using ( bucket_id = 'recipe-photos' );
