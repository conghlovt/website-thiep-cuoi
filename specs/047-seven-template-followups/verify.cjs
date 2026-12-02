const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn,execFileSync}=require('node:child_process');
const {CDPClient}=require('../036-batch36-24templates-convergence/cdp-client.cjs');
const workspace=path.resolve(__dirname,'../..'),front=path.join(workspace,'THIEP_CUOI_ONL/frontend');
const out=path.join(workspace,'.tmp-b47-qa');fs.mkdirSync(out,{recursive:true});
const inventory=require('./inventory.json').filter(item=>!process.env.QA_CODE||item.code===process.env.QA_CODE);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const base='http://127.0.0.1:5221',debug='http://127.0.0.1:9371';
const context=`const d=document.querySelector('iframe')?.contentDocument||document,w=d.defaultView;
const root=d.getElementById('root-page-container');
const scroll=d.querySelector('[data-autoscroll-root]')||[d.getElementById('app-view-index'),d.querySelector('.pc-content'),d.scrollingElement].find(e=>e&&e.scrollHeight>e.clientHeight+10)||d.scrollingElement;`;
async function waitUrl(url){for(let i=0;i<120;i++){try{if((await fetch(url)).ok)return;}catch{}await pause(250);}throw Error('Unavailable '+url);}
function kill(p){if(p?.pid)try{execFileSync('taskkill',['/PID',String(p.pid),'/T','/F'],{stdio:'ignore',windowsHide:true});}catch{}}
(async()=>{let server,browser,c;const report=[];const reportPath=path.join(__dirname,'verification.json');const previous=process.env.QA_CODE&&fs.existsSync(reportPath)?JSON.parse(fs.readFileSync(reportPath,'utf8')).filter(row=>row.code!==process.env.QA_CODE):[];try{
server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','5221','--strictPort'],{cwd:front,windowsHide:true,stdio:'ignore'});await waitUrl(base);
browser=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--remote-debugging-port=9371','--user-data-dir='+path.join(out,'profile'),'--no-first-run','--disable-background-timer-throttling'],{windowsHide:true,stdio:'ignore'});await waitUrl(debug+'/json/version');
const t=await(await fetch(debug+'/json/new?about:blank',{method:'PUT'})).json();c=new CDPClient(t.webSocketDebuggerUrl);await c.connect();await c.send('Page.enable');await c.send('Runtime.enable');
for(const item of inventory)for(const standalone of [false,true])for(const width of [390,1280]){
const row={code:item.code,slug:item.slug,standalone,width,shots:[]};report.push(row);
try{await c.send('Emulation.setDeviceMetricsOverride',{width,height:width===390?844:800,deviceScaleFactor:1,mobile:width===390});
await c.send('Page.navigate',{url:base+(standalone?`/legacy/cinelove/cinelove.me/template/${item.slug}/preview.html`:`/template/${item.slug}/preview`)});
for(let i=0;i<90;i++){if(await c.eval(`(()=>{${context}return !!root&&d.documentElement.dataset.clInteractions==='ready'})()`))break;await pause(100);}
await c.eval(`(async()=>{${context}await d.fonts.ready;})()`);await pause(500);
// Real gesture unlocks music and exercises first-touch motion.
const point=await c.eval(`(()=>{${context}const f=document.querySelector('iframe')?.getBoundingClientRect()||{left:0,top:0};return {x:f.left+30,y:f.top+80}})()`);
for(const type of ['mousePressed','mouseReleased'])await c.send('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
await pause(650);
row.initial=await c.eval(`(()=>{${context}return {nodes:d.querySelectorAll('[data-node-id]').length,heroReplaying:!!d.documentElement.dataset.clHeroReplaying,audio:[...d.querySelectorAll('audio')].map(e=>({ready:e.readyState,paused:e.paused,time:e.currentTime,error:e.error?.code}))}})()`);
assert.ok(row.initial.nodes>20);
if(['CL-093','CL-065','CL-086','CL-160'].includes(item.code))assert.equal(row.initial.heroReplaying,false);
if(item.code==='CL-051')assert.ok(row.initial.audio.some(a=>!a.paused&&a.time>0),'Music must play after gesture');
row.widgets=await c.eval(`(()=>{${context}return {weekdays:[...d.querySelectorAll('[data-cl-calendar-weekdays]')].map(e=>e.innerText.replace(/\\s+/g,' ')),countdown:!!d.querySelector('[data-cl-countdown-framed]'),border:d.querySelector('[data-cl-countdown-caption]')?.parentElement.style.border}})()`);
if(['CL-082','CL-090','CL-147'].includes(item.code))assert.ok(row.widgets.weekdays.some(t=>t===(item.code==='CL-090'?'CN T2 T3 T4 T5 T6 T7':'T2 T3 T4 T5 T6 T7 CN')));
if(item.code==='CL-090'){
 row.calendar=await c.eval(`(()=>{${context}const box=[...d.querySelectorAll('[data-node-id]')].find(n=>n.dataset.nodeId==='ak0AanByZv');const grid=box.querySelector('.template-three');const cells=[...grid.children].filter(n=>!n.classList.contains('empty'));const first=cells.slice(0,7);const heart=grid.querySelector('.heart-date')?.parentElement;return {weekdays:[...box.querySelectorAll('[data-cl-calendar-weekdays] span')].map(n=>n.textContent),first:first.map(n=>n.textContent.trim()),tops:first.map(n=>n.getBoundingClientRect().top),blanks:grid.querySelectorAll('.empty').length,heart:heart?.textContent.trim(),heartColumn:cells.indexOf(heart)%7}})()`);
 assert.deepEqual(row.calendar.weekdays,['CN','T2','T3','T4','T5','T6','T7']);
 assert.deepEqual(row.calendar.first,['1','2','3','4','5','6','7']);
 assert.equal(row.calendar.blanks,0);assert.equal(row.calendar.heart,'28');assert.equal(row.calendar.heartColumn,6);
 assert.ok(Math.max(...row.calendar.tops)-Math.min(...row.calendar.tops)<1);
}
if(item.code==='CL-096'){assert.ok(row.widgets.countdown);assert.match(row.widgets.border,/solid/);}
row.depth=await c.eval(`(()=>{${context}const nodes=[...d.querySelectorAll('[data-cl-depth-delay]')];return {count:nodes.length,violations:nodes.flatMap(n=>(n.dataset.clDepthDependencies||'').split(',').filter(Boolean).filter(id=>{const under=nodes.find(e=>e.dataset.nodeId===id);return !under||Number(n.dataset.clDepthDelay)<Number(under.dataset.clDepthDelay)+.119}).map(id=>[n.dataset.nodeId,id]))}})()`);
assert.ok(row.depth.count>0);if(!['CL-137','CL-152'].includes(item.code))assert.deepEqual(row.depth.violations,[]);
if(['CL-137','CL-152'].includes(item.code)){
 row.lazy=await c.eval(`(()=>{${context}return {native:[...d.images].filter(i=>i.loading==='lazy').length,pending:d.querySelectorAll('[data-cl-lazy-background]').length,loaded:d.querySelectorAll('[data-cl-lazy-photo-loaded]').length}})()`);
 assert.ok(row.lazy.native>0,'Native lazy images missing');
 assert.ok(row.lazy.pending>0,'Offscreen photo backgrounds were loaded eagerly');
 row.motion=await c.eval(`(()=>{${context}const target=[...root.querySelectorAll('[data-transition-key]')].find(n=>n.getBoundingClientRect().top>w.innerHeight*1.5&&w.getComputedStyle(n).opacity==='0'&&n.getBoundingClientRect().height>30);if(!target)return null;w.qaMotionTarget=target;const before=w.getComputedStyle(target).opacity;scroll.scrollTop+=target.getBoundingClientRect().top-w.innerHeight*.45;scroll.dispatchEvent(new Event('scroll'));w.dispatchEvent(new Event('scroll'));return {before,id:target.dataset.nodeId}})()`);
 assert.ok(row.motion,'No hidden offscreen reveal target');
 await pause(350);
 row.motion.during=await c.eval(`(()=>{${context}return w.getComputedStyle(w.qaMotionTarget).opacity})()`);
 const motionShot=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${item.code}-${standalone?'html':'app'}-${width}-motion.png`),Buffer.from(motionShot.data,'base64'));
 await pause(1100);
 row.motion.after=await c.eval(`(()=>{${context}return w.getComputedStyle(w.qaMotionTarget).opacity})()`);
 assert.ok(Number(row.motion.during)>0&&Number(row.motion.during)<1,'Scroll reveal did not animate');
 assert.equal(row.motion.after,'1');
}
// Sweep every viewport, then check that all text can be revealed through the end.
const dims=await c.eval(`(()=>{${context}return {height:scroll.scrollHeight,view:scroll.clientHeight}})()`);
for(let y=0;y<dims.height;y+=Math.max(200,dims.view/2)){await c.eval(`(()=>{${context}scroll.scrollTop=${y};scroll.dispatchEvent(new Event('scroll'));w.dispatchEvent(new Event('scroll'));})()`);await pause(45);}
await pause(1200);
if(['CL-137','CL-152'].includes(item.code)){
 row.lazy.afterSweep=await c.eval(`(()=>{${context}return {pending:d.querySelectorAll('[data-cl-lazy-background]').length,loaded:d.querySelectorAll('[data-cl-lazy-photo-loaded]').length}})()`);
 assert.equal(row.lazy.afterSweep.pending,0,'Some photo backgrounds did not hydrate while scrolling');
 assert.ok(row.lazy.afterSweep.loaded>0);
}
row.content=await c.eval(`(()=>{${context}return {overflow:scroll.scrollWidth>w.innerWidth+2,broken:[...d.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),hiddenText:[...root.querySelectorAll('[contenteditable]')].filter(e=>{const o=e.closest('[data-node-id]');if(!o||!e.textContent.trim()||w.getComputedStyle(o).display==='none')return false;for(let p=e;p&&p!==root;p=p.parentElement)if(w.getComputedStyle(p).opacity==='0')return true;return false}).length}})()`);
assert.equal(row.content.overflow,false);assert.equal(row.content.broken.length,0);assert.equal(row.content.hiddenText,0,'Text remains invisible at end');
if(item.code==='CL-147'){
row.rsvp=await c.eval(`(()=>{${context}d.querySelector('[data-node-id="v-u14-TdBw"] [data-cl-rsvp-bound]')?.click();const modal=d.querySelector('[data-cl-rsvp-dialog]');const select=modal?.querySelector('[name="rsvp-guest-side"]');return {modal:!!modal,values:select?[...select.options].map(o=>o.value):[]}})()`);
assert.equal(row.rsvp.modal,true);assert.deepEqual(row.rsvp.values,[]);
row.rsvp.forms=await c.eval(`(()=>{${context}return d.querySelectorAll('[data-cl-rsvp-dialog] form').length})()`);assert.equal(row.rsvp.forms,1);
const rsvpShot=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${item.code}-${standalone?'html':'app'}-${width}-rsvp.png`),Buffer.from(rsvpShot.data,'base64'));
await c.eval(`(()=>{${context}d.querySelector('[data-cl-rsvp-close]')?.click()})()`);
}
if(item.code==='CL-089'){
row.gap=await c.eval(`(()=>{${context}const q=id=>d.querySelector('[data-node-id="'+id+'"] [contenteditable]').getBoundingClientRect();return q('CP84rlJZWw').top-q('pghxxW2PjQ').bottom})()`);assert.ok(row.gap>=8,'Intro paragraphs overlap');
row.reflow=await c.eval(`(()=>{${context}const q=id=>d.querySelector('[data-node-id="'+id+'"]');return {poemGap:q('Md67lEeENY').getBoundingClientRect().top-q('-YAP_cRDyj').querySelector('[contenteditable]').getBoundingClientRect().bottom,footerGap:q('sFyztBsYgu').getBoundingClientRect().top-q('CIpG9n9xub').querySelector('[contenteditable]').getBoundingClientRect().bottom}})()`);assert.ok(row.reflow.poemGap>8);assert.ok(row.reflow.footerGap>8);
}
if(item.code==='CL-091'&&!standalone){
await c.eval(`document.querySelector('[aria-label="Quà mừng"]').click()`);
for(let i=0;i<50;i++){if(await c.eval(`(()=>{${context}return !!d.getElementById('cinelove-gift-qr-modal-overlay')})()`))break;await pause(100);}
row.gift=await c.eval(`(()=>{${context}const modal=d.getElementById('cinelove-gift-qr-modal-overlay');return {open:!!modal,background:modal&&w.getComputedStyle(modal).backgroundColor,blur:modal&&w.getComputedStyle(modal).backdropFilter,label:modal?.getAttribute('aria-label')}})()`);
assert.equal(row.gift.open,true);assert.equal(row.gift.background,'rgba(0, 0, 0, 0)');assert.equal(row.gift.blur,'none');
const shot=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${item.code}-${width}-gift.png`),Buffer.from(shot.data,'base64'));
await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
assert.equal(await c.eval(`(()=>{${context}return !!d.getElementById('cinelove-gift-qr-modal-overlay')})()`),false);
}
row.geometry=await c.eval(`(()=>{${context}const ids={90:['9zus71OXK_','Xyb4v3ZhUu','nt-SuG3_wT'],153:['FpKyda3zOy','JrpoOrfxvz','MgdsGE1sRj','_IXUq_ymID'],162:['W_JOAfjWYk','08uAM0t1Li'],188:['AlzQDw1G-B','jGqRQoI0Pg','8grHT1Sx58']}[${Number(item.code.slice(3))}]||[];return ids.map(id=>{const box=[...d.querySelectorAll('[data-node-id]')].find(e=>e.dataset.nodeId===id);const target=box?.querySelector('[contenteditable]')||box;const r=target?.getBoundingClientRect();return {id,text:target?.textContent,rect:r?{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom}:null}})})()`);
if(['CL-090','CL-153'].includes(item.code)){
 const rect=id=>row.geometry.find(x=>x.id===id)?.rect;
 if(item.code==='CL-090')assert.ok(rect('9zus71OXK_').y>rect('Xyb4v3ZhUu').bottom+3,'Caption overlaps photo');
 else {assert.ok(rect('FpKyda3zOy').y>rect('MgdsGE1sRj').bottom+3);assert.ok(rect('JrpoOrfxvz').y>rect('_IXUq_ymID').bottom+3);}
}
// Inspect the reported section and the footer at each viewport and output mode.
const target={90:3760,147:5700,137:2200,152:2400,153:3000,162:9300,188:1150};
const n=Number(item.code.slice(3));
for(const [label,y]of [['section',target[n]||0],...(n===153?[['portraits',1450]]:[]),['footer',99999]]){
await c.eval(`(()=>{${context}const ratio=root.getBoundingClientRect().width/root.offsetWidth;scroll.scrollTop=${y}*ratio;scroll.dispatchEvent(new Event('scroll'));w.dispatchEvent(new Event('scroll'));})()`);await pause(200);
const shot=await c.send('Page.captureScreenshot',{format:'png'});const name=`${item.code}-${standalone?'html':'app'}-${width}-${label}.png`;fs.writeFileSync(path.join(out,name),Buffer.from(shot.data,'base64'));row.shots.push(name);
}
console.log('PASS',item.code,standalone?'HTML':'App',width);
}catch(e){row.error=e.message;console.error('FAIL',item.code,standalone,width,e.message);}
fs.writeFileSync(reportPath,JSON.stringify([...previous,...report],null,2)+'\n');
}
}finally{c?.close();kill(browser);kill(server);}
if(report.some(r=>r.error))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
