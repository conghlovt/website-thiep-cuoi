const fs = require('fs');
const path = require('path');

const cssDir = 'd:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/chungdoi/chungdoi.com/_next/static/css';
if (fs.existsSync(cssDir)) {
  const files = fs.readdirSync(cssDir).filter(f => f.endsWith('.css'));
  console.log('ChungDoi CSS files:', files.length);
  for (const file of files) {
    const css = fs.readFileSync(path.join(cssDir, file), 'utf8');
    const maxW = css.match(/max-w-[a-z0-9]+/g) || [];
    const containers = css.match(/\.(container|max-w|w-full)[^{]*\{[^}]*\}/g) || [];
    if (containers.length > 0) {
      console.log(`Found containers in ${file}:`, containers.slice(0, 3));
    }
  }
}
