const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- 1. Enable RLS on profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Clean existing policies
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Staff manage all profiles" ON public.profiles;

-- 3. Standard Secure Policies
CREATE POLICY "Users can insert own profile" ON public.profiles 
FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view own profile" ON public.profiles 
FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON public.profiles 
FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Staff manage all profiles" ON public.profiles 
FOR ALL TO authenticated USING (is_staff());

-- 4. Allow Anonymous Select for the Public view of profiles (if needed)
-- DROP POLICY IF EXISTS "Public view profiles" ON public.profiles;
-- CREATE POLICY "Public view profiles" ON public.profiles FOR SELECT USING (true);
`;

async function fixRLS() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Deploying Profiles RLS Fix...');
    await client.query(sql);
    console.log('SUCCESS: Profiles RLS unblocked.');
  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

fixRLS();
