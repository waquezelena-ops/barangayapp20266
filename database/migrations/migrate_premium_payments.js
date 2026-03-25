const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- 1. Create barangay_configurations table
CREATE TABLE IF NOT EXISTS public.barangay_configurations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_fees JSONB DEFAULT '{
      "Barangay Clearance": 50,
      "Certificate of Residency": 50,
      "Certificate of Indigency": 0,
      "Barangay ID": 100,
      "Business Clearance/Permit": 200,
      "Construction Clearance": 500
    }'::JSONB,
    ewallet_qr_url TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Insert default config if none exists
INSERT INTO public.barangay_configurations (id)
SELECT uuid_generate_v4()
WHERE NOT EXISTS (SELECT 1 FROM public.barangay_configurations);

-- 3. Update documents table with payment_screenshot_url
ALTER TABLE public.documents ADD COLUMN IF NOT EXISTS payment_screenshot_url TEXT;

-- 4. Enable RLS for barangay_configurations
ALTER TABLE public.barangay_configurations ENABLE ROW LEVEL SECURITY;

-- 5. Policies for barangay_configurations
DROP POLICY IF EXISTS "Public can view configuration" ON public.barangay_configurations;
DROP POLICY IF EXISTS "Only staff/admin can manage configuration" ON public.barangay_configurations;

CREATE POLICY "Public can view configuration" ON public.barangay_configurations
FOR SELECT USING (true);

CREATE POLICY "Only staff/admin can manage configuration" ON public.barangay_configurations
FOR ALL USING (EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin')));

-- 6. Update permissions
GRANT ALL ON public.barangay_configurations TO authenticated;
GRANT ALL ON public.barangay_configurations TO service_role;
GRANT ALL ON public.documents TO authenticated;
`;

async function run() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Running Premium Payment migration...');
    await client.query(sql);
    console.log('SUCCESS: Database migration complete.');
  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

run();
