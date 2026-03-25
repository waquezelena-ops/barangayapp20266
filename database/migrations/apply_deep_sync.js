const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function applyDeepSync() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to Supabase Database...');
    await client.connect();
    console.log('CONNECTED. Applying Deep Logic Sync (Profiles, Documents, Standards)...');

    const sqlPath = path.join(__dirname, '..', 'fixes', 'deep_logic_sync.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    await client.query(sql);

    console.log('SUCCESS: All Database Logic Sync fixes applied.');
  } catch (err) {
    console.error('FAILURE: Deep sync failed.');
    console.error('Error Details:', err.message);
  } finally {
    await client.end();
  }
}

applyDeepSync();
