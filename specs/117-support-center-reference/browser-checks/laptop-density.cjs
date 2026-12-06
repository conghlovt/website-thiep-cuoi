process.env.QA_BROWSER = 'edge';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { connect } = require('./browser.cjs');
const output = path.join(__dirname, 'laptop-density.json');
const report = { startedAt: new Date().toISOString(), browser: 'Edge CDP 9461', origin: process.env.QA_ORIGIN || 'http://localhost:5183', checks: [], failures: [], metrics: {}, limits: ['Focused density proof only; preserves earlier 26-group functional and 25-group guide reports.', 'Mobile uses emulated touch; no claim about physical iOS/Android or other engines.', 'No API or database writes.'] };
let b;
const save = () => fs.writeFileSync(output, JSON.stringify(report, null, 2));
async function check(name, work) {
  try { const evidence = await work(); report.checks.push({ name, passed: true, evidence }); console.log('PASS ' + name); }
  catch(error) { const entry = { name, passed: false, message: error.stack || String(error) }; report.checks.push(entry); report.failures.push(entry); console.error('FAIL ' + name + ': ' + error.message); }
  save();
}
const open = () => b.navigate('/ho-tro', 'document.querySelectorAll(".support-article-card").length===5');
async function panel(index) {
  await b.until(`document.querySelectorAll('.support-process-tab')[${index}]?.getAttribute('aria-selected')==='true'`);
  await b.wait(350);
  const value = await b.run(`(()=>{const active=document.querySelector('.support-process-panel.is-active'),caption=active.querySelector('.support-process-caption').getBoundingClientRect(),phone=active.querySelector('.support-phone').getBoundingClientRect(),height=document.querySelector('.support-process-panels').getBoundingClientRect().height;const overlapWidth=Math.max(0,Math.min(caption.right,phone.right)-Math.max(caption.left,phone.left)),overlapHeight=Math.max(0,Math.min(caption.bottom,phone.bottom)-Math.max(caption.top,phone.top));return{height,caption:{top:caption.top,bottom:caption.bottom,left:caption.left,right:caption.right},phone:{top:phone.top,bottom:phone.bottom,left:phone.left,right:phone.right},overlapArea:overlapWidth*overlapHeight,selected:Array.from(document.querySelectorAll('.support-process-tab')).findIndex(tab=>tab.getAttribute('aria-selected')==='true'),focus:Array.from(document.querySelectorAll('.support-process-tab')).indexOf(document.activeElement)}})()`);
  assert.equal(value.selected,index); assert.equal(value.focus,index); assert.ok(value.overlapArea<=1,'caption intersects phone: '+value.overlapArea); return value;
}

