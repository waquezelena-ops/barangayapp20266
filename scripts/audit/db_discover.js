const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function discover() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('--- COLUMNS IN inventory ---');
    const resInv = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'inventory'
    `);
    console.table(resInv.rows);

    console.log('--- COLUMNS IN health_inventory (if exists) ---');
    const resHInv = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'health_inventory'
    `);
    console.table(resHInv.rows);

    console.log('--- COLUMNS IN health_appointments ---');
    const resAppt = await client.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'health_appointments'
    `);
    console.table(resAppt.rows);

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

discover();
