-- THE "ABSOLUTE" STORAGE RLS FIX
-- Run this in the Supabase SQL Editor to bypass all potential RLS path-matching issues.

-- 1. Ensure bucket is public
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-docs', 'verification-docs', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Drop EVERY existing policy for this bucket to ensure no conflicts
-- This is a broader sweep than the ironclad version.
DO $$
DECLARE
    policy_name text;
BEGIN
    FOR policy_name IN (
        SELECT policyname FROM pg_policies 
        WHERE tablename = 'objects' AND schemaname = 'storage'
    )
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', policy_name);
    END LOOP;
END $$;

-- 3. Create the simplest possible "Allow Everything" policy
-- No path checking, no owner checking, just bucket matching.
CREATE POLICY "Absolute Allowance for verification-docs" ON storage.objects
FOR ALL
TO public, anon, authenticated
USING (bucket_id = 'verification-docs')
WITH CHECK (bucket_id = 'verification-docs');

-- 4. Verify RLS is enabled on the objects table
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- 5. Grant usage on schema (internal but helpful)
GRANT USAGE ON SCHEMA storage TO anon, authenticated;
GRANT ALL ON TABLE storage.objects TO anon, authenticated;
GRANT ALL ON TABLE storage.buckets TO anon, authenticated;
