const fs = require('fs');
const path = require('path');

const dir = path.resolve('THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template');
const templates = fs.readdirSync(dir);
const dupesFound = [];

for (const t of templates) {
  const p = path.join(dir, t, 'preview.html');
  const p2 = path.join(dir, t, 'index.html');
  const fileToCheck = fs.existsSync(p) ? p : (fs.existsSync(p2) ? p2 : null);
  if (!fileToCheck) continue;

  const content = fs.readFileSync(fileToCheck, 'utf8');
  // Match outer text-box-component nodes
  const regex = /<div\s+[^>]*data-node-id="([^"]+)"[^>]*class="[^"]*text-box-component[^"]*"/g;
  let m;
  const ids = {};
  while ((m = regex.exec(content)) !== null) {
    const id = m[1];
    ids[id] = (ids[id] || 0) + 1;
  }
  const dupes = Object.entries(ids).filter(([id, cnt]) => cnt > 1);
  if (dupes.length > 0) {
    dupesFound.push({ file: path.relative(dir, fileToCheck), dupes });
  }
}

console.log('Total templates with duplicate outer text-box nodes:', dupesFound.length);
dupesFound.forEach(d => console.log(d.file, d.dupes));
