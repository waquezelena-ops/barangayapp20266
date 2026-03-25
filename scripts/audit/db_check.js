const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function check() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    const res = await client.query('SELECT residentid, type, status, created_at FROM public.documents ORDER BY created_at DESC LIMIT 10');
    console.log('DOCUMENTS FOUND:', res.rows.length);
    console.log(JSON.stringify(res.rows, null, 2));
    
    const profiles = await client.query('SELECT id, full_name FROM public.profiles LIMIT 5');
    console.log('PROFILES SAMPLE:', JSON.stringify(profiles.rows, null, 2));

  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

check();
