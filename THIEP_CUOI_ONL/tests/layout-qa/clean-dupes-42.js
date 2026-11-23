const fs = require('fs');
const path = require('path');

const p = path.resolve('THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html');
let content = fs.readFileSync(p, 'utf8');

const dupeIds = ['qwGJp4zhBD', 'kwkIyNdroq', 'nH7HtbJpq4', 'JBgwRLwkbL', 'papp_oyCWW', '8B86R18A1v'];

for (const id of dupeIds) {
  const regex = new RegExp(`(<div\\s+[^>]*data-node-id="${id}"[^>]*class="[^"]*text-box-component[^"]*"[^>]*>[\\s\\S]*?<\\/div>(?=\\s*(?:<div\\s+data-node-id|<\\/div\\s*>)))`, 'g');
  let matchCount = 0;
  content = content.replace(regex, (match) => {
    matchCount++;
    if (matchCount === 2) {
      console.log(`Removed duplicate node ${id}`);
      return '';
    }
    return match;
  });
}

fs.writeFileSync(p, content, 'utf8');
console.log('thiep-cuoi-42/preview.html cleaned successfully!');
