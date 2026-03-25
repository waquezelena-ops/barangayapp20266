const { Client } = require('pg');
const fs = require('fs');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';
const sqlFilePath = 'c:/Users/emers/.gemini/antigravity/brain/e029ab96-4be6-476b-81fe-cb96ca194254/setup_health_v2.sql';

const sql = fs.readFileSync(sqlFilePath, 'utf8');

async function migrate() {
  const client = new Client({
    connectionString: connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    console.log('Connecting to Supabase Database...');
    await client.connect();
    console.log('CONNECTED. Running Health & Lupon Expansion Migration...');
    
    await client.query(sql);
    
    console.log('SUCCESS: Health and Lupon tables updated successfully.');
  } catch (err) {
    console.error('FAILURE: Migration failed.');
    console.error('Error Details:', err.message);
  } finally {
    await client.end();
  }
}

migrate();
