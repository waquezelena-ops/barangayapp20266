const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function auditSchema() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected for Audit...');

    const tables = ['profiles', 'documents', 'sos_alerts', 'inventory', 'hearings'];
    
    for (const table of tables) {
      console.log(`\n--- Structure of ${table} ---`);
      const res = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = '${table}'
      `);
      res.rows.forEach(col => {
        console.log(`${col.column_name}: ${col.data_type}`);
      });
    }

  } catch (err) {
    console.error('Audit error:', err.message);
  } finally {
    await client.end();
  }
}

auditSchema();
