const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function finalUnifySchema() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected for Final Unification...');

    const commands = [
      // Unify to 'residentid'
      `ALTER TABLE public.health_medicine_requests RENAME COLUMN resident_id TO residentid;`,
      `ALTER TABLE public.sos_alerts RENAME COLUMN resident_id TO residentid;`,
      `ALTER TABLE public.health_records RENAME COLUMN resident_id TO residentid;`,
      
      // Update RLS for sos_alerts since column renamed
      `DROP POLICY IF EXISTS "SOS Alerts viewable by staff and creator." ON public.sos_alerts;`,
      `CREATE POLICY "SOS Alerts viewable by staff and creator." ON public.sos_alerts FOR SELECT USING (
          auth.uid()::text = residentid OR EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid()::text AND role IN ('staff', 'official', 'admin'))
      );`
    ];

    for (const sql of commands) {
      try {
        await client.query(sql);
        console.log(`Executed: ${sql.substring(0, 50)}...`);
      } catch (err) {
        console.warn(`Skipped/Failed command (might be already unified): ${sql.substring(0, 50)}... -> ${err.message}`);
      }
    }

  } catch (err) {
    console.error('Unification error:', err.message);
  } finally {
    await client.end();
  }
}

finalUnifySchema();
