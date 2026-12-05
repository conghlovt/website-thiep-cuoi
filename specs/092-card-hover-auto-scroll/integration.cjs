const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
const report = { checks: [], geometry: [], screenshots: [] };
const check = (name, condition) => { assert(condition, name); report.checks.push(name); };
const card = '[data-card-preview]';
const rootExpr = `document.querySelector('[data-card-preview-frame]')?.contentDocument?.querySelector('[data-interior-scroll-root]')`;
(async () => {
  const b = await connect();
  const shot = async name => { await b.shot(name); report.screenshots.push(name + '.png'); };
  const ready = () => b.until(`document.querySelector('.card-interior-viewport[data-ready="true"]') && ${rootExpr}`);
  const idle = () => b.until(`!document.querySelector('[data-card-preview-frame]')`);
  const geometry = selector => b.run(`(()=>{const c=document.querySelector(${JSON.stringify(selector)});const r=c.getBoundingClientRect();return {windowY:scrollY,card:{x:r.x,y:r.y,w:r.width,h:r.height},badges:[...c.querySelectorAll('.lovea-tier-badge,[data-card-preview-badges]')].map(e=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height}})}})()`);
  const unchanged = (name, before, after) => {
    const values = value => [...Object.values(value.card), ...value.badges.flatMap(badge => Object.values(badge))];
    const a = values(before), z = values(after);
    const delta = Math.max(...a.map((value, i) => Math.abs(value - z[i])));
    report.geometry.push({ name, delta, before, after }); check(name, delta <= 1);
  };
  try {
    await b.viewport(1440); await b.navigate('/mau-thiep');
    check('Idle catalog has no live frame', await b.run(`document.querySelectorAll('[data-card-preview-frame]').length===0`));
    await b.run(`document.querySelector('${card}').scrollIntoView({block:'center',behavior:'instant'})`); await b.wait(100);
    const before = await geometry(card);
    await b.hover(card); await ready();
    check('Real document matches card slug and is larger than window', await b.run(`(()=>{const f=document.querySelector('[data-card-preview-frame]');const d=f.contentDocument,r=d.querySelector('[data-interior-scroll-root]');return f.src.includes(f.dataset.cardPreviewFrame)&&d.body.innerText.length>200&&r.scrollHeight>r.clientHeight+100})()`));
    const top = await b.run(`${rootExpr}.scrollTop`); await b.wait(800);
    check('Preview moves forward after readiness', await b.run(`${rootExpr}.scrollTop`) > top + 20);
    unchanged('Public catalog card and badge remain fixed', before, await geometry(card));
    await shot('catalog-active');
    await b.run(`window.__oldFrame=document.querySelector('[data-card-preview-frame]');window.__maxFrames=1;window.__watch=new MutationObserver(()=>window.__maxFrames=Math.max(window.__maxFrames,document.querySelectorAll('[data-card-preview-frame]').length));window.__watch.observe(document.body,{childList:true,subtree:true})`);
    const selectorB = '.lovea-catalog-card:nth-child(2) [data-card-preview]';
    await b.hover(selectorB); await ready();
    await b.until(`document.querySelector('${selectorB} [data-card-preview-frame]')?.closest('[data-card-preview]')?.dataset.cardPreview==='active'`);
    check('Switch releases old browsing context before successor', await b.run(`!window.__oldFrame.isConnected&&window.__maxFrames===1`));
    await b.leave(); await b.wait(40);
    check('Leave enters a bounded returning state', await b.run(`!!document.querySelector('[data-card-preview="returning"]')`));
    await idle(); check('Leave removes the frame', true);
    await b.hover(card); await ready();
    await b.press('Escape', 'Escape', 27); await idle();
    check('Escape stops and restores focus to trigger', await b.run(`document.activeElement.classList.contains('card-preview-trigger')`));
    await b.press('Enter', 'Enter', 13); await ready();
    check('Enter starts preview without leaving catalog', await b.run(`location.pathname==='/mau-thiep'`));
    await b.run(`document.querySelector('.card-preview-information').click()`);
    await b.until(`!!document.querySelector('[role="dialog"]')`);
    check('Information action opens existing template details', await b.run(`document.querySelector('[role="dialog"]').getAttribute('aria-label').includes('Chi')&&location.pathname==='/mau-thiep'`));
    await b.press('Escape', 'Escape', 27); await b.until(`!document.querySelector('[role="dialog"]')`);
    await b.navigate('/mau-thiep/cinelove');
    await b.run(`document.querySelector('${card}').scrollIntoView({block:'center',behavior:'instant'})`); await b.wait(100);
    const legacyBefore = await geometry(card);
    await b.hover(card); await ready(); await b.wait(500);
    unchanged('Collection card and all statistics badges remain fixed', legacyBefore, await geometry(card));
    check('Collection uses same single preview runner', await b.run(`document.querySelectorAll('[data-card-preview-frame]').length===1&&document.querySelectorAll('[data-card-preview-badges]').length>0`));
    await shot('collection-active');
    await b.run(`window.__offscreenFrame=document.querySelector('[data-card-preview-frame]');window.scrollTo({top:document.body.scrollHeight,behavior:'instant'})`);
    await b.until(`!window.__offscreenFrame.isConnected`);
    check('Offscreen card releases frame', true);
    await b.leave(); await idle();

    await b.navigate('/');
    await b.run(`document.querySelector('#bo-suu-tap').scrollIntoView({block:'start',behavior:'instant'})`); await b.wait(250);
    const visibleCard = await b.run(`(()=>{const a=[...document.querySelectorAll('#bo-suu-tap [data-card-preview]')].find(e=>{const r=e.getBoundingClientRect();return r.left>10&&r.right<innerWidth-10&&r.top>80&&r.top<innerHeight-150});a.dataset.qaTarget='home';return '[data-qa-target="home"]'})()`);
    assert(visibleCard, 'Visible home card');
    await b.hover(visibleCard); await ready();
    const homeBefore = await geometry(visibleCard); await b.wait(600);
    unchanged('Home moving rail holds card and badge fixed during preview', homeBefore, await geometry(visibleCard));
    check('Both home rails pause while preview is requested', await b.run(`[...document.querySelectorAll('.lovea-wall-track')].every(e=>getComputedStyle(e).animationPlayState==='paused')`));
    await shot('home-active');
    await b.press('Escape', 'Escape', 27); await b.wait(60);
    unchanged('Home Escape return does not recenter the card', homeBefore, await geometry(visibleCard));
    await b.leave(); await idle();

    await b.send('Emulation.setTouchEmulationEnabled', { enabled: true });
    for (const [width, name] of [[390, 'phone'], [820, 'tablet']]) {
      await b.viewport(width, 1000, true); await b.navigate('/mau-thiep');
      await b.touch('.card-preview-trigger'); await ready();
      check(`${name}: first tap starts preview without navigation`, await b.run(`location.pathname==='/mau-thiep'&&document.querySelectorAll('[data-card-preview-frame]').length===1`));
      check(`${name}: action targets at least 44px`, await b.run(`[...document.querySelectorAll('[data-card-preview="active"] .card-preview-actions button')].filter(e=>e.getClientRects().length).every(e=>e.getBoundingClientRect().height>=43.5)`));
      await shot(name + '-active');
      await b.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 3, y: 100 }] });
      await b.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await idle();
      check(`${name}: outside tap releases preview`, true);
    }
    await b.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await b.viewport(390, 1000, true); await b.navigate('/mau-thiep'); await b.touch('.card-preview-trigger'); await ready();
    const still = await b.run(`${rootExpr}.scrollTop`); await b.wait(700);
    check('Reduced motion has no automatic scroll', Math.abs(await b.run(`${rootExpr}.scrollTop`) - still) <= 1);
    await b.run(`document.querySelector('.card-preview-manual-step').click()`);
    check('Reduced motion permits deliberate content stepping', await b.run(`${rootExpr}.scrollTop`) > still + 100);
    await shot('reduced-manual');
    await b.navigate('/ho-tro', `!!document.querySelector('main')`); await idle();
    check('Route unmount releases preview', true);
    check('No browser JavaScript exceptions', b.exceptions.length === 0);
    report.status = 'passed';
  } finally {
    if (report.status !== 'passed') {
      report.failureState = await b.run(`({url:location.href,focused:document.activeElement?.outerHTML.slice(0,300),active:[...document.querySelectorAll('[data-card-preview]:not([data-card-preview="idle"])')].map(e=>({phase:e.dataset.cardPreview,id:e.dataset.templateId,status:e.querySelector('[role=status]')?.textContent})),frames:[...document.querySelectorAll('iframe')].map(f=>({src:f.src,ready:f.closest('[data-ready]')?.dataset.ready}))})`);
      await shot('integration-failure');
    }
    report.exceptions = b.exceptions;
    fs.writeFileSync(path.join(__dirname, 'integration-report.json'), JSON.stringify(report, null, 2));
    await b.close();
  }
  console.log(JSON.stringify({ status: report.status, checks: report.checks.length, screenshots: report.screenshots.length }));
})().catch(error => { console.error(error); process.exitCode = 1; });
