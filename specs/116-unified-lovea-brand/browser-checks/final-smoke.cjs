process.env.QA_BROWSER = 'edge';
process.env.QA_ORIGIN = 'http://localhost:5185';
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
let browser;
const checks = [];
const check = (name, passed, evidence) => { checks.push({ name, passed: !!passed, evidence }); if (!passed) console.log('FAIL', name, JSON.stringify(evidence)); };
(async () => {
  try {
    browser = await connect();
    await browser.viewport(500, 900);
    await browser.navigate('/legacy/cinelove/cinelove.me/template/thiep-cuoi-122.html?guest=LegacyBrandQA#recipient', '!!document.getElementById("lovea-source-template")');
    const legacy = await browser.run(`({path:location.pathname,query:location.search,hash:location.hash,title:document.title,closed:document.documentElement.hasAttribute('data-v5-pending')})`);
    check('Saved native detail bookmark reaches the canonical Lovea preview', legacy.path === '/templates/lovea/thiep-cuoi-122/preview.html' && legacy.title.includes('Lovea'), legacy);
    check('Saved detail preserves guest query, fragment and unopened cover', legacy.query === '?guest=LegacyBrandQA' && legacy.hash === '#recipient' && legacy.closed, legacy);
    await browser.navigate('/templates/lovea/thiep-cuoi-122.html?guest=BrandQA#recipient', '!!document.getElementById("lovea-source-template")');
    await browser.wait(750);
    const detail = await browser.run(`({title:document.title,site:document.querySelector('meta[property="og:site_name"]')?.content,icon:document.querySelector('link[rel="icon"]')?.getAttribute('href'),oldBrand:/cinelove|chungdoi/i.test(document.title+' '+document.body.innerText),closed:document.documentElement.hasAttribute('data-v5-pending')})`);
    check('Canonical detail has Lovea title, metadata and real favicon', detail.title.includes('Lovea') && detail.site === 'Lovea' && detail.icon === '/media/lovea/lovea-mark.svg' && !detail.oldBrand, detail);
    check('Canonical detail still waits for viewer opening', detail.closed);
    await browser.shot('final-canonical-detail');
    await browser.run(`document.querySelector('[data-v5-open],[data-cl-collection-cover] button,[data-cl-entry-cover] button').focus()`);
    await browser.press(' ', 'Space', 32);
    await browser.until(`!document.documentElement.hasAttribute('data-v5-pending')`, 18000);
    check('Space opens canonical detail into visible content', await browser.run(`Number(getComputedStyle(document.body).opacity)===1&&location.search.includes('guest=BrandQA')&&location.hash==='#recipient'`));

    await browser.viewport(1440, 960);
    await browser.navigate('/editor-template/thiep-cuoi-122', '!!document.querySelector(".editor-toolbar")');
    await browser.until(`document.querySelector('iframe')?.style.opacity==='1'`, 25000);
    await browser.run(`[...document.querySelectorAll('.editor-toolbar-actions button')].find(n=>n.textContent==='Xem trước').click()`);
    await browser.until(`document.querySelector('.editor-preview-modal iframe')?.style.opacity==='1'`, 25000);
    await browser.wait(1100);
    const preview = await browser.run(`(()=>{const f=document.querySelector('.editor-preview-modal iframe'),m=document.querySelector('.editor-preview-modal'),d=f.contentDocument;return{frameOpacity:Number(getComputedStyle(f).opacity),modalOpacity:Number(getComputedStyle(m).opacity),bodyOpacity:Number(d.defaultView.getComputedStyle(d.body).opacity),title:d.title,fonts:d.fonts.status}})()`);
    check('Settled preview has no leftover opacity after entrance', preview.frameOpacity === 1 && preview.modalOpacity === 1 && preview.bodyOpacity === 1 && preview.fonts === 'loaded', preview);
    check('Editor iframe metadata uses Lovea', preview.title.includes('Lovea') && !/cinelove|chungdoi/i.test(preview.title));
    await browser.shot('final-settled-preview');

    process.env.QA_ORIGIN = 'http://localhost:5184';
    await browser.navigate('/admin/settings/general', '!!document.querySelector("form")');
    await browser.run(`[...document.querySelectorAll('button')].find(n=>n.textContent.trim()==='Sáng')?.click()`);
    await browser.wait(250);
    const logo = await browser.run(`(async()=>{const n=document.querySelector('img[src="/lovea-mark.svg"]');if(n)await n.decode();return !!n&&n.naturalWidth>0&&document.title.includes('Lovea')&&!/cinelove|chungdoi/i.test(document.body.innerText)})()`);
    check('Admin uses the shared Lovea SVG logo and title', logo);
    await browser.shot('final-admin-desktop');
    await browser.viewport(390, 844, true);
    await browser.wait(150);
    await browser.run(`document.querySelector('button[aria-label*="menu"]')?.click()`);
    await browser.wait(200);
    check('Lovea admin navigation fits mobile', await browser.run(`document.documentElement.scrollWidth<=innerWidth+1`));
    await browser.shot('final-admin-mobile');
  } catch (error) {
    check('Scenario completes', false, error.message);
    if (browser) await browser.shot('final-smoke-failure');
  } finally {
    if (browser) { check('No browser runtime error', browser.exceptions.length === 0, browser.exceptions.map(error => error.exception?.description || error.text)); await browser.close(); }
    fs.writeFileSync(path.join(__dirname, 'final-smoke.json'), JSON.stringify({ passed: checks.filter(check => check.passed).length, total: checks.length, checks }, null, 2));
    console.log(JSON.stringify({ passed: checks.filter(check => check.passed).length, total: checks.length }));
    if (checks.some(check => !check.passed)) process.exitCode = 1;
  }
})();
