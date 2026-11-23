const fs = require('fs');

function checkFile(p) {
  if (!fs.existsSync(p)) return;
  const c = fs.readFileSync(p, 'utf8');
  const matches = c.match(/data-node-id="([^"]+)"/g) || [];
  const counts = {};
  for (const m of matches) {
    const id = m.match(/data-node-id="([^"]+)"/)[1];
    counts[id] = (counts[id] || 0) + 1;
  }
  const dupes = Object.entries(counts).filter(([id, cnt]) => cnt > 2); // outer + inner child is normal (2), > 2 is duplicate!
  console.log(p, 'Dupe IDs (>2):', dupes);
}

checkFile('THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/index.html');
checkFile('THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html');
