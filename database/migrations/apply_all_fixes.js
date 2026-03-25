const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function applyFixes() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to Supabase Database...');
    await client.connect();
    console.log('CONNECTED. Applying Global RLS Relaxation Fix...');

    const sqlPath = path.join(__dirname, '..', 'fixes', 'fix_all_rls.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    await client.query(sql);

    console.log('SUCCESS: All RLS policies and helper functions have been relaxed.');
    console.log('The application should now be unblocked across all modules.');
  } catch (err) {
    console.error('FAILURE: RLS update failed.');
    console.error('Error Details:', err.message);
  } finally {
    await client.end();
  }
}

applyFixes();
