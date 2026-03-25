const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function applyDeepFix() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to Supabase Database...');
    await client.connect();
    console.log('CONNECTED. Applying Deep Systemic Fixes (ID Defaults)...');

    const sqlPath = path.join(__dirname, '..', 'fixes', 'deep_fix_db.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    await client.query(sql);

    console.log('SUCCESS: All Database ID defaults and metadata consistency fixes applied.');
  } catch (err) {
    console.error('FAILURE: Deep fix failed.');
    console.error('Error Details:', err.message);
  } finally {
    await client.end();
  }
}

applyDeepFix();
