const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
function walk(dir) {
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, item.name);
    if (item.isDirectory()) walk(target);
    else if (item.name.endsWith('.js')) execFileSync(process.execPath, ['--check', target], { stdio: 'pipe' });
  }
}
walk(path.join(__dirname, '../src'));
walk(path.join(__dirname, '../tests'));
walk(path.join(__dirname, '../../frontend/js'));
console.log('Sintaxis JavaScript verificada.');
