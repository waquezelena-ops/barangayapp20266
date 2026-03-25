const fs = require('fs');
const path = require('path');

const baseDir = 'c:\\Users\\emers\\.gemini\\antigravity\\scratch\\Barangay App';
const auditDir = path.join(baseDir, 'scripts', 'audit');

if (!fs.existsSync(auditDir)) {
    fs.mkdirSync(auditDir, { recursive: true });
}

const filesToMove = [
    'all_columns.json',
    'db_cols.txt',
    'rls_audit.json',
    'rls_audit.txt'
];

filesToMove.forEach(file => {
    const src = path.join(baseDir, file);
    const dest = path.join(auditDir, file);
    if (fs.existsSync(src)) {
        try {
            fs.renameSync(src, dest);
            console.log(`Moved: ${file}`);
        } catch (e) {
            console.error(`Error moving ${file}: ${e.message}`);
        }
    }
});

const schemaDir = path.join(baseDir, 'schema');
if (fs.existsSync(schemaDir)) {
    try {
        fs.rmdirSync(schemaDir, { recursive: true });
        console.log('Removed empty schema dir');
    } catch (e) {
        console.error(`Error removing schema dir: ${e.message}`);
    }
}
