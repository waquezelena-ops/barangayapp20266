const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function deepAudit() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected for Deep Audit...');

    // 1. Audit Column Names
    const colRes = await client.query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'public' 
      AND (column_name LIKE '%resident%id%' OR column_name LIKE '%user%id%')
    `);
    
    console.log('--- Column Naming Audit ---');
    const naming = {};
    colRes.rows.forEach(row => {
      if (!naming[row.table_name]) naming[row.table_name] = [];
      naming[row.table_name].push(row.column_name);
    });
    console.log(JSON.stringify(naming, null, 2));

    // 2. Audit RLS Policies
    console.log('\n--- RLS Policy Audit ---');
    const polRes = await client.query(`
      SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
      FROM pg_policies
      WHERE schemaname = 'public';
    `);
    polRes.rows.forEach(p => {
      console.log(`Table: ${p.tablename} | Policy: ${p.policyname} | CMD: ${p.cmd}`);
      console.log(`  QUAL: ${p.qual}`);
      console.log(`  WITH CHECK: ${p.with_check}`);
    });

    // 3. Sample Profiles to check ID format
    console.log('\n--- Profile ID Samples ---');
    const profRes = await client.query(`SELECT id, role FROM public.profiles LIMIT 5`);
    console.log(profRes.rows);

  } catch (err) {
    console.error('Audit error:', err.message);
  } finally {
    await client.end();
  }
}

deepAudit();
