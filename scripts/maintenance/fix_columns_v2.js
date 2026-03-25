const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function run() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Adding columns...');
    
    await client.query('ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone(\'utc\'::text, now()) NOT NULL');
    await client.query('ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone(\'utc\'::text, now()) NOT NULL');
    
    console.log('SUCCESS: Columns added.');
    
    const res = await client.query('SELECT residentid, type, status, created_at FROM public.documents ORDER BY created_at DESC LIMIT 5');
    console.log('VERIFICATION SELECT:', JSON.stringify(res.rows, null, 2));

  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

run();
