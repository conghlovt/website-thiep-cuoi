const fs = require('fs');
const p = 'THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html';
const content = fs.readFileSync(p, 'utf8');
const regex = /<div\s+[^>]*data-node-id="qwGJp4zhBD"[^>]*class="[^>]*text-box-component[^>]*"[^>]*>[\s\S]*?<\/div>(?=\s*(?:<div\s+data-node-id|<\/div\s*>))/g;
let m;
let idx = 0;
while ((m = regex.exec(content)) !== null) {
  console.log('--- qwGJp4zhBD Occurrence', ++idx, '---');
  console.log(m[0].slice(0, 350));
}
