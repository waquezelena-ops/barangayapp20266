const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const schemaFiles = [
  'supabase_setup.sql',
  'notifications.sql',
  'update_document_statuses.sql',
  'sos_incident_logs.sql',
  'migrate_gallery_tables.sql'
];

async function runMigrations() {
  const client = new Client({ connectionString });
  
  try {
    await client.connect();
    console.log('Connected to Supabase PostgreSQL...');

    for (const file of schemaFiles) {
      console.log(`\n--- Executing ${file} ---`);
      const filePath = path.join(__dirname, '..', 'schema', file);
      if (!fs.existsSync(filePath)) {
        console.warn(`File not found: ${file}, skipping.`);
        continue;
      }
      
      let sql = fs.readFileSync(filePath, 'utf8');
      sql = sql.replace(/^\uFEFF/, '').trim();
      
      if (!sql) continue;

      // Always split for better error granularity unless it's a function block
      const statements = sql.split(';').map(s => s.trim()).filter(s => s.length > 0);
      for (const stmt of statements) {
        try {
          await client.query(stmt);
          console.log(`  OK: ${stmt.substring(0, 50).replace(/\n/g, ' ')}...`);
        } catch (stmtErr) {
          if (stmtErr.message.includes('already exists') || stmtErr.message.includes('already a policy')) {
            // Silently ignore existence errors
          } else {
            console.error(`  FAIL: ${stmt.substring(0, 50).replace(/\n/g, ' ')}... -> ${stmtErr.message}`);
          }
        }
      }
    }

    console.log('\nAll migrations processed.');
  } catch (err) {
    console.error('Connection error:', err.stack);
  } finally {
    await client.end();
  }
}

runMigrations();
