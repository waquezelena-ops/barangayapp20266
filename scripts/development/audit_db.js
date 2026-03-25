const { Client } = require('pg');
const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function audit() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    // Check profiles content
    const profs = await client.query("SELECT id, username, email, role FROM public.profiles");
    console.log('Profiles in DB:', profs.rows);

    // Check verifications
    const vers = await client.query("SELECT id, residentid, status FROM public.verifications");
    console.log('Verifications in DB:', vers.rows);

  } catch (err) {
    console.error('Audit failed:', err.message);
  } finally {
    await client.end();
  }
}

audit();
