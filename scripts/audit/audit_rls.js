const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function audit() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('AUDITING RLS ON DOCUMENTS...');
    
    // 1. Check all policies on the documents table
    const polRes = await client.query("SELECT * FROM pg_policies WHERE tablename = 'documents'");
    console.log('--- POLICIES ON DOCUMENTS ---');
    polRes.rows.forEach(p => console.log(`Policy: ${p.policyname} | Cmd: ${p.cmd} | Qual: ${p.qual} | Check: ${p.with_check}`));

    // 2. Check the mappings for residentid '4'
    const profRes = await client.query("SELECT id, user_id, fullname FROM public.profiles WHERE id = '4'");
    console.log('\n--- PROFILE 4 DATA ---');
    console.log(JSON.stringify(profRes.rows, null, 2));

    // 3. Check the is_resident function source
    const funcRes = await client.query("SELECT pg_get_functiondef(oid) FROM pg_proc WHERE proname = 'is_resident'");
    console.log('\n--- is_resident DEFINITION ---');
    console.log(funcRes.rows[0]?.pg_get_functiondef);

    // 4. Check is_staff definition
    const staffRes = await client.query("SELECT pg_get_functiondef(oid) FROM pg_proc WHERE proname = 'is_staff'");
    console.log('\n--- is_staff DEFINITION ---');
    console.log(staffRes.rows[0]?.pg_get_functiondef);

  } catch (err) {
    console.error('AUDIT FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

audit();
