const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://kbwcozhlrvhvrbrgghan.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_TW7fdbAdl_jDc8WRA343qA_NPOcp6cY';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testOrQuery() {
  const identifier = 'admin@sunvalley.gov';
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .or(`email.eq.${identifier},username.eq.${identifier},mobilenumber.eq.${identifier},brgyid.eq.${identifier}`);
  
  if (error) {
    console.error('Anon OR Query Error:', error);
  } else {
    console.log('Anon OR Result Count:', data?.length);
    console.log('Anon OR Result:', data?.[0]?.username);
  }
}

testOrQuery();
