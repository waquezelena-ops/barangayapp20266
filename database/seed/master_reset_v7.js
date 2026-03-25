const { Client } = require('pg');
const crypto = require('crypto');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const TABLES_TO_RESET = [
  'public.verifications',
  'public.relief_allocations', 
  'public.relief_distributions', 
  'public.evacuation_centers',
  'public.health_appointments', 
  'public.health_medicine_requests', 
  'public.health_records',
  'public.documents', 
  'public.lupon_complaints', 
  'public.sos_alerts',
  'public.benefit_applications', 
  'public.benefit_programs',
  'public.marketplace_listings',
  'public.notifications', 
  'public.sk_projects', 
  'public.community_projects',
  'public.health_inventory',
  'public.barangay_configurations',
  'public.profiles'
];

async function masterResetV7() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED TO SURGICAL CONSOLE. STARTING MASTER RESET V7 (FACTORY RESET)...');

    for (const table of TABLES_TO_RESET) {
      try {
        await client.query(`TRUNCATE TABLE ${table} CASCADE`);
        console.log(`[CLEAN] Truncated: ${table}`);
      } catch (e) {
        console.warn(`[SKIP] Table ${table} not found or inaccessible: ${e.message}`);
      }
    }

    console.log('\n--- ENSURING STORAGE BUCKETS ---');
    const buckets = ['verification-docs', 'documents'];
    for (const bucket of buckets) {
      try {
        await client.query(
          `INSERT INTO storage.buckets (id, name, public) VALUES ($1, $2, true) ON CONFLICT (id) DO NOTHING`,
          [bucket, bucket]
        );
        console.log(`[STORAGE] Bucket ensured: ${bucket}`);
      } catch (e) {
        console.warn(`[SKIP] Could not create bucket ${bucket} (check permissions): ${e.message}`);
      }
    }

    console.log('\n--- STARTING ELITE SEEDING (V7) ---');

    // Barangay Config (UUID)
    const configId = crypto.randomUUID();
    await client.query(
      `INSERT INTO public.barangay_configurations (id, document_fees) VALUES ($1, $2)`,
      [configId, { "Barangay Clearance": 50, "Indigency": 0, "Permit": 100 }]
    );
    console.log('[SEED] Barangay Configuration complete.');

    const profiles = [
      { 
        id: 'admin1', username: 'admin_juan', first_name: 'Juan', last_name: 'Administrator', middle_name: 'A', suffix: 'Sr.', fullname: 'Juan Administrator',
        role: 'admin', status: 'verified', email: 'admin@sunvalley.gov', mobilenumber: '09110000001',
        birthday: '1975-10-22', address: { street: 'Main Hall', barangay: 'Sun Valley', city: 'Parañaque' },
        profilestrength: 100, password: 'password', brgyid: 'BRGY-ADM-001'
      },
      { 
        id: 'staff1', username: 'ricardo_staff', first_name: 'Ricardo', last_name: 'Staff', middle_name: 'C', suffix: '', fullname: 'Ricardo Staff',
        role: 'staff', status: 'verified', email: 'staff1@sunvalley.gov', mobilenumber: '09110000002',
        birthday: '1988-03-12', address: { street: 'Operations Office', barangay: 'Sun Valley', city: 'Parañaque' },
        profilestrength: 90, password: 'password', brgyid: 'BRGY-STF-001'
      },
      { 
        id: 'off1', username: 'maria_official', first_name: 'Maria', last_name: 'Official', middle_name: 'B', suffix: '', fullname: 'Maria Official',
        role: 'official', status: 'verified', email: 'official1@sunvalley.gov', mobilenumber: '09110000003',
        birthday: '1982-12-05', address: { street: 'Council Chambers', barangay: 'Sun Valley', city: 'Parañaque' },
        profilestrength: 85, password: 'password'
      },
      { 
        id: 'juana_dc', username: 'juana_dc', first_name: 'Juana', last_name: 'Dela Cruz', middle_name: 'Santos', suffix: '', fullname: 'Juana Dela Cruz',
        role: 'resident', status: 'verified', email: 'juana@example.com', mobilenumber: '09171234567',
        birthday: '1990-05-15', address: { street: '123 Rizal St', barangay: 'Sun Valley', city: 'Parañaque' },
        profilestrength: 100, password: 'password'
      },
      { 
        id: 'pedro_pending', username: 'pedro_pending', first_name: 'Pedro', last_name: 'Pending', middle_name: 'D', suffix: '', fullname: 'Pedro Pending',
        role: 'resident', status: 'unverified', email: 'pedro@example.com', mobilenumber: '09179876543',
        birthday: '1995-07-20', address: { street: '456 Mabini St', barangay: 'Sun Valley', city: 'Parañaque' },
        profilestrength: 40, password: 'password'
      }
    ];

    for (const p of profiles) {
      await client.query(
        `INSERT INTO public.profiles (
          id, username, first_name, last_name, middle_name, suffix, fullname, role, status, email, mobilenumber, birthday, address, profilestrength, password, brgyid
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
        [p.id, p.username, p.first_name, p.last_name, p.middle_name, p.suffix, p.fullname, p.role, p.status, p.email, p.mobilenumber || null, p.birthday || null, p.address || null, p.profilestrength, p.password, p.brgyid || null]
      );
    }
    console.log(`[SEED] Seeded ${profiles.length} profiles.`);

    const benefitPrograms = [
      { id: 'bp1', title: 'Tertiary Bursary', description: 'Financial support for college students.', category: 'Education', status: 'Active' },
      { id: 'bp2', title: 'Senior Medical Pension', description: 'Monthly allowance for senior citizen medicine.', category: 'Health', status: 'Active' }
    ];

    for (const b of benefitPrograms) {
      await client.query(
        "INSERT INTO public.benefit_programs (id, title, description, category, status) VALUES ($1, $2, $3, $4, $5)",
        [b.id, b.title, b.description, b.category, b.status]
      );
    }
    console.log('[SEED] Benefit Programs Seeded.');

    const inventory = [
      { id: crypto.randomUUID(), item_name: 'Amoxicillin 500mg', quantity: 250, unit: 'box', category: 'Medicines' },
      { id: crypto.randomUUID(), item_name: 'Paracetamol 500mg', quantity: 500, unit: 'tablet', category: 'Medicines' }
    ];

    for (const i of inventory) {
      await client.query(
        "INSERT INTO public.health_inventory (id, item_name, quantity, unit, category) VALUES ($1, $2, $3, $4, $5)",
        [i.id, i.item_name, i.quantity, i.unit, i.category]
      );
    }
    console.log('[SEED] Health Inventory Seeded.');

    console.log('\n--- FACTORY RESET & ELITE SEEDING COMPLETE ---');

  } catch (err) {
    console.error('CRITICAL ERROR IN RESET/SEED:', err.message);
  } finally {
    await client.end();
  }
}

masterResetV7();
