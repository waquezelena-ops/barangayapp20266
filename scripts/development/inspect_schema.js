const { Client } = require('pg');
const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function inspectSchema() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    const tables = ['benefit_programs', 'health_inventory'];
    for (const table of tables) {
        const res = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = '${table}'
        `);
        console.log(`Schema for ${table}:`, res.rows.map(r => `${r.column_name}: ${r.data_type}`));
    }
  } catch (err) {
    console.error('Inspection failed:', err.message);
  } finally {
    await client.end();
  }
}

inspectSchema();
