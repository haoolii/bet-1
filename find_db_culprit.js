const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function findDbFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);

    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            if (file === 'node_modules' || file === '.git') return;
            findDbFiles(filePath, fileList);
        } else {
            if (file.endsWith('.db')) {
                fileList.push(filePath);
            }
        }
    });

    return fileList;
}

const rootDir = process.cwd();
console.log('Scanning for .db files in:', rootDir);
const dbFiles = findDbFiles(rootDir);

console.log(`Found ${dbFiles.length} database files.`);

dbFiles.forEach(dbPath => {
    console.log(`\nChecking: ${dbPath}`);
    try {
        // Use sqlite3 command line to check schema
        const output = execSync(`sqlite3 "${dbPath}" "PRAGMA table_info(Wallet);"`).toString();
        // Output format: cid|name|type|notnull|dflt_value|pk
        if (!output.trim()) {
            console.log('  -> [Empty/Invalid] No output for Wallet table info.');
            const tables = execSync(`sqlite3 "${dbPath}" ".tables"`).toString();
            console.log('  -> Tables:', tables.trim() || 'None');
        } else {
            const lines = output.trim().split('\n');
            const hasFrozen = lines.some(line => line.includes('frozenBalance'));
            console.log(`  -> Wallet Table Detected. Has 'frozenBalance'? ${hasFrozen ? 'YES' : 'NO'}`);
            if (!hasFrozen) {
                console.log('  -> 🚨 THIS IS THE CULPRIT! 🚨');
            }
        }
    } catch (e) {
        console.log('  -> Error inspecting DB:', e.message);
    }
});
