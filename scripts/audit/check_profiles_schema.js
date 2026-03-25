const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function check() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    const res = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'profiles' AND table_schema = 'public'");
    console.log('--- PROFILES COLUMNS ---');
    res.rows.forEach(r => console.log(`${r.column_name} (${r.data_type})`));
  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

check();
