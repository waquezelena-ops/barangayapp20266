const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function createBenefits() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected to create benefits tables...');

    const commands = [
      // 1. benefit_programs
      `CREATE TABLE IF NOT EXISTS public.benefit_programs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT, -- 'Financial', 'Food', 'Educational', 'Health'
        icon TEXT,
        status TEXT DEFAULT 'active',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );`,

      // 2. benefit_applications
      `CREATE TABLE IF NOT EXISTS public.benefit_applications (
        id TEXT PRIMARY KEY,
        residentid TEXT REFERENCES public.profiles(id),
        program_id TEXT REFERENCES public.benefit_programs(id),
        status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'disbursed', 'rejected'
        notes TEXT,
        form_data JSONB,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );`,

      `ALTER TABLE public.benefit_programs ENABLE ROW LEVEL SECURITY;`,
      `ALTER TABLE public.benefit_applications ENABLE ROW LEVEL SECURITY;`,

      `DROP POLICY IF EXISTS "Public can view benefit programs" ON public.benefit_programs;`,
      `CREATE POLICY "Public can view benefit programs" ON public.benefit_programs FOR SELECT USING (true);`,

      `DROP POLICY IF EXISTS "Residents can view own benefit apps" ON public.benefit_applications;`,
      `CREATE POLICY "Residents can view own benefit apps" ON public.benefit_applications 
       FOR SELECT USING (auth.uid()::text = residentid);`,

      // Seed some programs
      `INSERT INTO public.benefit_programs (id, title, description, category, icon) VALUES
       ('ben-01', 'Financial Assistance (AICS)', 'Crisis intervention and financial support for qualified residents.', 'Financial', 'CreditCard'),
       ('ben-02', 'Educational Scholarship', 'Tertiary and vocational scholarship grants for students residing in Sun Valley.', 'Educational', 'GraduationCap'),
       ('ben-03', 'Food & Nutrition Program', 'Weekly distribution of fresh produce and essential grocery items for senior citizens.', 'Food', 'ShoppingBag')
       ON CONFLICT (id) DO NOTHING;`
    ];

    for (const sql of commands) {
      try {
        await client.query(sql);
        console.log(`Executed: ${sql.substring(0, 50)}...`);
      } catch (err) {
        console.warn(`Skipped/Failed: ${sql.substring(0, 50)}... -> ${err.message}`);
      }
    }

  } catch (err) {
    console.error('Benefits Setup Error:', err.message);
  } finally {
    await client.end();
  }
}

createBenefits();
