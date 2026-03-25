const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const SEED_DATA = {
  profiles: [
    { id: '4', fullname: 'Juana Dela Cruz', role: 'resident', status: 'verified', address: { street: '123 Rizal St', barangay: 'Sun Valley' } },
    { id: 'staff1', fullname: 'Brgy Staff 1', role: 'staff', status: 'verified' }
  ],
  evacuation_centers: [
    { name: 'Sun Valley Multi-Purpose Hall', location: 'Section 1', capacity: 200, current_occupancy: 45, resource_status: 'stable', is_active: true },
    { name: 'Brgy Elementary School', location: 'Section 4', capacity: 500, current_occupancy: 0, resource_status: 'critical', is_active: false }
  ],
  relief_distributions: [
    { name: 'Typhoon Relief Operation', status: 'ongoing', item_types: ['Food Pack', 'Hygiene Kit'], scheduled_date: new Date().toISOString() }
  ]
};

async function resetAndSeed() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. WARNING: TRUNCATING TABLES...');

    const tables = [
      'public.relief_allocations',
      'public.relief_distributions',
      'public.evacuation_centers',
      'public.documents',
      'public.complaints',
      'public.sos_alerts',
      'public.profiles'
    ];

    for (const table of tables) {
      await client.query(`TRUNCATE TABLE ${table} CASCADE`);
      console.log(`Truncated: ${table}`);
    }

    // 1. Seed Profiles
    for (const p of SEED_DATA.profiles) {
      await client.query(
        'INSERT INTO public.profiles (id, fullname, role, status, address) VALUES ($1, $2, $3, $4, $5)',
        [p.id, p.fullname, p.role, p.status, p.address || null]
      );
    }
    console.log('Profiles Seeded.');

    // 2. Auth Linker (Auto-link first user to ID 4)
    const userRes = await client.query('SELECT id FROM auth.users LIMIT 1');
    if (userRes.rows.length > 0) {
      const authUid = userRes.rows[0].id;
      await client.query('UPDATE public.profiles SET user_id = $1 WHERE id = $2', [authUid, '4']);
      console.log(`Linked Resident 4 to Auth User: ${authUid}`);
    }

    // 3. Seed Disaster Centers
    for (const c of SEED_DATA.evacuation_centers) {
      await client.query(
        'INSERT INTO public.evacuation_centers (name, location_address, capacity, current_occupancy, status) VALUES ($1, $2, $3, $4, $5)',
        [c.name, c.location, c.capacity, c.current_occupancy, 'open']
      );
    }
    console.log('Evacuation Centers Seeded.');

    // 4. Seed Relief Event
    for (const e of SEED_DATA.relief_distributions) {
       await client.query(
         'INSERT INTO public.relief_distributions (event_name, status, date) VALUES ($1, $2, $3)',
         [e.name, e.status, e.scheduled_date]
       );
    }
    console.log('Relief Distributions Seeded.');

    console.log('MASTER RESET & SEED COMPLETE.');

  } catch (err) {
    console.error('SEEDING FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

resetAndSeed();
