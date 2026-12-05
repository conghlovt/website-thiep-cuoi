const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
(async () => {
  const b = await connect(); const report = {};
  try {
    await b.viewport(390, 1000, true); await b.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    await b.navigate('/'); await b.run(`document.querySelector('#bo-suu-tap').scrollIntoView({block:'start',behavior:'instant'})`);
    const trigger = '#bo-suu-tap [data-copy="0"] .card-preview-trigger';
    await b.touch(trigger); await b.until(`!!document.querySelector('.card-interior-viewport[data-ready="true"]')`);
    const point = await b.run(`(()=>{const c=document.querySelector('${trigger}'),r=c.getBoundingClientRect(),row=c.closest('.lovea-wall-row');return{x:r.x+r.width*.8,y:r.y+90,left:row.scrollLeft,overflow:getComputedStyle(row).overflowX}})()`);
    assert.equal(point.overflow, 'auto');
    await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y }] });
    for (const delta of [20, 50, 90]) {
      await b.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x - delta, y: point.y }] }); await b.wait(30);
    }
    await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await b.until(`!document.querySelector('.card-interior-viewport')`);
    const after = await b.run(`document.querySelector('#bo-suu-tap .lovea-wall-row').scrollLeft`);
    assert(after > point.left + 20);
    assert(await b.run(`location.pathname==='/'`));
    await b.shot('instant-phone-home-pan');
    Object.assign(report, { status: 'passed', before: point.left, after, previewReleasedOnPan: true, routeUnchanged: true });
  } finally { fs.writeFileSync(path.join(__dirname, 'instant-touch-pan-report.json'), JSON.stringify(report, null, 2)); await b.close(); }
  console.log(JSON.stringify(report));
})().catch(error => { console.error(error); process.exitCode = 1; });
