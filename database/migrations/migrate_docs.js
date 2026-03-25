const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- Create documents table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  residentid TEXT NOT NULL,
  type TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'ready_for_pickup', 'completed', 'rejected', 'done')),
  date DATE DEFAULT CURRENT_DATE,
  form_data JSONB DEFAULT '{}',
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Handle already existing tables that might miss form_data
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'form_data') THEN
        ALTER TABLE public.documents ADD COLUMN form_data JSONB DEFAULT '{}';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'rejection_reason') THEN
        ALTER TABLE public.documents ADD COLUMN rejection_reason TEXT;
    END IF;

    -- Update status check if needed
    ALTER TABLE public.documents DROP CONSTRAINT IF EXISTS documents_status_check;
    ALTER TABLE public.documents ADD CONSTRAINT documents_status_check CHECK (status IN ('pending', 'processing', 'ready_for_pickup', 'completed', 'rejected', 'processed', 'done'));
END $$;

-- Enable RLS
ALTER TABLE public.documents DISABLE ROW LEVEL SECURITY;
`;

async function migrate() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to Supabase for Document Migration...');
    await client.connect();
    console.log('CONNECTED. Updating documents table...');
    
    await client.query(sql);
    console.log('SUCCESS: Documents table migrated with JSONB support.');

  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

migrate();
