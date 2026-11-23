const fs = require('fs');

const cssFile = 'd:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/_next/static/css/257d145bf11f2697.dpl_dpl_DJsKTpw2ULHsPibF8dUHQVBgUofk.css';
if (fs.existsSync(cssFile)) {
  const css = fs.readFileSync(cssFile, 'utf8');
  console.log('CSS length:', css.length);
  const pcMatches = css.match(/\.(pc-container|pc-content|root-page-container)[^{]*\{[^}]*\}/g) || [];
  console.log('Matches:', pcMatches);
}
