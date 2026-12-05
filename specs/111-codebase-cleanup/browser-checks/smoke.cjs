const fs = require('node:fs');
const { connect } = require('./browser.cjs');

(async () => {
  const b = await connect();
  const rows = [];
  try {
    for (const width of [390, 1440]) {
      await b.viewport(width, width === 390 ? 844 : 1000, width === 390);
      for (const [name, origin, route] of [
        ['home', 5183, '/'], ['catalog', 5183, '/mau-thiep'], ['login', 5183, '/dang-nhap'], ['about',5183,'/ve-lovea'], ['pricing',5183,'/bang-gia'], ['support',5183,'/ho-tro'], ['guide',5183,'/huong-dan'], ['legal',5183,'/phap-ly'],
        ['admin-overview', 5184, '/admin'], ['admin-templates', 5184, '/admin/templates'],
      ]) {
        await b.run('window.__migrationOldDocument=true');
        await b.send('Page.navigate', { url: 'http://localhost:' + origin + route });
        await b.until('!window.__migrationOldDocument && !!document.querySelector("h1,h2") && document.body.innerText.length>150');
        await b.run('document.fonts.ready');
        await b.wait(650);
        const result = await b.run(`({title:document.title,headings:[...document.querySelectorAll('h1,h2')].map(n=>n.innerText).slice(0,3),overflow:document.documentElement.scrollWidth-innerWidth,brokenVisibleImages:[...document.images].filter(n=>{const r=n.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&r.width>10&&n.complete&&!n.naturalWidth}).length})`);
        rows.push({ name, width, ...result });
        await b.shot(name + '-' + width);
      }
    }
    const result = { rows, count: rows.length, uncaughtExceptions: b.exceptions.length, allPassed: !b.exceptions.length && rows.every(r => r.overflow <= 1 && !r.brokenVisibleImages) };
    fs.writeFileSync(__dirname + '/smoke-'+(process.env.QA_PHASE||'after')+'.json', JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
    if (!result.allPassed) process.exitCode = 1;
  } finally { await b.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
