const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- Ensure uuid-ossp extension is enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Add default to id column if it's missing
ALTER TABLE public.documents ALTER COLUMN id SET DEFAULT uuid_generate_v4();

-- Verify
SELECT column_name, column_default 
FROM information_schema.columns 
WHERE table_name = 'documents' AND column_name = 'id';
`;

async function fix() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to Supabase to fix ID constraint...');
    await client.connect();
    console.log('CONNECTED. Setting default for id column...');
    
    const res = await client.query(sql);
    console.log('SUCCESS: Default value set for documents.id.');
    console.log('Column details:', res.rows);

  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

fix();
