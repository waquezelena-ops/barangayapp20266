const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- 0. Helper Functions
CREATE OR REPLACE FUNCTION public.is_staff() 
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE (user_id = auth.uid() OR id = auth.uid()::text) AND role IN ('staff', 'admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. Create health_records table
CREATE TABLE IF NOT EXISTS public.health_records (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  residentid TEXT NOT NULL,
  document_name TEXT NOT NULL,
  document_type TEXT NOT NULL,
  file_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Update status constraints
ALTER TABLE public.health_appointments DROP CONSTRAINT IF EXISTS health_appointments_status_check;
ALTER TABLE public.health_appointments ADD CONSTRAINT health_appointments_status_check CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled', 'no_show', 'upcoming'));

ALTER TABLE public.health_medicine_requests DROP CONSTRAINT IF EXISTS health_medicine_requests_status_check;
ALTER TABLE public.health_medicine_requests ADD CONSTRAINT health_medicine_requests_status_check CHECK (status IN ('pending', 'approved', 'ready_for_pickup', 'released', 'rejected', 'ready'));

-- 3. Enable and Harden RLS
ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Residents view own health records" ON public.health_records;
CREATE POLICY "Residents view own health records" ON public.health_records
FOR SELECT USING (is_resident(residentid));

DROP POLICY IF EXISTS "Staff manage all health records" ON public.health_records;
CREATE POLICY "Staff manage all health records" ON public.health_records
FOR ALL USING (is_staff());
`;

async function run() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Creating health_records table...');
    await client.query(sql);
    console.log('SUCCESS: Health records expansion complete.');
  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

run();
