const fs = require('node:fs');
const { connect } = require('./browser.cjs');
(async () => {
  const browser = await connect();
  const renders = [];
  try {
    for (const width of [390, 1440]) {
      await browser.viewport(width, 900, width < 600);
      await browser.send('Emulation.setTouchEmulationEnabled', { enabled: width < 600 });
      let reference;
      for (const route of ['/ve-lovea', '/', '/mau-thiep', '/dang-nhap']) {
        await browser.navigate(route, '!!document.querySelector(".lovea-header") && !document.querySelector("#lovea-main > [role=status]")');
        const metrics = await browser.run(`(()=>{const h=document.querySelector('.lovea-header'),n=h.querySelector('.lovea-desktop-nav');return{reference:h.classList.contains('lovea-reference-header'),height:h.querySelector('.lovea-header-inner').getBoundingClientRect().height,nav:getComputedStyle(n.querySelector('a')).fontSize,position:getComputedStyle(n).position,brand:getComputedStyle(h.querySelector('.lovea-brand')).fontSize}})()`);
        if (!reference) reference = metrics;
        let popup = true;
        if (width === 390) {
          await browser.touch('.lovea-menu-button');
          await browser.until('!!document.querySelector("#lovea-mobile-menu")');
          popup = await browser.run('document.querySelector("#lovea-mobile-menu").getBoundingClientRect().width===240');
          await browser.press('Escape', 'Escape', 27);
          popup = popup && await browser.run('!document.querySelector("#lovea-mobile-menu") && document.activeElement.classList.contains("lovea-menu-button")');
        }
        renders.push({ route, width, matchesAbout:JSON.stringify(metrics)===JSON.stringify(reference), popup, ...metrics });
      }
    }
    const result = { renders, errors:browser.exceptions, allPassed:renders.every(item=>item.matchesAbout&&item.popup)&&browser.exceptions.length===0 };
    fs.writeFileSync(__dirname+'/edge-results.json',JSON.stringify(result,null,2));
    console.log(JSON.stringify(result));
    if (!result.allPassed) process.exitCode=1;
  } finally { await browser.close(); }
})().catch(error=>{console.error(error.message);process.exitCode=1});
