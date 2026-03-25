const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';

const migrationFiles = [
    path.join(__dirname, '..', 'fixes', 'fix_all_rls.sql'),
    path.join(__dirname, '..', 'fixes', 'deep_fix_db.sql'),
    path.join(__dirname, '..', 'schema', 'migrate_health_lupon.sql')
];

async function run() {
    const client = new Client({
        connectionString: connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('Connected to database');

        for (const file of migrationFiles) {
            console.log(`Running migration: ${file}`);
            const sql = fs.readFileSync(file, 'utf8');
            await client.query(sql);
            console.log(`Migration successful: ${file}`);
        }
    } catch (err) {
        console.error('Error executing migrations:', err);
    } finally {
        await client.end();
        console.log('Connection closed');
    }
}

run();
