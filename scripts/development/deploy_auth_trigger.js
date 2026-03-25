const { Client } = require('pg');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const sql = `
-- 1. Function to handle new Auth users and map them to profile 4 if it's the first login
CREATE OR REPLACE FUNCTION public.handle_auth_user()
RETURNS trigger AS $$
BEGIN
  -- If it's the first user ever, link them to profile 4
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id IS NOT NULL) THEN
    UPDATE public.profiles SET user_id = NEW.id WHERE id = '4' AND user_id IS NULL;
  END IF;

  -- Ensure a profile exists for this user_id
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE user_id = NEW.id) THEN
    INSERT INTO public.profiles (id, user_id, fullname, first_name, last_name, role, status)
    VALUES (NEW.id::text, NEW.id, 'New User', 'New', 'User', 'resident', 'verified');
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Trigger on auth.users (Must be in auth schema)
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_auth_user();

-- 3. Cleanup existing unmapped users by linking 4 to the first one available
DO $do$
DECLARE
  target_user_id UUID;
BEGIN
  SELECT id INTO target_user_id FROM auth.users LIMIT 1;
  IF target_user_id IS NOT NULL THEN
    UPDATE public.profiles SET user_id = target_user_id WHERE id = '4' AND user_id IS NULL;
  END IF;
END
$do$;
`;

async function deployTrigger() {
  const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('CONNECTED. Deploying Auto-Profile Trigger...');
    await client.query(sql);
    console.log('SUCCESS: Auto-Profile Trigger and Identity Link deployed.');
  } catch (err) {
    console.error('CRITICAL DEPLOYMENT FAILURE:', err.message);
  } finally {
    await client.end();
  }
}

deployTrigger();
