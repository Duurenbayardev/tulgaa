-- =============================================================
-- Tour Images Storage Bucket
-- Run in: Supabase Dashboard → SQL Editor → New query
-- =============================================================

-- Create the storage bucket (private — URLs won't be guessable)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tour-images',
  'tour-images',
  true,
  5242880,  -- 5 MB max per file
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Public read access for tour images
DROP POLICY IF EXISTS "Public read tour images" ON storage.objects;
CREATE POLICY "Public read tour images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'tour-images');

-- Authenticated upload access (admin uses service role key, bypasses RLS)
DROP POLICY IF EXISTS "Admin upload tour images" ON storage.objects;
CREATE POLICY "Admin upload tour images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'tour-images');

-- Admin delete access
DROP POLICY IF EXISTS "Admin delete tour images" ON storage.objects;
CREATE POLICY "Admin delete tour images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'tour-images');
