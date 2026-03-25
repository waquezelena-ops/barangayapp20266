const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function fixSchema() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected to fix schema...');

    const commands = [
      // 1. health_appointments
      `ALTER TABLE public.health_appointments RENAME COLUMN resident_id TO residentid;`,
      
      // 2. inventory
      `ALTER TABLE public.inventory RENAME COLUMN itemname TO item_name;`,
      `ALTER TABLE public.inventory RENAME COLUMN minstocklevel TO min_stock_level;`,
      
      // 3. Create medical_records if missing
      `CREATE TABLE IF NOT EXISTS public.medical_records (
        id TEXT PRIMARY KEY,
        residentid TEXT REFERENCES public.profiles(id),
        diagnosis TEXT,
        treatment TEXT,
        doctor TEXT,
        date DATE DEFAULT CURRENT_DATE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );`,
      
      `ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;`,
      `DROP POLICY IF EXISTS "Residents can view own records" ON public.medical_records;`,
      `CREATE POLICY "Residents can view own records" ON public.medical_records 
       FOR SELECT USING (auth.uid()::text = residentid);`
    ];

    for (const sql of commands) {
      try {
        await client.query(sql);
        console.log(`Executed: ${sql.substring(0, 50)}...`);
      } catch (err) {
        console.warn(`Skipped/Failed command: ${sql.substring(0, 50)}... -> ${err.message}`);
      }
    }

  } catch (err) {
    console.error('Fix error:', err.message);
  } finally {
    await client.end();
  }
}

fixSchema();
