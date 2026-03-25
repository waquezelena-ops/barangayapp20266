const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- 1. HARDENED is_resident function
-- Allows a text input (like '4') or a UUID input (as text) 
-- AND ensures it maps to the current auth.uid() or is the uid itself.
CREATE OR REPLACE FUNCTION public.is_resident(req_id TEXT) 
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE (id = req_id OR user_id::text = req_id)
      AND (user_id = auth.uid() OR id = auth.uid()::text)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Grant explicit STAFF access to core tables
-- If the user is staff, they can manage everything.
DROP POLICY IF EXISTS "Staff manage all documents" ON public.documents;
CREATE POLICY "Staff manage all documents" ON public.documents FOR ALL TO authenticated USING (is_staff());

DROP POLICY IF EXISTS "Staff manage all alerts" ON public.sos_alerts;
CREATE POLICY "Staff manage all alerts" ON public.sos_alerts FOR ALL TO authenticated USING (is_staff());

-- 3. LINK RESIDENT '4' to the first auth user if found (convenience for the developer)
DO $do$
DECLARE
  first_user_id UUID;
BEGIN
  SELECT id INTO first_user_id FROM auth.users LIMIT 1;
  IF first_user_id IS NOT NULL THEN
    UPDATE public.profiles SET user_id = first_user_id WHERE id = '4' AND user_id IS NULL;
  END IF;
END
$do$;
`;

async function run() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Deploying Sync & Identity Fix...');
    await client.query(sql);
    console.log('SUCCESS: RLS Hardening and Identity Linking complete.');
  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

run();
