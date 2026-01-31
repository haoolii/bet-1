const fs = require('fs');
const path = require('path');
// We can't easily require 'sqlite3' if it's not in the root node_modules.
// But we verify files existence first.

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
console.log('--- DB SCAN ---');
const dbFiles = findDbFiles(rootDir);
dbFiles.forEach(f => console.log(f));
console.log('---------------');
