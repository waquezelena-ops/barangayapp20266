const { Client } = require('pg');
const fs = require('fs');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function auditRLS() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    const tablesRes = await client.query(`
      SELECT 
        schemaname, 
        tablename, 
        rowsecurity
      FROM pg_tables 
      WHERE schemaname = 'public'
    `);

    const policiesRes = await client.query(`
      SELECT 
        schemaname, 
        tablename, 
        policyname, 
        permissive, 
        roles, 
        cmd, 
        qual, 
        with_check
      FROM pg_policies
      WHERE schemaname = 'public'
    `);

    const auditData = {
      tables: tablesRes.rows,
      policies: policiesRes.rows
    };
    
    const path = require('path');
    const outPath = path.join(__dirname, 'rls_audit.json');
    fs.writeFileSync(outPath, JSON.stringify(auditData, null, 2), 'utf8');
    console.log(`Audit completed. Data saved to ${outPath}`);

  } catch (err) {
    console.error('Error:', err.message);
  } finally {
    await client.end();
  }
}

auditRLS();
