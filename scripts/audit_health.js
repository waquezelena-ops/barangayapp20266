const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function auditHealthSchema() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected for Health Audit...');

    const healthTables = ['health_appointments', 'medical_records', 'inventory'];
    
    for (const table of healthTables) {
      console.log(`\n--- Structure of ${table} ---`);
      const res = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = '${table}'
      `);
      if (res.rows.length === 0) {
        console.log(`Table ${table} DOES NOT EXIST.`);
      } else {
        res.rows.forEach(col => {
          console.log(`${col.column_name}: ${col.data_type}`);
        });
      }
    }

  } catch (err) {
    console.error('Audit error:', err.message);
  } finally {
    await client.end();
  }
}

auditHealthSchema();
