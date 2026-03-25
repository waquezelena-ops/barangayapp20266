const fs = require('fs');
const path = require('path');

const baseDir = 'c:\\Users\\emers\\.gemini\\antigravity\\scratch\\Barangay App';

const structure = [
  'database/schema',
  'database/migrations',
  'database/seed',
  'database/fixes',
  'scripts/audit',
  'scripts/maintenance'
];

const moves = {
  // SQL Schema
  'schema/supabase_setup.sql': 'database/schema/supabase_setup.sql',
  'schema_dump.sql': 'database/schema/schema_dump.sql',
  'migrate_health_lupon.sql': 'database/schema/migrate_health_lupon.sql',

  // Fixes
  'fix_all_rls.sql': 'database/fixes/fix_all_rls.sql',
  'deep_fix_db.sql': 'database/fixes/deep_fix_db.sql',

  // Migrations
  'apply_all_fixes.js': 'database/migrations/apply_all_fixes.js',
  'apply_deep_fix.js': 'database/migrations/apply_deep_fix.js',
  'run_all_migrations.js': 'database/migrations/run_all_migrations.js',
  'migrate_disaster_relief.js': 'database/migrations/migrate_disaster_relief.js',
  'migrate_docs.js': 'database/migrations/migrate_docs.js',
  'migrate_health_records.js': 'database/migrations/migrate_health_records.js',
  'migrate_lupon.js': 'database/migrations/migrate_lupon.js',
  'migrate_premium_payments.js': 'database/migrations/migrate_premium_payments.js',
  'run_health_migration.js': 'database/migrations/run_health_migration.js',
  'run_rls_fix.js': 'database/migrations/run_rls_fix.js',
  'run_sql_fix.js': 'database/migrations/run_sql_fix.js',

  // Seed
  'master_reset_and_seed.js': 'database/seed/master_reset_and_seed.js',
  'master_reset_v3.js': 'database/seed/master_reset_v3.js',
  'master_reset_v4.js': 'database/seed/master_reset_v4.js',
  'master_reset_v5.js': 'database/seed/master_reset_v5.js',
  'master_reset_v6.js': 'database/seed/master_reset_v6.js',

  // Audits
  'audit_columns.js': 'scripts/audit/audit_columns.js',
  'audit_rls.js': 'scripts/audit/audit_rls.js',
  'audit_rls_full.js': 'scripts/audit/audit_rls_full.js',
  'db_check.js': 'scripts/audit/db_check.js',
  'db_check_meds.js': 'scripts/audit/db_check_meds.js',
  'db_discover.js': 'scripts/audit/db_discover.js',
  'check_lupon_schema.js': 'scripts/audit/check_lupon_schema.js',
  'check_profiles_schema.js': 'scripts/audit/check_profiles_schema.js',
  'check_supabase.js': 'scripts/audit/check_supabase.js',

  // Maintenance
  'fix_icons.js': 'scripts/maintenance/fix_icons.js',
  'fix_icons.py': 'scripts/maintenance/fix_icons.py',
  'fix_duplicates.js': 'scripts/maintenance/fix_duplicates.js',
  'fix_sync_issue.js': 'scripts/maintenance/fix_sync_issue.js',
  'fix_columns_v2.js': 'scripts/maintenance/fix_columns_v2.js',
  'fix_docs_id.js': 'scripts/maintenance/fix_docs_id.js',
  'fix_first_name.js': 'scripts/maintenance/fix_first_name.js',
  'fix_full_name.js': 'scripts/maintenance/fix_full_name.js',
  'fix_profiles_rls.js': 'scripts/maintenance/fix_profiles_rls.js',
  'link_account.js': 'scripts/maintenance/link_account.js',
  'final_fix_sync.js': 'scripts/maintenance/final_fix_sync.js'
};

// 1. Create structure
structure.forEach(dir => {
  const fullPath = path.join(baseDir, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`Created: ${dir}`);
  }
});

// 2. Move files
Object.entries(moves).forEach(([src, dest]) => {
  const srcPath = path.join(baseDir, src);
  const destPath = path.join(baseDir, dest);
  
  if (fs.existsSync(srcPath)) {
    try {
      fs.renameSync(srcPath, destPath);
      console.log(`Moved: ${src} -> ${dest}`);
    } catch (e) {
      console.error(`Error moving ${src}: ${e.message}`);
    }
  } else {
    console.log(`Skipped (not found): ${src}`);
  }
});

// 3. Move contents of old schema dir to database/schema
const oldSchemaDir = path.join(baseDir, 'schema');
if (fs.existsSync(oldSchemaDir)) {
    const files = fs.readdirSync(oldSchemaDir);
    files.forEach(file => {
        const src = path.join(oldSchemaDir, file);
        const dest = path.join(baseDir, 'database/schema', file);
        if (fs.existsSync(src) && !fs.existsSync(dest)) {
            fs.renameSync(src, dest);
            console.log(`Moved from old schema: ${file}`);
        }
    });
}
