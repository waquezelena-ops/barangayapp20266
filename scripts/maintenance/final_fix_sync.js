const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- 1. Drop the legacy restrictive policy that checks literal residentid = auth.uid()
DROP POLICY IF EXISTS "Residents can insert documents" ON public.documents;

-- 2. Link Profile 4 to the first Auth user
DO $do$
DECLARE
  target_user_id UUID;
BEGIN
  SELECT id INTO target_user_id FROM auth.users LIMIT 1;
  IF target_user_id IS NOT NULL THEN
    UPDATE public.profiles SET user_id = target_user_id WHERE id = '4' AND user_id IS NULL;
  END IF;
END
$do$;

-- 3. Ensure the current resident policy is clean
DROP POLICY IF EXISTS "Residents manage own documents" ON public.documents;
CREATE POLICY "Residents manage own documents" ON public.documents 
FOR ALL TO authenticated 
USING (public.is_resident(residentid)) 
WITH CHECK (public.is_resident(residentid));

-- 4. Ensure Staff policy is clean
DROP POLICY IF EXISTS "Staff manage all documents" ON public.documents;
CREATE POLICY "Staff manage all documents" ON public.documents FOR ALL TO authenticated USING (is_staff());
`;

async function run() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Deploying Final Sync Fix...');
    await client.query(sql);
    console.log('SUCCESS: Final RLS Fix and Identity Link complete.');
  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

run();
