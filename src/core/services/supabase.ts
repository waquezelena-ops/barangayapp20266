import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://kbwcozhlrvhvrbrgghan.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_TW7fdbAdl_jDc8WRA343qA_NPOcp6cY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
