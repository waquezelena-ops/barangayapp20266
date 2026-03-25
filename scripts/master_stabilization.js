const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

async function unifyAndSecure() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected for Final Stabilization...');

    const commands = [
      // 1. Ensure profiles has user_id UUID column
      `ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS user_id UUID UNIQUE DEFAULT NULL;`,
      
      // 2. Unify column names to 'residentid' on all major tables
      `ALTER TABLE public.benefit_applications RENAME COLUMN resident_id TO residentid;`,
      `ALTER TABLE public.health_appointments RENAME COLUMN resident_id TO residentid;`,
      `ALTER TABLE public.health_medicine_requests RENAME COLUMN resident_id TO residentid;`,
      `ALTER TABLE public.health_records RENAME COLUMN resident_id TO residentid;`,
      `ALTER TABLE public.sos_alerts RENAME COLUMN resident_id TO residentid;`,
      // Add more as needed based on audit

      // 3. MASTER RLS CLEANUP & HARDENING
      // We will drop all existing policies and recreate them with the new "Profile Mapping" logic
      
      // Function to help RLS check for resident identity
      `CREATE OR REPLACE FUNCTION public.is_resident(req_id TEXT) 
       RETURNS BOOLEAN AS $$
       BEGIN
         RETURN EXISTS (
           SELECT 1 FROM public.profiles 
           WHERE id = req_id AND (user_id = auth.uid() OR id = auth.uid()::text)
         );
       END;
       $$ LANGUAGE plpgsql SECURITY DEFINER;`,

      // Documents
      `DROP POLICY IF EXISTS "Residents manage own documents" ON public.documents;`,
      `DROP POLICY IF EXISTS "Residents can view own documents." ON public.documents;`,
      `DROP POLICY IF EXISTS "Residents can view own documents" ON public.documents;`,
      `DROP POLICY IF EXISTS "Residents can insert own documents" ON public.documents;`,
      `CREATE POLICY "Residents manage own documents" ON public.documents 
       FOR ALL USING (public.is_resident(residentid)) WITH CHECK (public.is_resident(residentid));`,
      
      // Complaints
      `DROP POLICY IF EXISTS "Residents can view own complaints" ON public.complaints;`,
      `CREATE POLICY "Residents manage own complaints" ON public.complaints 
       FOR ALL USING (public.is_resident(residentid)) WITH CHECK (public.is_resident(residentid));`,

      // Lupon Complaints (has complainant_id and respondent_id)
      `DROP POLICY IF EXISTS "Parties can view their cases" ON public.lupon_complaints;`,
      `CREATE POLICY "Parties manage their cases" ON public.lupon_complaints 
       FOR ALL USING (public.is_resident(complainant_id) OR public.is_resident(respondent_id))
       WITH CHECK (public.is_resident(complainant_id));`,

      // SOS Alerts
      `DROP POLICY IF EXISTS "Residents can view own alerts" ON public.sos_alerts;`,
      `DROP POLICY IF EXISTS "Residents can insert own alerts" ON public.sos_alerts;`,
      `DROP POLICY IF EXISTS "SOS Alerts viewable by staff and creator." ON public.sos_alerts;`,
      `CREATE POLICY "Residents manage own alerts" ON public.sos_alerts 
       FOR ALL USING (public.is_resident(residentid)) WITH CHECK (public.is_resident(residentid));`,

      // Notifications (uses user_id)
      `DROP POLICY IF EXISTS "Residents can view own notifications" ON public.notifications;`,
      `CREATE POLICY "Residents manage own notifications" ON public.notifications 
       FOR ALL USING (public.is_resident(user_id)) WITH CHECK (public.is_resident(user_id));`
    ];

    for (const sql of commands) {
      try {
        await client.query(sql);
        console.log(`Executed: ${sql.substring(0, 60)}...`);
      } catch (err) {
        console.warn(`Skipped/Info: ${sql.substring(0, 60)}... -> ${err.message}`);
      }
    }

  } catch (err) {
    console.error('Stabilization Error:', err.message);
  } finally {
    await client.end();
  }
}

unifyAndSecure();
