const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
const report = { checks: [] };
const check = (name, value) => { assert(value, name); report.checks.push(name); };
(async () => {
  const b = await connect();
  const ready = () => b.until(`!!document.querySelector('.card-interior-viewport[data-ready="true"]')`);
  const idle = () => b.until(`!document.querySelector('[data-card-preview-frame]')`);
  try {
    await b.viewport(1440); await b.navigate('/mau-thiep');
    await b.hover('[data-card-preview]'); await b.leave(); await b.wait(240);
    check('Fly-by does not leave a frame', await b.run(`!document.querySelector('[data-card-preview-frame]')`));
    await b.hover('[data-card-preview]'); await ready();
    const other = await b.send('Target.createTarget', { url: 'about:blank', background: false });
    await b.send('Target.activateTarget', { targetId: other.targetId });
    await b.until(`document.hidden`); await idle();
    check('Actual hidden tab releases frame immediately', true);
    await b.send('Target.closeTarget', { targetId: other.targetId });
    await b.send('Target.activateTarget', { targetId: b.tabId }); await b.until(`!document.hidden`);
    await b.leave(); await b.hover('[data-card-preview]'); await ready();
    await b.navigate('/mau-thiep?q=zzzz-not-found', `!!document.querySelector('.lovea-empty')`);
    check('Filtering/unmount cannot retain active frame', await b.run(`!document.querySelector('[data-card-preview-frame]')`));

    await b.navigate('/mau-thiep'); await b.leave();
    const remove = b.on('Fetch.requestPaused', event => {
      void b.send('Fetch.fulfillRequest', { requestId: event.requestId, responseCode: 404,
        responseHeaders: [{ name: 'Content-Type', value: 'text/html' }, { name: 'Cache-Control', value: 'no-store' }],
        body: Buffer.from('<!doctype html><html><body>Preview not found</body></html>').toString('base64') });
    });
    await b.send('Fetch.enable', { patterns: [{ urlPattern: '*/template/*/preview.html*', requestStage: 'Request' }] });
    await b.hover('[data-card-preview]');
    await b.until(`document.querySelector('.card-preview-status')?.textContent.includes('Chưa')`);
    check('404 keeps the poster and removes invalid browsing document', await b.run(`!document.querySelector('[data-card-preview-frame]')&&getComputedStyle(document.querySelector('[data-card-preview] > img')).opacity==='1'`));
    await b.shot('load-failure');
    await b.send('Fetch.disable'); remove();
    await b.run(`document.querySelector('.card-preview-information').click()`);
    await b.until(`!!document.querySelector('[role=dialog]')`);
    check('Information action still works after preview failure', true);
    await b.press('Escape', 'Escape', 27); await b.until(`!document.querySelector('[role=dialog]')`);
    await b.leave(); await idle(); await b.hover('[data-card-preview]'); await ready();
    check('A fresh interaction retries successfully', true);

    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await b.wait(100);
    const position = await b.run(`document.querySelector('[data-card-preview-frame]').contentDocument.querySelector('[data-interior-scroll-root]').scrollTop`);
    await b.wait(500);
    check('Live reduced-motion change stops forward travel', Math.abs(await b.run(`document.querySelector('[data-card-preview-frame]').contentDocument.querySelector('[data-interior-scroll-root]').scrollTop`) - position) <= 1);
    const content = await b.run(`(()=>{const d=document.querySelector('[data-card-preview-frame]').contentDocument,r=d.querySelector('[data-interior-scroll-root]'),button=document.querySelector('.card-preview-manual-step');for(let n=0;n<200&&r.scrollTop+r.clientHeight<r.scrollHeight-1;n++)button.click();return{top:r.scrollTop,bottom:r.scrollHeight-r.clientHeight,text:d.body.innerText.length,images:d.querySelectorAll('img').length}})()`);
    check('Manual stepping reaches the actual last section', Math.abs(content.top - content.bottom) <= 1);
    report.bottomContent = content; await b.shot('actual-content-bottom');
    await b.leave(); await idle();
    check('No application JavaScript exceptions in edge cases', b.exceptions.length === 0);
    report.status = 'passed';
  } finally {
    report.exceptions = b.exceptions;
    if (report.status !== 'passed') await b.shot('edge-failure');
    fs.writeFileSync(path.join(__dirname, 'edge-report.json'), JSON.stringify(report, null, 2));
    await b.close();
  }
  console.log(JSON.stringify({ status: report.status, checks: report.checks.length }));
})().catch(error => { console.error(error); process.exitCode = 1; });