(async()=>{
  b=await connect();
  try {
    for(const width of [1024,1100,1101,900,390]) {
      await check('density boundary and content identity at '+width, async()=>{
        await b.viewport(width,width===390?844:1000,width===390); await open();
        const value=await b.run(`(()=>{const header=document.querySelector('.lovea-header'),inner=header.querySelector('.lovea-header-inner');return{width:innerWidth,scrollWidth:document.documentElement.scrollWidth,headerHeight:header.getBoundingClientRect().height,headerInnerHeight:inner.getBoundingClientRect().height,h1Count:document.querySelectorAll('h1').length,h1:document.querySelector('h1').innerText.replace(/\\s+/g,' ').trim(),topicCount:document.querySelectorAll('.support-topic-card').length,articleIds:Array.from(document.querySelectorAll('.support-article-card')).map(card=>new URL(card.href).searchParams.get('article')).sort()}})()`);
        assert.ok(value.scrollWidth<=width+1); assert.equal(value.h1Count,1); assert.equal(value.h1,'Trung tâm hỗ trợ Lovea'); assert.equal(value.topicCount,5); assert.deepEqual(value.articleIds,['guide-1','guide-2','guide-3','guide-4','guide-5']);
        if(width>=901&&width<=1100) assert.ok(Math.abs(value.headerInnerHeight-48)<.1,'laptop header should be 48px');
        else if(width<=900) assert.ok(Math.abs(value.headerInnerHeight-64)<.1,'mobile/tablet header should be 64px');
        else assert.ok(value.headerInnerHeight>49,'48px density rule must not leak beyond 1100px');
        report.metrics[width]=value; return value;
      });
    }
    await check('1024 four panels stable and caption clear of phone', async()=>{
      await b.viewport(1024,1000,false); await open(); const values=[];
      for(let index=0;index<4;index++){await b.run(`document.querySelectorAll('.support-process-tab')[${index}].click();document.querySelectorAll('.support-process-tab')[${index}].focus()`);values.push(await panel(index));}
      const heights=values.map(value=>value.height); assert.ok(Math.max(...heights)-Math.min(...heights)<=1,'height changes '+heights.join(',')); report.metrics.panels1024=values;return{heights,overlapAreas:values.map(value=>value.overlapArea)};
    });
    await check('1024 Arrow Home End maintains correct active tab and focus', async()=>{
      for(const [key,code,index] of [['Home',36,0],['ArrowRight',39,1],['End',35,3],['ArrowRight',39,0],['ArrowLeft',37,3],['Home',36,0]]){await b.press(key,key,code);await panel(index);}
    });
    await check('five concise card labels keep their guide IDs and actual article destinations', async()=>{
      await open();const links=await b.run(`Array.from(document.querySelectorAll('.support-article-card')).map(card=>({href:card.getAttribute('href'),label:card.querySelector('h3').textContent}))`);
      assert.deepEqual(links.map(link=>link.href),[1,2,3,4,5].map(id=>'/huong-dan?article=guide-'+id));assert.ok(links.every(link=>link.label.trim()));return links;
    });
    await check('concise card opens actual guide-3 identity and preserves it after reload', async()=>{
      const source=fs.readFileSync('THIEP_CUOI_ONL/fe/web/src/services/catalogData.ts','utf8');const title=/id: 'guide-3'[\s\S]*?title: '([^']+)'/.exec(source)[1];
      await b.run(`document.querySelector('.support-article-card[href="/huong-dan?article=guide-3"]').click()`);
      const ready=`new URLSearchParams(location.search).get('article')==='guide-3'&&document.querySelector('#lovea-guide-article h2')?.textContent===${JSON.stringify(title)}&&document.title===${JSON.stringify(title+' | Lovea')}`;
      await b.until(ready);await b.run('window.__densityBeforeReload=true');await b.send('Page.reload');await b.until('!window.__densityBeforeReload&&('+ready+')');return{article:'guide-3',title};
    });
    await check('mobile touch controls retain at least 44px targets and 64px header', async()=>{
      await b.viewport(390,844,true);await b.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await open();
      const controls=await b.run(`Array.from(document.querySelectorAll('.support-search-submit,.support-quick-search button,.support-topic-card,.support-process-tab,.support-faq-question,.support-policy .support-button,.support-final .support-button')).map(node=>{const rect=node.getBoundingClientRect();return{text:node.textContent.trim(),width:rect.width,height:rect.height}})`);
      assert.ok(controls.length>=20);assert.deepEqual(controls.filter(control=>control.width<43.9||control.height<43.9),[]);
      await b.touch('.support-process-tab:nth-child(4)');await b.until(`document.querySelectorAll('.support-process-tab')[3].getAttribute('aria-selected')==='true'`);
      await b.touch('.support-faq-question');await b.until(`document.querySelector('.support-faq-question').getAttribute('aria-expanded')==='true'`);
      report.metrics.mobileTapTargets=controls;return{count:controls.length,minWidth:Math.min(...controls.map(control=>control.width)),minHeight:Math.min(...controls.map(control=>control.height))};
    });
    await check('no runtime exceptions',async()=>{assert.equal(b.exceptions.length,0);return{count:b.exceptions.length}});
    report.runtimeErrors=b.exceptions;report.passed=!report.failures.length;report.finishedAt=new Date().toISOString();save();console.log(JSON.stringify({passed:report.passed,checks:report.checks.length,failures:report.failures.length,panels1024:report.metrics.panels1024?.map(value=>value.height),runtimeErrors:b.exceptions.length}));if(!report.passed)process.exitCode=1;
  }finally{await b.close();}
})().catch(error=>{report.fatal=error.stack||String(error);report.passed=false;save();console.error(error);process.exitCode=1});
