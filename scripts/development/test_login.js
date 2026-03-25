const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://kbwcozhlrvhvrbrgghan.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_TW7fdbAdl_jDc8WRA343qA_NPOcp6cY';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testLoginFlow() {
  const identifier = 'admin_juan';
  const pass = 'password';

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .or(`email.eq.${identifier},username.eq.${identifier},mobilenumber.eq.${identifier},brgyid.eq.${identifier}`)
    .single();
  
  if (error) {
    console.error('Login Query Error:', error);
  } else {
    console.log('User Found:', data.username);
    if (data.password === pass) {
      console.log('Password Match: SUCCESS');
    } else {
      console.log('Password Match: FAILED');
    }
  }
}

testLoginFlow();
