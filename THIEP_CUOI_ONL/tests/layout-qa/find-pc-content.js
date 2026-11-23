const fs = require('fs');
const path = require('path');

const cssDir = 'd:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/_next/static/css';
const files = fs.readdirSync(cssDir).filter(f => f.endsWith('.css'));

for (const file of files) {
  const css = fs.readFileSync(path.join(cssDir, file), 'utf8');
  if (css.includes('pc-content') || css.includes('root-page-container') || css.includes('pc-container')) {
    console.log(`Found in ${file}`);
    const matches = css.match(/(?:\.pc-content|\.pc-container|#root-page-container)[^{]*\{[^}]*\}/g) || [];
    console.log(matches.slice(0, 5));
  }
}
