const { Client } = require('pg');
const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function deepAudit() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    const profs = await client.query("SELECT username, LENGTH(username) as ulen, email, LENGTH(email) as elen FROM public.profiles");
    console.log('Detailed Profiles:', profs.rows);

  } catch (err) {
    console.error('Audit failed:', err.message);
  } finally {
    await client.end();
  }
}

deepAudit();
