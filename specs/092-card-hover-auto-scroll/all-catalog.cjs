const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { connect } = require('./browser.cjs');
const report = { templates: [], failures: [], maxFrames: 0 };
(async () => {
  const b = await connect();
  try {
    await b.viewport(1440);
    const onlyPages = process.env.QA_PAGES?.split(',').map(Number);
    for (const page of onlyPages || [1, 2, 3, 4, 5, 6, 7, 8, 9]) {
      await b.leave(); await b.navigate('/mau-thiep?page=' + page);
      await b.run(`window.__maxFrames=0;window.__frameObserver=new MutationObserver(()=>window.__maxFrames=Math.max(window.__maxFrames,document.querySelectorAll('[data-card-preview-frame]').length));window.__frameObserver.observe(document.body,{childList:true,subtree:true})`);
      const ids = await b.run(`[...document.querySelectorAll('.lovea-catalog-grid [data-card-preview]')].map(e=>e.dataset.templateId)`);
      for (const id of ids) {
        let first;
        const selector = `[data-card-preview][data-template-id="${id}"]`;
        try {
          await b.hover(selector);
          await b.until(`document.querySelector(${JSON.stringify(selector)})?.querySelector('.card-interior-viewport[data-ready="true"]') && document.querySelector(${JSON.stringify(selector)})?.querySelector('iframe')?.contentDocument?.querySelector('[data-interior-scroll-root]')`, 18000);
          first = await b.run(`(()=>{const f=document.querySelector(${JSON.stringify(selector)}).querySelector('iframe'),d=f.contentDocument,r=d.querySelector('[data-interior-scroll-root]');return{top:r.scrollTop,height:r.scrollHeight,client:r.clientHeight,text:d.body.innerText.length,images:d.querySelectorAll('img').length,calendarText:/th.ng|l.ch|Ch. Nh.t|[0-3][0-9][./][01][0-9][./]20[0-9]{2}/i.test(d.body.innerText),albumText:/album|kho.nh kh.c|b. .nh|love story/i.test(d.body.innerText),slug:f.dataset.cardPreviewFrame,source:f.getAttribute('src'),openedCover:!!d.querySelector('[data-v5-cover]:not([hidden])'),muted:[...d.querySelectorAll('audio,video')].every(m=>m.muted&&m.paused)}})()`);
          await b.until(`document.querySelector(${JSON.stringify(selector)}).querySelector('iframe').contentDocument.querySelector('[data-interior-scroll-root]').scrollTop > ${first.top + 1}`, 2500);
          const top = await b.run(`document.querySelector(${JSON.stringify(selector)}).querySelector('iframe').contentDocument.querySelector('[data-interior-scroll-root]').scrollTop`);
          assert(first.source.includes(first.slug), 'Source identity');
          assert(first.height > first.client + 10, 'Scrollable full document');
          assert(first.text > 80, 'Real invitation text');
          assert(top > first.top + 1, 'Forward scroll');
          assert(!first.openedCover && first.muted, 'Read-only muted interior');
          assert.equal(await b.run(`document.querySelectorAll('[data-card-preview-frame]').length`), 1);
          report.templates.push({ id, page, ...first, forwardDelta: top - first.top });
          if (report.templates.length % 10 === 0) console.log(`Verified ${report.templates.length} templates; failures=${report.failures.length}`);
        } catch (error) {
          const state = await b.run(`(()=>{const c=document.querySelector(${JSON.stringify(selector)});return{phase:c?.dataset.cardPreview,status:c?.querySelector('[role=status]')?.textContent,ready:c?.querySelector('[data-ready]')?.dataset.ready}})()`);
          report.failures.push({ id, page, error: String(error), state, metrics: first });
          console.log(JSON.stringify({ failed: id, error: String(error), state }));
        }
        await b.leave();
        await b.until(`document.querySelectorAll('[data-card-preview-frame]').length===0`);
      }
      report.maxFrames = Math.max(report.maxFrames, await b.run('window.__maxFrames'));
      fs.writeFileSync(path.join(__dirname, 'all-catalog-report.json'), JSON.stringify(report, null, 2));
    }
    assert.equal(report.failures.length, 0);
    assert(report.maxFrames <= 1);
    if (!onlyPages) assert.equal(new Set(report.templates.map(t => t.id)).size, 157);
    report.status = 'passed';
  } finally {
    report.exceptions = b.exceptions;
    fs.writeFileSync(path.join(__dirname, 'all-catalog-report.json'), JSON.stringify(report, null, 2));
    await b.close();
  }
  console.log(JSON.stringify({ status: report.status, verified: report.templates.length, failures: report.failures.length, maxFrames: report.maxFrames }));
})().catch(error => { console.error(error); process.exitCode = 1; });
