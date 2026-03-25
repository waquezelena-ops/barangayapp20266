-- Restore missing storage buckets
INSERT INTO storage.buckets (id, name, public) 
VALUES ('verification-docs', 'verification-docs', true)
ON CONFLICT (id) DO UPDATE SET public = true;

INSERT INTO storage.buckets (id, name, public) 
VALUES ('documents', 'documents', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Ensure public access policies exist
-- Allow public read access to 'verification-docs'
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Access for Verification Docs'
    ) THEN
        CREATE POLICY "Public Access for Verification Docs" ON storage.objects
        FOR SELECT TO anon USING (bucket_id = 'verification-docs');
    END IF;
END $$;

-- Allow public read access to 'documents'
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Public Access for Documents'
    ) THEN
        CREATE POLICY "Public Access for Documents" ON storage.objects
        FOR SELECT TO anon USING (bucket_id = 'documents');
    END IF;
END $$;

-- Allow authenticated uploads to 'verification-docs'
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Authenticated Uploads for Verification Docs'
    ) THEN
        CREATE POLICY "Authenticated Uploads for Verification Docs" ON storage.objects
        FOR INSERT TO authenticated WITH CHECK (bucket_id = 'verification-docs');
    END IF;
END $$;

-- Allow authenticated uploads to 'documents'
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Authenticated Uploads for Documents'
    ) THEN
        CREATE POLICY "Authenticated Uploads for Documents" ON storage.objects
        FOR INSERT TO authenticated WITH CHECK (bucket_id = 'documents');
    END IF;
END $$;

-- NEW: Allow anonymous uploads for Manual Auth Flow
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Anon Uploads for Verification Docs'
    ) THEN
        CREATE POLICY "Anon Uploads for Verification Docs" ON storage.objects
        FOR INSERT TO anon WITH CHECK (bucket_id = 'verification-docs');
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'objects' 
        AND schemaname = 'storage' 
        AND policyname = 'Anon Uploads for Documents'
    ) THEN
        CREATE POLICY "Anon Uploads for Documents" ON storage.objects
        FOR INSERT TO anon WITH CHECK (bucket_id = 'documents');
    END IF;
END $$;
