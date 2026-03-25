const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- 1. Evacuation Centers Table
CREATE TABLE IF NOT EXISTS public.evacuation_centers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  location_address TEXT NOT NULL,
  capacity INT DEFAULT 100,
  current_occupancy INT DEFAULT 0,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'full', 'closed')),
  resources JSONB DEFAULT '{"water": "Optimal", "food": "Optimal", "medicine": "Optimal"}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Relief Distributions (Events)
CREATE TABLE IF NOT EXISTS public.relief_distributions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_name TEXT NOT NULL,
  description TEXT,
  date DATE DEFAULT CURRENT_DATE,
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'ongoing', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Relief Allocations (Individual Claims)
CREATE TABLE IF NOT EXISTS public.relief_allocations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID REFERENCES public.relief_distributions(id) ON DELETE CASCADE,
  residentid TEXT NOT NULL,
  status TEXT DEFAULT 'eligible' CHECK (status IN ('eligible', 'claimed', 'void')),
  claimed_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable RLS
ALTER TABLE public.evacuation_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relief_distributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.relief_allocations ENABLE ROW LEVEL SECURITY;

-- 5. RLS Policies
-- Evacuation Centers: Everyone can view
DROP POLICY IF EXISTS "Public view evacuation centers" ON public.evacuation_centers;
CREATE POLICY "Public view evacuation centers" ON public.evacuation_centers FOR SELECT USING (true);

-- Relief Distributions: Everyone can view
DROP POLICY IF EXISTS "Public view relief events" ON public.relief_distributions;
CREATE POLICY "Public view relief events" ON public.relief_distributions FOR SELECT USING (true);

-- Relief Allocations: Resident views own, Staff manages all
DROP POLICY IF EXISTS "Residents view own allocations" ON public.relief_allocations;
CREATE POLICY "Residents view own allocations" ON public.relief_allocations 
FOR SELECT USING (is_resident(residentid));

DROP POLICY IF EXISTS "Staff manage all disaster tables" ON public.evacuation_centers;
CREATE POLICY "Staff manage all disaster tables" ON public.evacuation_centers FOR ALL USING (is_staff());

DROP POLICY IF EXISTS "Staff manage all relief events" ON public.relief_distributions;
CREATE POLICY "Staff manage all relief events" ON public.relief_distributions FOR ALL USING (is_staff());

DROP POLICY IF EXISTS "Staff manage all allocations" ON public.relief_allocations;
CREATE POLICY "Staff manage all allocations" ON public.relief_allocations FOR ALL USING (is_staff());
`;

async function run() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Creating Disaster & Relief tables...');
    await client.query(sql);
    console.log('SUCCESS: Disaster Response infrastructure complete.');
  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

run();
