// Rebuild the read-only card assets from real local invitation documents.
// Usage from workspace root: node specs/092-card-hover-auto-scroll/capture-strips.cjs [slug ...]
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { connect } = require('./browser.cjs');
const project = path.resolve(__dirname, '../../THIEP_CUOI_ONL/fe/web');
const directory = path.join(project, 'public/images/card-interiors');
const manifestPath = path.join(project, 'src/components/common/card-preview/interior-strips.json');
const evidencePath = path.join(__dirname, 'strip-provenance.json');
const catalog = JSON.parse(fs.readFileSync(path.join(project, 'src/services/fullTemplateCatalog.json'), 'utf8'));
const requested = process.argv.slice(2);
const rows = catalog.filter(row => !requested.length || requested.includes(row.originalSlug));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const previous = file => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const manifest = previous(manifestPath), evidence = previous(evidencePath);
(async () => {
  const b = await connect();
  try {
    await b.viewport(500, 1000);
    await b.send('Network.enable');
    await b.send('Network.setBlockedURLs', { urls: ['*.mp3', '*.mp4', '*.wav', '*.ogg', '*.m4a'] });
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    let completed = 0;
    for (const row of rows) {
      const slug = row.originalSlug;
      const original = path.join(project, 'public', new URL(row.demoUrl, 'http://localhost').pathname.replace(/^\//, ''));
      const sourceSha256 = hash(fs.readFileSync(original));
      if (!requested.length && evidence[slug]?.version === 2 && evidence[slug].sourceSha256 === sourceSha256) { completed++; continue; }
      await b.navigate(row.demoUrl, `document.readyState==='complete' && !!document.querySelector('#root-page-container,[data-autoscroll-root],.node')`);
      await b.run(`(async()=>{
        const runtime=await import('/src/features/invitation/templateDomSync.ts');
        runtime.cleanTemplateWatermarks(document);runtime.dismissFullscreenOpeningImmediately(document);
        document.querySelectorAll('[data-v5-cover],.v5-replay,[data-v5-replay]').forEach(e=>e.remove());
        delete document.documentElement.dataset.v5Pending;
        document.querySelectorAll('[inert]').forEach(e=>e.inert=false);
        document.querySelectorAll('#root-page-container,[data-video-preload="true"]').forEach(e=>{for(const [k,v] of [['display','block'],['visibility','visible'],['filter','none']])e.style.setProperty(k,v,'important')});
        runtime.setupCineLoveCinematicReveals(document,false,${JSON.stringify(slug)},true);
        const root=window.__captureRoot=runtime.getTemplateScrollRoot(document);
        root.style.setProperty('overflow-y','auto','important');root.style.setProperty('scroll-behavior','auto','important');
        root.style.setProperty('scroll-snap-type','none','important');root.style.setProperty('overflow-anchor','none','important');
        root.scrollTop=0;
        const top=root.getBoundingClientRect().top,envelopes=[...document.querySelectorAll('.animated-envelope-component,.envelope-container')];
        window.__captureStart=Math.max(0,...envelopes.map(e=>{const r=e.getBoundingClientRect();return r.top<top+root.clientHeight*2?r.bottom-top:0}));
        const hints=[...document.querySelectorAll('.text-box-component,p,span')].filter(e=>/^chạm để mở thiệp[.!…]*$/iu.test(e.textContent.trim()));
        for(const e of hints){const r=e.getBoundingClientRect();if(r.top<top+root.clientHeight*2)window.__captureStart=Math.max(window.__captureStart,r.bottom-top)}
        hints.forEach(e=>e.remove());
        if(window.__captureStart)window.__captureStart+=16;
        envelopes.forEach(e=>e.remove());
        document.querySelectorAll('audio,video').forEach(e=>{e.muted=true;e.pause();e.preload='none'});
        document.querySelectorAll('img').forEach(e=>e.loading='eager');
        const style=document.createElement('style');style.textContent='*{animation:none!important;transition:none!important;caret-color:transparent!important}::-webkit-scrollbar{display:none!important}.audio-toggle,.v5-replay,[data-v5-replay]{display:none!important}';document.head.append(style);
        await document.fonts.ready;
        for(let y=0;y<root.scrollHeight;y+=850){root.scrollTop=y;await new Promise(r=>setTimeout(r,16))}
        await Promise.race([Promise.all([...document.images].map(e=>e.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,4500))]);
        root.scrollTop=window.__captureStart;
      })()`);
      await b.wait(100);
      const state = await b.run(`(()=>{const r=window.__captureRoot;return{start:Math.min(window.__captureStart,r.scrollHeight-r.clientHeight),height:r.scrollHeight-Math.min(window.__captureStart,r.scrollHeight-r.clientHeight),viewport:r.clientHeight,rootTop:r.getBoundingClientRect().top,rootWidth:r.clientWidth,text:document.body.innerText.length,images:document.images.length,failedImages:[...document.images].filter(e=>!e.naturalWidth&&e.getBoundingClientRect().width>0).map(e=>e.currentSrc||e.src)}})()`);
      assert(Math.abs(state.rootTop) <= 1 && state.rootWidth === 500 && state.viewport === 1000, `Unexpected geometry ${slug}: ${JSON.stringify(state)}`);
      assert(state.height > 1000 && state.text > 80, `Not a full invitation: ${slug}`);
      const out = path.join(directory, slug); fs.mkdirSync(out, { recursive: true });
      const strips = [];
      for (let offset = 0, index = 0; offset < state.height; offset += 1000, index++) {
        const height = Math.min(1000, state.height - offset);
        const cropTop = await b.run(`(()=>{const r=window.__captureRoot;const target=${state.start + offset};r.scrollTop=target;return target-r.scrollTop})()`);
        await b.wait(34);
        const screenshot = await b.send('Page.captureScreenshot', { format: 'webp', quality: 86, captureBeyondViewport: false, clip: { x: 0, y: cropTop, width: 500, height, scale: 1 } });
        const bytes = Buffer.from(screenshot.data, 'base64');
        fs.writeFileSync(path.join(out, `${index}.webp`), bytes);
        strips.push({ index, height, bytes: bytes.length, sha256: hash(bytes) });
      }
      manifest[slug] = { height: state.height, count: strips.length, revision: hash(strips.map(s => s.sha256).join('')).slice(0, 12) };
      evidence[slug] = { version: 2, demoUrl: row.demoUrl, sourceSha256, width: 500, stripHeight: 1000, ...state, strips, capturedAt: new Date().toISOString() };
      fs.writeFileSync(manifestPath, JSON.stringify(manifest));
      fs.writeFileSync(evidencePath, JSON.stringify(evidence, null, 2));
      console.log(`${++completed}/${rows.length} ${slug}: ${strips.length} strips, ${Math.round(strips.reduce((a,s)=>a+s.bytes,0)/1024)}KB, failed images ${state.failedImages.length}`);
    }
  } finally { await b.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
