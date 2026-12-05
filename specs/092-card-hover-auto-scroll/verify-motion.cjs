const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { connect } = require('./browser.cjs');
(async () => {
  const b = await connect(); const report = { sequences: [] };
  try {
    await b.viewport(1440);
    for (const [name, reduced, leave] of [['normal', false, false], ['reduced', true, false], ['return', false, true]]) {
      await b.send('Emulation.setTouchEmulationEnabled', { enabled: false });
      await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduced ? 'reduce' : 'no-preference' }] });
      await b.leave(); await b.navigate('/mau-thiep'); await b.hover('[data-card-preview]');
      await b.until(`!!document.querySelector('.card-interior-viewport[data-ready="true"]')`); await b.wait(250);
      const directory = path.join(__dirname, 'motion-cdp', name); fs.mkdirSync(directory, { recursive: true });
      const box = await b.run(`(()=>{const r=document.querySelector('[data-card-preview]').getBoundingClientRect();return{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()`);
      const frames = [], start = Date.now();
      for (let index = 0; index < 9; index++) {
        if (index === 1 && leave) await b.leave();
        const wait = start + index * 120 - Date.now(); if (wait > 0) await b.wait(wait);
        const shot = await b.send('Page.captureScreenshot', { format: 'png', clip: box, captureBeyondViewport: true });
        const file = `${index}.png`; fs.writeFileSync(path.join(directory, file), Buffer.from(shot.data, 'base64'));
        const state = await b.run(`(()=>{const c=document.querySelector('[data-card-preview]'),f=c.querySelector('iframe'),r=f?.contentDocument?.querySelector('[data-interior-scroll-root]'),b=c.getBoundingClientRect();return{phase:c.dataset.cardPreview,top:r?.scrollTop??null,frames:document.querySelectorAll('[data-card-preview-frame]').length,rect:{x:b.x,y:b.y,w:b.width,h:b.height}}})()`);
        frames.push({ file, elapsed: Date.now() - start, ...state });
      }
      if (reduced) assert(frames.every(frame => Math.abs(frame.top - frames[0].top) <= 1));
      else if (!leave) assert(frames.at(-1).top > frames[0].top + 20);
      else assert.equal(frames.at(-1).frames, 0);
      assert(frames.every(frame => Object.keys(frame.rect).every(key => Math.abs(frame.rect[key] - frames[0].rect[key]) <= 1)));
      report.sequences.push({ name, reduced, leave, frames });
    }
    report.status = 'passed';
  } finally {
    fs.writeFileSync(path.join(__dirname, 'motion-cdp-report.json'), JSON.stringify(report, null, 2)); await b.close();
  }
  console.log(JSON.stringify({ status: report.status, sequences: report.sequences.map(s => ({ name: s.name, frames: s.frames.length })) }));
})().catch(error => { console.error(error); process.exitCode = 1; });
