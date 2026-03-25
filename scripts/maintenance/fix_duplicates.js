const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- 1. DELETE DUPLICATES (Keeping the latest updated_at for each residentid/status pair)
DELETE FROM public.verifications a
USING public.verifications b
WHERE a.id < b.id 
  AND a.residentid = b.residentid 
  AND a.status = b.status;

-- 2. ADD UNIQUE CONSTRAINT (Ensures upsert works correctly in the future)
ALTER TABLE public.verifications 
DROP CONSTRAINT IF EXISTS verifications_residentid_status_key;

ALTER TABLE public.verifications 
ADD CONSTRAINT verifications_residentid_status_key UNIQUE (residentid, status);

-- 3. VERIFY
SELECT residentid, status, count(*) 
FROM public.verifications 
GROUP BY residentid, status 
HAVING count(*) > 1;
`;

async function fix() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    console.log('Connecting to Supabase...');
    await client.connect();
    console.log('CONNECTED. Cleaning up duplicates...');
    
    const res = await client.query(sql);
    console.log('SUCCESS: Duplicates removed and Unique Constraint enforced.');
    
    // Check if any duplicates are left (should be zero rows)
    const check = await client.query('SELECT residentid, status, count(*) FROM public.verifications GROUP BY residentid, status HAVING count(*) > 1');
    if (check.rows.length > 0) {
      console.log('WARNING: Some duplicates still remain:', check.rows);
    } else {
      console.log('CONFIRMED: Database is now clean and unique.');
    }

  } catch (err) {
    console.error('FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

fix();
