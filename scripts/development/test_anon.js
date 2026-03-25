const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://kbwcozhlrvhvrbrgghan.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_TW7fdbAdl_jDc8WRA343qA_NPOcp6cY';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testQuery() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', 'admin_juan');
  
  if (error) {
    console.error('Anon Query Error:', error);
  } else {
    console.log('Anon Query Result Count:', data?.length);
    console.log('Anon Query Result:', data);
  }
}

testQuery();
