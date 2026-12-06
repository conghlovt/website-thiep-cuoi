const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
process.env.QA_BROWSER = 'edge';
const { connect } = require('./browser.cjs');
const reportPath = path.join(__dirname, 'support-actions.json');
const report = { browser: 'Microsoft Edge / CDP 9461', origin: process.env.QA_ORIGIN || 'http://localhost:5183', startedAt: new Date().toISOString(), checks: [], failures: [], metrics: {}, limits: ['Desktop Edge and emulated mobile touch; no physical iOS/Android device or other browser in this harness.', 'No API/database writes, no production deployment or performance trace.', 'Loading/error network failures are not injected; this run waits for the real article module to load.', 'No screenshot goldens while page CSS is still being refined.'] };
let b;
const write = () => fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
async function check(name, work) {
  try { const evidence = await work(); report.checks.push({ name, passed: true, evidence }); console.log('PASS ' + name); }
  catch (error) { const failure = { name, passed: false, message: error.stack || String(error) }; try { failure.state = await b.run(`({url:location.href,input:document.querySelector('#support-query')?.value,cards:Array.from(document.querySelectorAll('.support-article-card')).map(card=>({href:card.getAttribute('href'),title:card.querySelector('h3').textContent})),focus:document.activeElement?.id})`); } catch {} report.checks.push(failure); report.failures.push(failure); console.error('FAIL ' + name + ': ' + error.message); }
  write();
}
const ids = () => b.run(`Array.from(document.querySelectorAll('.support-article-card')).map(card=>new URL(card.href).searchParams.get('article')).sort()`);
async function open(route = '/ho-tro') { await b.navigate(route, '!!document.querySelector(".support-article-card")'); }
async function click(selector, touch = false) {
  if (touch) return b.touch(selector);
  await b.run(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})`);
  await b.wait(90);
  const point = await b.run(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
  await b.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
  await b.send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', buttons: 1, clickCount: 1, ...point });
  await b.send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', buttons: 0, clickCount: 1, ...point });
}
async function input(value) {
  await b.run(`(()=>{const input=document.querySelector('#support-query');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(value)});input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()})()`);
}
async function results(expected, query, topic = '') {
  await b.until(`new URLSearchParams(location.search).get('q')===${JSON.stringify(query || null)} && (new URLSearchParams(location.search).get('topic')||'')===${JSON.stringify(topic)} && JSON.stringify(Array.from(document.querySelectorAll('.support-article-card')).map(card=>new URL(card.href).searchParams.get('article')).sort())===${JSON.stringify(JSON.stringify([...expected].sort()))}`);
  assert.deepEqual(await ids(), [...expected].sort());
  assert.equal(await b.run('document.activeElement?.id'), 'support-articles-title');
  return { articles: await ids(), search: await b.run('location.search'), focus: 'support-articles-title' };
}
async function activeTab(index, focus = true) {
  await b.until(`document.querySelectorAll('[role="tab"]')[${index}]?.getAttribute('aria-selected')==='true'`);
  const state = await b.run(`(()=>{const tabs=Array.from(document.querySelectorAll('[role="tab"]')),panels=Array.from(document.querySelectorAll('[role="tabpanel"]'));return{tabs:tabs.map(t=>({selected:t.getAttribute('aria-selected'),tabIndex:t.tabIndex,controls:t.getAttribute('aria-controls'),id:t.id})),panels:panels.map(p=>({hidden:p.hidden,inert:p.inert,ariaHidden:p.getAttribute('aria-hidden'),id:p.id,labelledBy:p.getAttribute('aria-labelledby')})),focus:tabs.indexOf(document.activeElement),height:document.querySelector('.support-process-panels').getBoundingClientRect().height}})()`);
  assert.equal(state.tabs.filter(tab => tab.selected === 'true').length, 1);
  assert.equal(state.tabs[index].tabIndex, 0);
  for (let i = 0; i < 4; i++) {
    assert.equal(state.tabs[i].controls, state.panels[i].id);
    assert.equal(state.panels[i].labelledBy, state.tabs[i].id);
    if (i === index) assert.equal(state.panels[i].hidden, false);
    assert.equal(state.panels[i].inert, i !== index);
    assert.equal(state.panels[i].ariaHidden, String(i !== index));
    if (i !== index) assert.equal(state.tabs[i].tabIndex, -1);
  }
  if (focus) assert.equal(state.focus, index);
  const ax = await b.send('Accessibility.getFullAXTree');
  assert.equal(ax.nodes.filter(node => !node.ignored && node.role?.value === 'tabpanel').length, 1);
  return state;
}
async function faqState(index, expanded) {
  await b.until(`document.querySelectorAll('.support-faq-question')[${index}]?.getAttribute('aria-expanded')===${JSON.stringify(String(expanded))}`);
  const state = await b.run(`(()=>{const button=document.querySelectorAll('.support-faq-question')[${index}],answer=document.getElementById(button.getAttribute('aria-controls'));return{expanded:button.getAttribute('aria-expanded'),answerHidden:answer.hidden,labelledBy:answer.getAttribute('aria-labelledby'),buttonId:button.id,text:answer.textContent.trim()}})()`);
  assert.equal(state.answerHidden, !expanded); assert.equal(state.labelledBy, state.buttonId); assert.ok(state.text.length > 25);
  return state;
}

(async () => {
  b = await connect();
  try {
    await b.viewport(1440, 1000); await open();
    await check('initial five article cards, four filter buttons and real pricing topic link', async () => {
      assert.deepEqual(await ids(), ['guide-1', 'guide-2', 'guide-3', 'guide-4', 'guide-5']);
      assert.equal(await b.run(`document.querySelectorAll('button.support-topic-card[aria-pressed]').length`), 4);
      assert.equal(await b.run(`document.querySelector('a.support-topic-card').getAttribute('href')`), '/bang-gia');
    });
    await check('search Enter: uppercase Vietnamese D-stroke and accented letters', async () => {
      await input('ĐỔI MẪU'); await b.press('Enter', 'Enter', 13); return results(['guide-1','guide-2','guide-5'], 'ĐỔI MẪU');
    });
    await check('submit button: accent-insensitive query', async () => {
      await input('doi mau'); await click('.support-search-submit'); return results(['guide-1','guide-2','guide-5'], 'doi mau');
    });
    await check('topic and query combine, input clear keeps selected topic and returns focus', async () => {
      await click('button.support-topic-card:nth-child(2)'); await results(['guide-2'], 'doi mau', 'edit');
      await click('.support-search-clear');
      await b.until(`!new URLSearchParams(location.search).has('q') && document.querySelectorAll('.support-article-card').length===2`);
      assert.deepEqual(await ids(), ['guide-2', 'guide-4']);
      assert.equal(await b.run('document.activeElement?.id'), 'support-query');
      await input('google maps'); await b.press('Enter', 'Enter', 13); return results(['guide-4'], 'google maps', 'edit');
    });
    await check('suggested keyword ban do finds and ranks the actual Maps article first', async () => {
      await open('/ho-tro?q=ban+do&topic=edit'); await b.wait(150);
      const matches = await ids(); assert.ok(matches.includes('guide-4'), 'Maps guide-4 absent from keyword ban do; actual: ' + matches.join(','));
      const ranked = await b.run(`Array.from(document.querySelectorAll('.support-article-card')).map(card=>new URL(card.href).searchParams.get('article'))`);
      assert.equal(ranked[0], 'guide-4'); return { matches, ranked };
    });
    for (const [index, topic, expected] of [[0, 'start', ['guide-1']], [1, 'edit', ['guide-2','guide-4']], [2, 'rsvp', ['guide-3']], [3, 'inspiration', ['guide-5']]]) {
      await check('topic filter ' + topic + ' and toggle off', async () => {
        await open(); await click(`button.support-topic-card:nth-child(${index + 1})`); await results(expected, '', topic);
        assert.equal(await b.run(`document.querySelectorAll('button.support-topic-card[aria-pressed="true"]').length`), 1);
        await click(`button.support-topic-card:nth-child(${index + 1})`); return results(['guide-1','guide-2','guide-3','guide-4','guide-5'], '');
      });
    }
    for (const [index, query] of [[0,'RSVP'], [1,'ảnh'], [2,'khách mời']]) {
      await check('quick search chip ' + query, async () => {
        await open(); await click(`.support-quick-search button:nth-of-type(${index + 1})`);
        await b.until(`new URLSearchParams(location.search).get('q')===${JSON.stringify(query)} && document.activeElement?.id==='support-articles-title'`);
        if (query === 'RSVP') await results(['guide-3'], query); else await b.wait(150);
        const matches = await ids(); assert.ok(matches.length > 0); if (query === 'RSVP') assert.deepEqual(matches, ['guide-3']);
        assert.equal(await b.run('document.querySelector("#support-query").value'), query); return { query, matches };
      });
    }
    await check('empty results and reset all filters', async () => {
      await open(); await input('no-results-846271'); await b.press('Enter', 'Enter', 13); await results([], 'no-results-846271');
      assert.ok(await b.run(`!!document.querySelector('.support-result-state[role="status"]')`));
      await click('.support-result-state button'); return results(['guide-1','guide-2','guide-3','guide-4','guide-5'], '');
    });
    await check('URL back and forward restore query, input and results', async () => {
      await open(); await input('doi mau'); await b.press('Enter','Enter',13); await results(['guide-1','guide-2','guide-5'],'doi mau');
      await input('RSVP'); await b.press('Enter','Enter',13); await results(['guide-3'],'RSVP');
      await b.run('history.back()'); await b.until(`document.querySelector('#support-query').value==='doi mau'`); assert.deepEqual(await ids(), ['guide-1','guide-2','guide-5']);
      await b.run('history.forward()'); await b.until(`document.querySelector('#support-query').value==='RSVP'`); assert.deepEqual(await ids(), ['guide-3']);
    });
    await check('four process panels: click activation, ARIA associations, AX exposure and stable wrapper height', async () => {
      await open(); const heights = [];
      for (let index = 0; index < 4; index++) { await click(`.support-process-tab:nth-child(${index + 1})`); await b.wait(350); const state = await activeTab(index); heights.push(state.height); }
      report.metrics.desktopPanelHeights = heights; assert.ok(Math.max(...heights) - Math.min(...heights) <= 1, 'process wrapper changes height: ' + heights.join(','));
      return { heights };
    });
    await check('process keyboard ArrowRight/ArrowLeft/Home/End follows focus and selection', async () => {
      await b.run(`document.querySelectorAll('[role="tab"]')[0].focus()`); await b.press('Home','Home',36); await activeTab(0);
      for (const [key, code, expected] of [['ArrowRight',39,1],['ArrowRight',39,2],['End',35,3],['ArrowRight',39,0],['ArrowLeft',37,3],['Home',36,0]]) { await b.press(key,key,code); await activeTab(expected); }
    });
    await check('all five FAQs closed initially; mouse, Enter and Space toggle each answer', async () => {
      await open(); assert.equal(await b.run(`document.querySelectorAll('.support-faq-question').length`), 5);
      for (let index = 0; index < 5; index++) {
        await faqState(index,false); await click(`.support-faq-item:nth-child(${index + 1}) .support-faq-question`); await faqState(index,true);
        await b.press('Enter','Enter',13); await faqState(index,false); await b.press(' ','Space',32); await faqState(index,true); await b.press(' ','Space',32); await faqState(index,false);
      }
    });
    const expectedTitles = {};
    for (let index = 1; index <= 5; index++) {
      await check('article link guide-' + index + ' opens its actual guide and metadata', async () => {
        await open(); const selector = `.support-article-card[href="/huong-dan?article=guide-${index}"]`;
        const title = await b.run(`document.querySelector(${JSON.stringify(selector)}).querySelector('h3').textContent`); expectedTitles[index] = title;
        await click(selector); await b.until(`location.pathname==='/huong-dan' && new URLSearchParams(location.search).get('article')==='guide-${index}' && document.querySelector('#lovea-guide-article h2')?.textContent===${JSON.stringify(title)}`);
        await b.until(`document.title===${JSON.stringify(title + ' | Lovea')}`);
        assert.equal(await b.run(`document.querySelectorAll('#lovea-guide-article .space-y-4 p').length >= 4`), true);
        return { title, url: await b.run('location.pathname+location.search') };
      });
    }
    await b.viewport(390, 844, true); await b.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }); await open();
    await check('mobile touch topic, search and clear results without horizontal overflow', async () => {
      assert.ok(await b.run('document.documentElement.scrollWidth <= innerWidth + 1'));
      await click('button.support-topic-card:nth-child(3)',true); await results(['guide-3'],'','rsvp');
      await click('button.support-topic-card:nth-child(3)',true); await results(['guide-1','guide-2','guide-3','guide-4','guide-5'],'');
      await input('doi mau'); await click('.support-search-submit',true); await results(['guide-1','guide-2','guide-5'],'doi mau');
      await click('.support-active-filters button',true); return results(['guide-1','guide-2','guide-3','guide-4','guide-5'],'');
    });
    await check('mobile four process touch states preserve accessible panel and stable height', async () => {
      const heights=[]; for(let index=0;index<4;index++){await click(`.support-process-tab:nth-child(${index + 1})`,true);await b.wait(350);heights.push((await activeTab(index,false)).height);}
      report.metrics.mobilePanelHeights=heights; assert.ok(Math.max(...heights)-Math.min(...heights)<=1,'mobile wrapper changes height: '+heights.join(',')); return {heights};
    });
    await check('mobile FAQ touch toggles and real guide touch navigation', async () => {
      await click('.support-faq-question',true); await faqState(0,true); await click('.support-faq-question',true); await faqState(0,false);
      await click('.support-article-card[href="/huong-dan?article=guide-3"]',true); await b.until(`document.querySelector('#lovea-guide-article h2')?.textContent===${JSON.stringify(expectedTitles[3])}`);
    });
    await check('no runtime exceptions', async () => { assert.equal(b.exceptions.length,0); return b.exceptions; });
    report.runtimeErrors=b.exceptions; report.finishedAt=new Date().toISOString(); report.passed=report.failures.length===0; write();
    console.log(JSON.stringify({passed:report.passed,checks:report.checks.length,failures:report.failures.length,metrics:report.metrics}));
    if (!report.passed) process.exitCode=1;
  } finally { await b.close(); }
})().catch(error=>{report.fatal=error.stack||String(error);report.passed=false;write();console.error(error);process.exitCode=1;});
