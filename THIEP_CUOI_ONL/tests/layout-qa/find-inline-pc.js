const fs = require('fs');
const html = fs.readFileSync('d:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html', 'utf8');

const matches = html.match(/<div[^>]*class="[^"]*pc-content[^"]*"[^>]*>/g);
console.log('pc-content match:', matches);

const containerMatches = html.match(/<div[^>]*class="[^"]*pc-container[^"]*"[^>]*>/g);
console.log('pc-container match:', containerMatches);

const rootMatches = html.match(/<div[^>]*id="root-page-container"[^>]*>/g);
console.log('root-page-container match:', rootMatches);
