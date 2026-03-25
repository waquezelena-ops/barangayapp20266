-- IRONCLAD STORAGE RLS FIX
-- Apply this in the Supabase SQL Editor to resolve "new row violates row-level security policy"

-- 1. Ensure the bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-docs', 'verification-docs', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Drop any conflicting policies to start fresh
DROP POLICY IF EXISTS "Verification Docs Public Select" ON storage.objects;
DROP POLICY IF EXISTS "Verification Docs Public Insert" ON storage.objects;
DROP POLICY IF EXISTS "Verification Docs Public Update" ON storage.objects;
DROP POLICY IF EXISTS "Verification Docs Public Delete" ON storage.objects;
DROP POLICY IF EXISTS "Allow All for Verification Docs" ON storage.objects;

-- 3. Create the "Allow All" Ironclad Policy for this bucket
-- We use a single policy that covers ALL operations for ALL roles (anon, authenticated)
-- to ensure no user is ever blocked from uploading their verification documents.

CREATE POLICY "Allow All for Verification Docs" ON storage.objects
FOR ALL -- Covers SELECT, INSERT, UPDATE, DELETE
TO public, anon, authenticated
USING (bucket_id = 'verification-docs')
WITH CHECK (bucket_id = 'verification-docs');

-- 4. Enable RLS on storage.objects (it should be on, but let's be sure)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;
