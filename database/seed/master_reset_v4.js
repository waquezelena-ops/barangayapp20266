const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const TABLES_TO_RESET = [
  'public.relief_allocations',
  'public.relief_distributions',
  'public.evacuation_centers',
  'public.health_appointments',
  'public.health_medicine_requests',
  'public.health_records',
  'public.documents',
  'public.complaints',
  'public.lupon_complaints',
  'public.sos_alerts',
  'public.benefit_applications',
  'public.notifications',
  'public.sk_projects',
  'public.community_projects',
  'public.profiles'
];

async function masterReset() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. STARTING MASTER RESET V4...');

    // 1. Alter Schema
    console.log('Altering profiles schema...');
    await client.query(`
      ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS first_name TEXT;
      ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_name TEXT;
      ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS middle_name TEXT;
      ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS suffix TEXT;
    `);

    // 2. Truncate
    for (const table of TABLES_TO_RESET) {
      try {
        await client.query(`TRUNCATE TABLE ${table} CASCADE`);
        console.log(`Truncated: ${table}`);
      } catch (e) {
        console.warn(`Skipped ${table}: ${e.message}`);
      }
    }

    // 3. Seeding
    console.log('\nSTARTING SEEDING...');

    // Profiles with granular names
    const profiles = [
      { 
        id: '4', 
        first_name: 'Juana', 
        last_name: 'Dela Cruz', 
        middle_name: 'Santos', 
        suffix: '', 
        fullname: 'Juana Dela Cruz', 
        role: 'resident', 
        status: 'verified', 
        address: { street: '123 Rizal St', barangay: 'Sun Valley' } 
      },
      { 
        id: 'staff1', 
        first_name: 'Brgy', 
        last_name: 'Admin', 
        middle_name: '', 
        suffix: '', 
        fullname: 'Brgy Admin', 
        role: 'admin', 
        status: 'verified' 
      }
    ];

    for (const p of profiles) {
      await client.query(
        'INSERT INTO public.profiles (id, first_name, last_name, middle_name, suffix, fullname, role, status, address) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)',
        [p.id, p.first_name, p.last_name, p.middle_name, p.suffix, p.fullname, p.role, p.status, p.address || null]
      );
    }
    console.log('Profiles Seeded with granular names.');

    // 4. Identity Link (First user to ID 4)
    const userRes = await client.query('SELECT id FROM auth.users LIMIT 1');
    if (userRes.rows.length > 0) {
      const authUid = userRes.rows[0].id;
      await client.query('UPDATE public.profiles SET user_id = $1 WHERE id = $2', [authUid, '4']);
      console.log(`Linked Resident 4 to Auth User: ${authUid}`);
    }

    // 5. Disaster Data
    await client.query(
      "INSERT INTO public.evacuation_centers (name, location_address, capacity, current_occupancy, status) VALUES ($1, $2, $3, $4, $5)",
      ['Sun Valley Center', 'Section 1', 200, 25, 'open']
    );
    console.log('Disaster Data Seeded.');

    console.log('\nMASTER RESET & SEED V4 COMPLETE.');

  } catch (err) {
    console.error('CRITICAL FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

masterReset();
