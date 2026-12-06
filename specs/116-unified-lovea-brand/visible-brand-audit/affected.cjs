process.env.QA_BROWSER = 'edge';
process.env.QA_ORIGIN = 'http://localhost:5183';
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
const before = JSON.parse(fs.readFileSync(path.join(__dirname, 'templates-before.json'), 'utf8'));
const affected = before.templates.filter(template => !template.passed);
const result = { codes: affected.map(template => template.code), checks: [], publicRemainder: [], screenshots: [] };
let browser;
(async () => {
  try {
    browser = await connect();
    // Finish the two deferred mobile assertions in a fresh browser context.
    process.env.QA_ORIGIN = 'http://localhost:5185';
    await browser.viewport(390, 844, true);
    await browser.navigate('/', '!!document.querySelector(".account-menu-trigger")');
    await browser.touch('.account-menu-trigger');
    await browser.until('!!document.querySelector(".account-menu-popover")');
    result.publicRemainder.push({ name: 'Authenticated avatar menu 390', passed: await browser.run('!/cinelove|chungdoi/i.test(document.querySelector(".account-menu-popover").innerText)') });
    result.screenshots.push(await browser.shot('account-menu-final-390'));
    await browser.press('Escape', 'Escape', 27);
    await browser.navigate('/editor-template/thiep-cuoi-122', '!!document.querySelector(".editor-toolbar")');
    await browser.until('document.querySelector("iframe")?.style.opacity === "1"', 25000);
    const editorClean = await browser.run(`(()=>{const d=document.querySelector('iframe').contentDocument;return !/cinelove|chungdoi/i.test(document.body.innerText+d.body.innerText+d.title+[...document.querySelectorAll('input,textarea')].filter(n=>n.getClientRects().length).map(n=>n.value).join(' '))})()`);
    result.publicRemainder.push({ name: 'Editor and its rendered invitation 390', passed: editorClean });
    process.env.QA_ORIGIN = 'http://localhost:5183';
    for (const width of [1440, 390]) {
      await browser.viewport(width, width === 390 ? 844 : 960, width === 390);
      for (const template of affected) {
        await browser.navigate(template.route, '!!document.getElementById("lovea-source-template")');
        const target = await browser.run(`(async()=>{const m=await import('/src/features/invitation/sourceOpening.ts');const selectors=['[data-v5-open]','[data-cl-collection-cover] button','[data-cl-entry-cover] button',...m.LOVEA_OPENING_TRIGGERS.split(',')];for(const selector of selectors){const n=[...document.querySelectorAll(selector.trim())].find(n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&s.display!=='none'&&s.visibility!=='hidden'});if(n){const r=n.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}}}return null})()`);
        if (target) {
          await browser.send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...target });
          await browser.send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...target });
          await browser.wait(1300);
        }
        const openingComplete = await browser.run(`(async()=>{const m=await import('/src/features/invitation/sourceOpening.ts');return new Promise(resolve=>{const timer=setTimeout(()=>{cancel();resolve(false)},18000);const cancel=m.waitForSourceOpeningComplete(document,()=>{clearTimeout(timer);resolve(true)})})})()`);
        const venue = await browser.run(`(()=>{const source=JSON.parse(document.getElementById('lovea-source-template').textContent);const matches=[];for(const [id,node] of Object.entries(source.nodes)){if(!/cinelove/i.test(node.props?.text||''))continue;const n=[...document.querySelectorAll('[data-node-id]')].find(n=>n.dataset.nodeId===id);if(!n||!n.textContent.includes('Lovea'))continue;const r=n.getBoundingClientRect();if(!r.width||!r.height)continue;matches.push(n.textContent);if(matches.length===1)n.scrollIntoView({block:'center',behavior:'instant'});}return {matches,bodyClean:!/cinelove|chungdoi/i.test(document.body.innerText),sourceOriginal:/cinelove/i.test(document.getElementById('lovea-source-template').textContent)}})()`);
        await browser.wait(1800);
        result.checks.push({ name: template.code + '-venue-' + width, passed: openingComplete && venue.bodyClean && venue.sourceOriginal && venue.matches.length > 0, evidence: { ...venue, openingComplete } });
        result.screenshots.push(await browser.shot('fixed-' + template.code + '-' + width));
      }
    }
  } catch (error) { result.checks.push({ name: 'Affected renders complete', passed: false, error: error.message }); }
  finally {
    if (browser) { result.checks.push({ name: 'No runtime exception', passed: !browser.exceptions.length }); await browser.close(); }
    result.passed = result.checks.filter(check => check.passed).length; result.total = result.checks.length;
    fs.writeFileSync(path.join(__dirname, 'affected.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
    if ([...result.checks, ...result.publicRemainder].some(check => !check.passed)) process.exitCode = 1;
  }
})();
