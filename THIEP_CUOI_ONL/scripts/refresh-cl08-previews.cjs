// Capture the repaired CL08 artwork from its actual runtime. Card previews use live documents.
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
const web = path.resolve(__dirname, '../fe/web');
const slug = 'thiep-cuoi-8';
const route = '/templates/lovea/' + slug + '/preview.html';
const save = (file, data) => fs.writeFileSync(path.join(web, file), Buffer.from(data, 'base64'));
(async () => {
  const b = await connect();
  try {
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await b.viewport(580, 853);
    await b.navigate(route, '!!document.querySelector(".v5-open")');
    await b.run(`Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))`);
    await b.wait(300);
    const cover = await b.send('Page.captureScreenshot', { format: 'jpeg', quality: 94, fromSurface: true });
    save('public/images/covers/v5/L08/preview.jpg', cover.data);
    save('public/images/covers/v5/L08/preview-face-v2.jpg', cover.data);
    const open = async () => {
      await b.until('!!document.querySelector(".v5-open")');
      await b.run(`document.querySelector('.v5-open').focus()`);
      await b.press('Enter', 'Enter', 13);
      await b.until('document.querySelector("[data-v5-cover]").hidden');
      await b.run(`(async()=>{const r=await import('/src/features/invitation/templateDomSync.ts');r.cleanTemplateWatermarks(document);r.setupLoveaCinematicReveals(document,false,'thiep-cuoi-8',true);window.__captureRoot=r.getTemplateScrollRoot(document);document.querySelectorAll('audio,video').forEach(m=>{m.pause();m.muted=true});const style=document.createElement('style');style.textContent='*{animation:none!important;transition:none!important}::-webkit-scrollbar{display:none!important}.audio-toggle,.v5-replay,[data-v5-replay],.guest-ui_btn__XnG2z{display:none!important}';document.head.append(style);await document.fonts.ready;window.__captureRoot.scrollTop=0})()`);
      await b.wait(200);
    };
    for (const width of [390, 1440]) {
      await b.viewport(width, width === 390 ? 844 : 1000, width === 390);
      await b.navigate(route, '!!document.querySelector(".v5-open")');
      await b.shot('cl08-face-repair-cover-' + width);
      await open();
      await b.shot('cl08-face-repair-interior-' + width);
    }
    console.log('CL08 cover refreshed; desktop/mobile opening verified.');
  } finally { await b.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
