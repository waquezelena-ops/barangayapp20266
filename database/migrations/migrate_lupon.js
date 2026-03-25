const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
CREATE TABLE IF NOT EXISTS public.lupon_complaints (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  complainant_id TEXT REFERENCES public.profiles(id),
  respondent_name TEXT,
  respondent_id TEXT REFERENCES public.profiles(id),
  nature_of_complaint TEXT,
  statement TEXT,
  status TEXT DEFAULT 'filed',
  hearing_date DATE,
  hearing_time TIME,
  hearing_location TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
`;

async function run() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Creating lupon_complaints table...');
    await client.query(sql);
    console.log('SUCCESS: lupon_complaints table ready.');
  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

run();
