const { Client } = require('pg');
const fs = require('fs');

const connectionString = 'postgresql://postgres.kbwcozhlrvhvrbrgghan:BarangayApp2026@aws-1-ap-northeast-2.pooler.supabase.com:5432/postgres';
const sqlPath = 'c:/Users/emers/.gemini/antigravity/brain/e029ab96-4be6-476b-81fe-cb96ca194254/apply_uuid_defaults_v2.sql';

async function run() {
    const client = new Client({
        connectionString: connectionString,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('Connected to database');

        const sql = fs.readFileSync(sqlPath, 'utf8');
        console.log('Read SQL file');

        await client.query(sql);
        console.log('SQL executed successfully');
    } catch (err) {
        console.error('Error executing SQL:', err);
    } finally {
        await client.end();
        console.log('Connection closed');
    }
}

run();
