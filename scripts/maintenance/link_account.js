const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function linkAccount(legacyId, email) {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log(`Searching for Auth UUID for email: ${email}...`);
    
    // Find the Auth UUID from the auth.users table (which is in the auth schema)
    const userRes = await client.query('SELECT id FROM auth.users WHERE email = $1', [email]);
    
    if (userRes.rows.length === 0) {
      console.error(`ERROR: No Auth user found for email: ${email}`);
      return;
    }

    const authUid = userRes.rows[0].id;
    console.log(`Found Auth UUID: ${authUid}. Linking to Profile ID: ${legacyId}...`);

    // Update the profiles table
    const updateRes = await client.query(
      'UPDATE public.profiles SET user_id = $1 WHERE id = $2 RETURNING id, fullname',
      [authUid, legacyId]
    );

    if (updateRes.rows.length === 0) {
      console.error(`ERROR: Profile with ID ${legacyId} not found in public.profiles.`);
    } else {
      console.log(`SUCCESS: Linked ${updateRes.rows[0].fullname} to account ${email}.`);
      console.log('SYNC should now work for this resident.');
    }

  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

// USAGE: node link_account.js <legacy_id> <email>
const args = process.argv.slice(2);
if (args.length < 2) {
  console.log('Usage: node link_account.js <resident_id> <user_email>');
  process.exit(1);
}

linkAccount(args[0], args[1]);
