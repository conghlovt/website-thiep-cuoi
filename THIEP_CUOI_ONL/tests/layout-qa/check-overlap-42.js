const fs = require('fs');
const html = fs.readFileSync('d:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html', 'utf8');

const matches = html.match(/<div[^>]*114\.067[^>]*>[\s\S]*?<\/div>(?=\s*<div\s+data-node-id)/g) || [];
console.log('Matches with 114.067:', matches.length);
matches.forEach((m, i) => {
  console.log(`--- Match ${i} ---`);
  console.log(m.slice(0, 300));
});
