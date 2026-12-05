const fs = require('node:fs');
const { connect } = require('./browser.cjs');
(async () => {
  const browser = await connect();
  const rows = [];
  try {
    for (const width of [1440, 390]) {
      await browser.viewport(width, 900, width < 600);
      for (const route of ['/ve-lovea', '/', '/mau-thiep', '/bang-gia', '/ho-tro', '/dang-nhap']) {
        await browser.navigate(route, '!!document.querySelector(".lovea-header") && !!document.querySelector("#lovea-main").firstElementChild');
        rows.push(await browser.run(`(() => {
          const node = document.querySelector('.lovea-header');
          const inner = node.querySelector('.lovea-header-inner');
          const nav = node.querySelector('.lovea-desktop-nav');
          const link = nav.querySelector('a');
          const brand = node.querySelector('.lovea-brand');
          return {route:location.pathname,width:innerWidth,reference:node.classList.contains('lovea-reference-header'),headerHeight:inner.getBoundingClientRect().height,innerWidth:inner.getBoundingClientRect().width,brandSize:getComputedStyle(brand).fontSize,navSize:getComputedStyle(link).fontSize,navDisplay:getComputedStyle(nav).display,navPosition:getComputedStyle(nav).position};
        })()`));
        await browser.shot(`before-${route.replaceAll('/', '') || 'home'}-${width}`);
      }
    }
    fs.writeFileSync(__dirname + '/baseline.json', JSON.stringify(rows, null, 2));
    console.log(JSON.stringify(rows));
  } finally { await browser.close(); }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
