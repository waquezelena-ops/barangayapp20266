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

async function masterResetV5() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. STARTING MASTER RESET V5...');

    // 1. Truncate all tables
    for (const table of TABLES_TO_RESET) {
      try {
        await client.query(`TRUNCATE TABLE ${table} CASCADE`);
        console.log(`Truncated: ${table}`);
      } catch (e) {
        console.warn(`Skipped ${table}: ${e.message}`);
      }
    }

    // 2. Comprehensive Seeding
    console.log('\nSTARTING COMPREHENSIVE SEEDING...');

    const profiles = [
      { 
        id: '4', // Primary Test Resident
        first_name: 'Juana', last_name: 'Dela Cruz', middle_name: 'Santos', suffix: '', fullname: 'Juana Dela Cruz',
        role: 'resident', status: 'verified', email: 'juana@example.com', mobilenumber: '09171234567',
        birthday: '1990-05-15', address: { street: '123 Rizal St', barangay: 'Sun Valley' }
      },
      { 
        id: 'admin1', 
        first_name: 'Juan', last_name: 'Administrator', middle_name: 'A', suffix: 'Sr.', fullname: 'Juan Administrator',
        role: 'admin', status: 'verified', email: 'admin@sunvalley.gov', mobilenumber: '09110000001'
      },
      { 
        id: 'off1', 
        first_name: 'Maria', last_name: 'Official', middle_name: 'B', suffix: '', fullname: 'Maria Official',
        role: 'official', status: 'verified', email: 'official1@sunvalley.gov'
      },
      { 
        id: 'staff1', 
        first_name: 'Ricardo', last_name: 'Staff', middle_name: 'C', suffix: '', fullname: 'Ricardo Staff',
        role: 'staff', status: 'verified', email: 'staff1@sunvalley.gov'
      },
      { 
        id: 'res_uv1', 
        first_name: 'Pedro', last_name: 'Unverified', middle_name: 'D', suffix: '', fullname: 'Pedro Unverified',
        role: 'resident', status: 'unverified', email: 'pedro@example.com'
      }
    ];

    for (const p of profiles) {
      await client.query(
        `INSERT INTO public.profiles (
          id, first_name, last_name, middle_name, suffix, fullname, role, status, email, mobilenumber, birthday, address
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [p.id, p.first_name, p.last_name, p.middle_name, p.suffix, p.fullname, p.role, p.status, p.email, p.mobilenumber || null, p.birthday || null, p.address || null]
      );
    }
    console.log(`Seeded ${profiles.length} profiles.`);

    // 3. Identity Link (Link first Auth user to Juana '4')
    const userRes = await client.query('SELECT id FROM auth.users LIMIT 1');
    if (userRes.rows.length > 0) {
      const authUid = userRes.rows[0].id;
      await client.query('UPDATE public.profiles SET user_id = $1 WHERE id = $2', [authUid, '4']);
      console.log(`Linked Resident '4' (Juana) to Auth User: ${authUid}`);
    }

    // 4. Disaster Center Seeding
    await client.query(
      "INSERT INTO public.evacuation_centers (name, location_address, capacity, current_occupancy, status) VALUES ($1, $2, $3, $4, $5)",
      ['Sun Valley Covered Court', 'Phase 1, Section 2', 300, 50, 'open']
    );
    console.log('Disaster Data Seeded.');

    console.log('\nMASTER RESET & SEED V5 COMPLETE.');

  } catch (err) {
    console.error('CRITICAL SEEDING FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

masterResetV5();
