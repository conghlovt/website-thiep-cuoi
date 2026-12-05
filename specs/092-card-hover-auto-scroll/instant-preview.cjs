const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
const report = { checks: [], latency: [], geometry: [], continuity: [], templates: [], screenshots: [] };
const check = (name, condition) => { assert(condition, name); report.checks.push(name); };
const card = '[data-card-preview]';
const position = `(c=document)=>{const t=c.querySelector('.card-interior-strip-track');if(!t)return null;const m=new DOMMatrixReadOnly(t.style.transform);const indices=[...t.querySelectorAll('[data-card-preview-strip]')].map(e=>+e.dataset.cardPreviewStrip);return indices.length?Math.min(...indices)*1000*m.m22-m.m42:null}`;
const ready = selector => `!!document.querySelector(${JSON.stringify(selector)})?.querySelector('.card-interior-viewport[data-ready="true"]')`;
(async () => {
  const b = await connect();
  const shot = async name => { await b.shot(name); report.screenshots.push('evidence/' + name + '.png'); };
  const idle = () => b.until(`!document.querySelector('.card-interior-viewport')`);
  const read = selector => b.run(`(${position})(document.querySelector(${JSON.stringify(selector)}))`);
  const bounds = selector => b.run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});return [e,...e.querySelectorAll('.lovea-tier-badge,[data-card-preview-badges]')].map(e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]})})()`);
  const geometry = async (name, selector, before) => {
    const after = await bounds(selector), delta = Math.max(...before.flat().map((n,i)=>Math.abs(n-after.flat()[i])));
    report.geometry.push({name,delta});check(name,delta<=1);
  };
  const measure = async (name, selector, duration = 800) => {
    await b.run(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});window.__timing={samples:[]};e.addEventListener('pointerenter',()=>{const result=window.__timing;result.enter=performance.now();function sample(now){const p=(${position})(e);const r=e.querySelector('.card-interior-viewport[data-ready="true"]');if(r&&!result.ready)result.ready=now;if(p>1&&!result.move)result.move=now;result.samples.push({at:now-result.enter,position:p});if(now-result.enter<${duration})requestAnimationFrame(sample)}requestAnimationFrame(sample)},{once:true})})()`);
    await b.hover(selector); await b.wait(duration + 100);
    const result = await b.run(`(()=>{const r=window.__timing;return{readyMs:r.ready-r.enter,movementMs:r.move-r.enter,samples:r.samples}})()`);
    report.latency.push({name,...result});
    check(name + ': first visible movement below 100ms', result.movementMs >= 0 && result.movementMs < 100);
    return result;
  };
  try {
    await b.viewport(1440); await b.navigate('/mau-thiep'); await b.wait(400);
    check('Idle cards prepare images but do not mount documents or moving tracks', await b.run(`!document.querySelector('.card-interior-viewport,iframe')&&performance.getEntriesByType('resource').some(r=>r.name.includes('/images/card-interiors/'))`));
    await b.run(`document.querySelector('${card}').scrollIntoView({block:'center',behavior:'instant'})`);await b.wait(100);
    const first = await bounds(card);
    await measure('Desktop prepared hover', card, 2200);
    await geometry('Catalog card and badge fixed', card, first);
    check('At most three decoded strips and no iframe', await b.run(`document.querySelectorAll('[data-card-preview-strip]').length<=3&&!document.querySelector('iframe')&&[...document.querySelectorAll('[data-card-preview-strip]')].every(e=>e.naturalWidth===500)`));
    await shot('instant-desktop');
    // Allow enough travel to cross the 1000px source boundary; collect actual rendered samples.
    await b.run(`window.__boundary=[];window.__collect=true;function capture(now){if(!window.__collect)return;window.__boundary.push({at:now,p:(${position})(),base:Math.min(...[...document.querySelectorAll('[data-card-preview-strip]')].map(e=>+e.dataset.cardPreviewStrip)),images:document.querySelectorAll('[data-card-preview-strip]').length});requestAnimationFrame(capture)}requestAnimationFrame(capture)`);
    await b.wait(6500); await b.run('window.__collect=false');
    const samples = await b.run('window.__boundary');
    const deltas = samples.slice(1).map((v,i)=>({dt:v.at-samples[i].at,dp:v.p-samples[i].p}));
    report.continuity.push({name:'Source strip boundary',samples, maxDelta:Math.max(...deltas.map(d=>d.dp)), negativeDeltas:deltas.filter(d=>d.dp<-.5).length, lateFrames:deltas.filter(d=>d.dt>34).length, intervals:deltas.length});
    check('Crosses strip boundary without reset or duplicated animation loops', samples.some(s=>s.base>=1)&&deltas.every(d=>d.dp>=-.5&&d.dp<=Math.min(d.dt,40)*.065+1.5)&&samples.every(s=>s.images<=3));
    await shot('instant-boundary');
    const second = '.lovea-catalog-card:nth-child(2) [data-card-preview]';
    await measure('Prepared card switch', second);
    check('Only target runs after switch', await b.run(`document.querySelectorAll('.card-interior-viewport').length===1&&document.querySelector(${JSON.stringify(second)}).dataset.cardPreview==='active'`));
    await b.leave(); await b.wait(50); check('Leave enters return', await b.run(`!!document.querySelector('[data-card-preview="returning"]')`)); await idle();
    await b.hover(card);await b.until(ready(card));await b.press('Escape','Escape',27);await idle();
    check('Escape restores trigger focus',await b.run(`document.activeElement.classList.contains('card-preview-trigger')`));
    await b.press('Enter','Enter',13);await b.until(ready(card));check('Keyboard Enter starts interior preview',true);
    await b.press(' ','Space',32);await idle();check('Keyboard Space stops preview',true);
    await b.press('Enter','Enter',13);await b.until(ready(card));
    await b.run(`document.querySelector('.card-preview-information').click()`);await b.until(`!!document.querySelector('[role="dialog"]')`);
    check('Information opens existing details',await b.run(`location.pathname==='/mau-thiep'&&document.querySelector('[role="dialog"]').getAttribute('aria-label').includes('Chi')`));
    await b.press('Escape','Escape',27);await b.until(`!document.querySelector('[role="dialog"]')`);

    await b.leave();await b.navigate('/mau-thiep/cinelove');await b.wait(400);
    await b.run(`document.querySelector('${card}').scrollIntoView({block:'center',behavior:'instant'})`);await b.wait(100);
    const legacy = await bounds(card);await b.hover(card);await b.until(ready(card));await b.wait(500);
    await geometry('Collection card and statistics fixed',card,legacy);await shot('instant-collection');await b.leave();await idle();
    await b.navigate('/');await b.run(`document.querySelector('#bo-suu-tap').scrollIntoView({block:'start',behavior:'instant'})`);await b.wait(400);
    const home = await b.run(`(()=>{const e=[...document.querySelectorAll('#bo-suu-tap [data-card-preview]')].find(e=>{const r=e.getBoundingClientRect();return r.left>10&&r.right<innerWidth-10&&r.top>80&&r.top<innerHeight-150});e.dataset.qaTarget='instant';return '[data-qa-target="instant"]'})()`);
    await measure('Prepared home rail hover',home);const homeBox=await bounds(home);await b.wait(300);await geometry('Home card and badge fixed',home,homeBox);
    check('Both home rails pause',await b.run(`[...document.querySelectorAll('.lovea-wall-track')].every(e=>getComputedStyle(e).animationPlayState==='paused')`));await shot('instant-home');await b.leave();await idle();

    await b.send('Emulation.setTouchEmulationEnabled',{enabled:true});
    for(const width of [390,820]){
      await b.viewport(width,1000,true);await b.navigate('/mau-thiep');await b.touch('.card-preview-trigger');await b.until(ready(card));
      check(`${width}px: tap previews without navigation`,await b.run(`location.pathname==='/mau-thiep'&&document.querySelectorAll('.card-interior-viewport').length===1`));
      check(`${width}px: 44px action targets`,await b.run(`[...document.querySelectorAll('[data-card-preview="active"] .card-preview-actions button')].filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().height>=43.5)`));
      await shot('instant-touch-'+width);await b.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:3,y:100}]});await b.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await idle();
    }
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await b.viewport(390,1000,true);await b.navigate('/mau-thiep');await b.touch('.card-preview-trigger');await b.until(ready(card));
    const still=await read(card);await b.wait(500);check('Reduced motion is stationary',Math.abs((await read(card))-still)<.5);
    await b.run(`document.querySelector('.card-preview-manual-step').click()`);await b.wait(100);check('Reduced motion manual step works',await read(card)>still+100);await shot('instant-reduced');
    for(let i=0;i<22;i++){await b.run(`document.querySelector('.card-preview-manual-step').click()`);await b.wait(50)}
    check('Manual stepping reaches lower original document sections with bounded DOM',await b.run(`document.querySelectorAll('[data-card-preview-strip]').length<=3&&Math.min(...[...document.querySelectorAll('[data-card-preview-strip]')].map(e=>+e.dataset.cardPreviewStrip))>=5`));await shot('instant-bottom');
    await b.navigate('/ho-tro',`!!document.querySelector('main')`);await idle();check('Route unmount cleanup',true);

    // Verify rendered behavior for every catalog entry, not just the capture files.
    await b.send('Emulation.setTouchEmulationEnabled',{enabled:false});await b.viewport(1440);
    await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    for(let page=1;page<=9;page++){
      await b.leave();await b.navigate('/mau-thiep?page='+page);
      const ids=await b.run(`[...document.querySelectorAll('.lovea-catalog-grid [data-card-preview]')].map(e=>e.dataset.templateId)`);
      for(const id of ids){
        const selector=`[data-card-preview][data-template-id="${id}"]`;
        await b.hover(selector);await b.until(ready(selector));const start=await read(selector);await b.wait(120);const end=await read(selector);
        const data=await b.run(`(()=>{const c=document.querySelector(${JSON.stringify(selector)}),p=c.querySelector('[data-card-preview-document]');return{slug:p.dataset.cardPreviewDocument,height:+p.dataset.documentHeight,images:[...p.querySelectorAll('img')].map(i=>({src:i.src,loaded:i.complete&&i.naturalWidth===500})),instances:document.querySelectorAll('.card-interior-viewport').length}})()`);
        assert(data.images.length>0&&data.images.every(i=>i.loaded&&i.src.includes('/'+data.slug+'/'))&&data.height>1000&&end>start+1&&data.instances===1,id);
        report.templates.push({id,page,...data,delta:end-start});await b.leave();await idle();
      }
      console.log('Verified',report.templates.length,'instant previews');
    }
    check('All 157 template cards show matching captured interior and scroll',new Set(report.templates.map(t=>t.id)).size===157);
    check('Zero browser JavaScript exceptions',b.exceptions.length===0);report.status='passed';
  } finally {
    report.exceptions=b.exceptions;
    fs.writeFileSync(path.join(__dirname,'instant-preview-report.json'),JSON.stringify(report,null,2));
    if(report.status!=='passed'){
      report.failureState=await b.run(`({url:location.href,active:[...document.querySelectorAll('[data-card-preview]:not([data-card-preview="idle"])')].map(e=>({id:e.dataset.templateId,phase:e.dataset.cardPreview,status:e.querySelector('[role=status]')?.textContent,doc:e.querySelector('[data-card-preview-document]')?.dataset.cardPreviewDocument})),hover:[...document.querySelectorAll('[data-card-preview]:hover')].map(e=>e.dataset.templateId)})`);
      fs.writeFileSync(path.join(__dirname,'instant-preview-report.json'),JSON.stringify(report,null,2));await shot('instant-failure');
    }
    await b.close();
  }
  console.log(JSON.stringify({status:report.status,checks:report.checks.length,templates:report.templates.length,latency:report.latency.map(r=>({name:r.name,ready:r.readyMs,movement:r.movementMs}))}));
})().catch(error=>{console.error(error);process.exitCode=1});
