const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function auditAllTables() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected for Full Audit...');

    const res = await client.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND (column_name LIKE '%resident%id%' OR column_name LIKE '%user%id%')
    `);
    
    const groups = {};
    res.rows.forEach(row => {
      if (!groups[row.table_name]) groups[row.table_name] = [];
      groups[row.table_name].push(`${row.column_name} (${row.data_type})`);
    });

    console.log(JSON.stringify(groups, null, 2));

  } catch (err) {
    console.error('Audit error:', err.message);
  } finally {
    await client.end();
  }
}

auditAllTables();
