-- Fix storage policies for verification-docs
-- Apply these in the Supabase SQL Editor

-- 1. Ensure bucket exists and is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-docs', 'verification-docs', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Drop old policies for bucket identification
DROP POLICY IF EXISTS "Public Access for Verification Docs" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated Uploads for Verification Docs" ON storage.objects;
DROP POLICY IF EXISTS "Anon Uploads for Verification Docs" ON storage.objects;
DROP POLICY IF EXISTS "Verification Docs Public Select" ON storage.objects;
DROP POLICY IF EXISTS "Verification Docs Public Insert" ON storage.objects;
DROP POLICY IF EXISTS "Verification Docs Public Update" ON storage.objects;
DROP POLICY IF EXISTS "Verification Docs Public Delete" ON storage.objects;

-- 3. Create comprehensive policies for 'verification-docs'
-- Allows users to upload and manage their verification documents

CREATE POLICY "Verification Docs Public Select" ON storage.objects
FOR SELECT TO public USING (bucket_id = 'verification-docs');

CREATE POLICY "Verification Docs Public Insert" ON storage.objects
FOR INSERT TO public WITH CHECK (bucket_id = 'verification-docs');

CREATE POLICY "Verification Docs Public Update" ON storage.objects
FOR UPDATE TO public USING (bucket_id = 'verification-docs');

CREATE POLICY "Verification Docs Public Delete" ON storage.objects
FOR DELETE TO public USING (bucket_id = 'verification-docs');
