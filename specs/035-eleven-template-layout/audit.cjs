const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {ensureChrome,stopChrome,CDP_PORT}=require('../../THIEP_CUOI_ONL/tests/layout-qa/chrome-harness');
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const sections={9:[1200,1800,2850,5900,6650],37:[1650,3350,5500],32:[7150],22:[3370,4580,5790],27:[8450],25:[0],79:[4970],70:[3000],75:[3200],66:[12600],74:[3300,4250,4700,5580,5800]};
async function main(){
 await ensureChrome(); const t=await(await fetch(`http://127.0.0.1:${CDP_PORT}/json/new?about:blank`,{method:'PUT'})).json();
 const ws=new WebSocket(t.webSocketDebuggerUrl),pending=new Map();let seq=0;
 ws.onmessage=e=>{const m=JSON.parse(e.data),p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result)}};
 await new Promise(r=>ws.onopen=r);
 const send=(method,params={})=>new Promise((resolve,reject)=>{pending.set(++seq,{resolve,reject});ws.send(JSON.stringify({id:seq,method,params}))});
 const ev=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value};
 const wait=async x=>{for(let i=0;i<160;i++){if(await ev(x))return;await pause(100)}throw Error('Timeout '+x)};
 const mode=process.env.MODE||'before',out=path.join(__dirname,mode);fs.mkdirSync(out,{recursive:true});const results=[];
 try{
 await send('Page.enable');await send('Page.bringToFront');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['https://*']});
 for(const width of (process.env.WIDTHS||'390').split(',').map(Number)){
 await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false});
 for(const n of (process.env.NUMS||Object.keys(sections).join(',')).split(',').map(Number)){
 await send('Page.navigate',{url:(process.env.BASE_URL||'http://127.0.0.1:5174')+`/preview/thiep-cuoi-${n}`});
 await wait(`!!document.querySelector('iframe')?.contentDocument?.querySelector('[data-source-template="thiep-cuoi-${n}"]')`);
 await ev(`window.fd=document.querySelector('iframe').contentDocument;true`);
 await ev(`Promise.race([fd.fonts.ready,new Promise(r=>setTimeout(r,2500))]);true`);
 const closed=await ev(`fd.documentElement.dataset.clCoverOpen`);
 if(mode!=='before' && n===25){
   await pause(700);
   const gate=await ev(`(()=>{const c=fd.querySelector('[data-cl-entry-cover]');return {closed:fd.documentElement.dataset.clCoverOpen,cover:!!c,display:c&&getComputedStyle(c).display,audio:[...fd.querySelectorAll('audio')].every(a=>a.paused)}})()`);
   assert.equal(gate.closed,'false','CL025 must wait for a gesture');assert.equal(gate.cover,true);assert.notEqual(gate.display,'none');assert.equal(gate.audio,true);
   const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`25-${width}-closed.png`),Buffer.from(shot.data,'base64'));
   const point=await ev(`(()=>{const f=document.querySelector('iframe').getBoundingClientRect();return{x:f.left+f.width/2,y:f.top+f.height/2}})()`);
   await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
   await pause(180);
   assert.equal(await ev(`fd.documentElement.dataset.clCoverOpen`),'true');
   const motion=await ev(`getComputedStyle(fd.querySelector('.cl-entry-door--left')).transform`);assert.notEqual(motion,'none');
   const moving=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`25-${width}-opening.png`),Buffer.from(moving.data,'base64'));
 }
 await ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>/mở thiệp|Mở thiệp|Bắt đầu/.test(x.textContent+' '+x.getAttribute('aria-label')));if(b)b.click();else fd.querySelector('.envelope-container,.card-opening-container,.animated-image-overlay')?.click()})();true`);
 await pause(1300);
 // Pause automatic scrolling while inspecting a fixed section.
 await ev(`document.querySelector('iframe').dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:1}));true`);
 const source=JSON.parse(fs.readFileSync(path.join(__dirname,`../../THIEP_CUOI_ONL/frontend/public/legacy/cinelove/config/thiep-cuoi-${n}.json`),'utf8'));
 const geometry=await ev(`(()=>{const root=fd.querySelector('[data-autoscroll-root]')||fd.scrollingElement;window.sr=root;return {closed:${JSON.stringify(closed)},cover:fd.documentElement.dataset.clCoverOpen,root:{height:root.scrollHeight,width:root.clientWidth},nodes:[...fd.querySelectorAll('[data-node-id]')].filter(x=>!x.parentElement?.closest('[data-node-id]')).map(x=>({id:x.dataset.nodeId,top:x.style.top,left:x.style.left,width:x.style.width,height:x.style.height,text:x.textContent.slice(0,180),html:x.querySelector('.calendar,.countdown')?.outerHTML}))}})()`);
 results.push({n,width,...geometry,sourceCanvas:source.canvas});
 for(const y of sections[n]){
 await ev(`(()=>{sr.scrollTop=${y}*(sr.clientWidth/500);fd.defaultView.scrollTo(0,${y}*(sr.clientWidth/500))})();true`);
 await pause(1850);const shot=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,`${n}-${width}-${y}.png`),Buffer.from(shot.data,'base64'));
 }
 if(mode!=='before'){
 const checks=await ev(`(()=>{
   const pick=id=>fd.querySelector('[data-node-id="'+id+'"]');
   const rect=id=>{const el=pick(id),r=(el.querySelector('[contenteditable]')||el).getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}};
   const separate=(a,b)=>{const x=rect(a),y=rect(b);return {a,b,clear:x.right<=y.left+.5||y.right<=x.left+.5||x.bottom<=y.top+.5||y.bottom<=x.top+.5,x,y}};
   const pairs=${JSON.stringify({9:[['-vSC1QoDUj','yMtfZDTs_W'],['X6EzzlKlAG','rSU3WzKR1f'],['6eIUYrxeoo','TpeqYXGI4o'],['6eIUYrxeoo','1mItMsX3Ij']],37:[['Iy_tk9XxJW','63erIl1Kjz'],['63erIl1Kjz','JMB-PQNr2Y']],22:[['31VGLSVWCR','DJQehZdSUe'],['ewdpTrBR7K','fTlCD2AEsU'],['NR8tPaIHCg','L25I1WrIuf'],['L25I1WrIuf','F0Vt0SIMLg']],27:[['PkIwUz5OCH','-ZKkcjMgNY'],['0USJYnkQHu','-ZKkcjMgNY'],['YJa0VpWQY5','-ZKkcjMgNY'],['YJa0VpWQY5','vQeLfwLuU7']],79:[['Zc10Bkvzsg','Fqs2K144n2'],['Zc10Bkvzsg','tGeTfYG5fs']],70:[['ZtMWKMSdSH','NDcRfEGF2-'],['buWoldN4A-','NDcRfEGF2-'],['ZtMWKMSdSH','buWoldN4A-']],74:[['qUWH11qpW0','_N5E6HCBzC'],['m63fo8_lR3','MhAcqDma9S'],['m63fo8_lR3','pvNZHq33aO']] }[n]||[])};
   const result={pairs:pairs.map(p=>separate(...p))};
   if(${n}===32||${n}===75){const c=fd.querySelector('[data-cl-complete-calendar]'),g=c?.querySelector('.template-three');result.calendar={heading:c?.querySelector('[data-cl-calendar-heading]')?.textContent,weeks:c?.querySelector('[data-cl-calendar-weekdays]')?.children.length,dates:g&&[...g.children].filter(x=>!x.classList.contains('empty')).map(x=>x.textContent.trim()),selected:g?.querySelector('.colorF')?.textContent,columns:g&&getComputedStyle(g).gridTemplateColumns.split(' ').length,headings:c?.querySelectorAll('[data-cl-calendar-heading]').length}}
   if(${n}===74){const c=pick('GXuNvIQgBf').querySelector('.countdown');result.countdown=[...c.children].map(x=>({text:x.textContent,border:getComputedStyle(x).borderTopWidth,bg:getComputedStyle(x).backgroundColor}));result.caption=pick('m63fo8_lR3').textContent;}
   if(${n}===66){const root=fd.getElementById('root-page-container'),scale=root.getBoundingClientRect().width/root.offsetWidth;result.footerGap=(root.getBoundingClientRect().bottom-pick('NMMVnHqIyQ').getBoundingClientRect().bottom)/scale;}
   if(${n}===25)result.coverHidden=getComputedStyle(fd.querySelector('[data-cl-entry-cover]')).display==='none';
   return result;
 })()`);
 for(const p of checks.pairs)assert.equal(p.clear,true,'Overlap CL'+n+' '+p.a+' '+p.b+' '+JSON.stringify(p));
 if(checks.calendar){assert.equal(checks.calendar.weeks,7);assert.equal(checks.calendar.columns,7);assert.equal(checks.calendar.headings,1);assert.deepEqual(checks.calendar.dates,Array.from({length:n===32?31:30},(_,i)=>String(i+1)));assert.equal(checks.calendar.selected,n===32?'25':'28');assert.equal(checks.calendar.heading,n===32?'THÁNG 12 · 2025':'THÁNG 11 · 2026');}
 if(checks.countdown){assert.equal(checks.countdown.length,4);for(const [i,unit] of ['ngày','giờ','phút','giây'].entries()){assert.ok(checks.countdown[i].text.includes(unit));assert.ok(parseFloat(checks.countdown[i].border)>0&&parseFloat(checks.countdown[i].border)<3);}assert.equal(checks.caption,'Niềm hạnh phúc');}
 if(n===66)assert.ok(checks.footerGap>=25&&checks.footerGap<=85,'Footer gap '+checks.footerGap);
 if(n===25)assert.equal(checks.coverHidden,true);
 // Replaying the actual serialized repairs must be safe and respect an editor-owned box.
 const dirtyId=({9:'-vSC1QoDUj',22:'31VGLSVWCR',25:'fNxi45u3vq',27:'PkIwUz5OCH',32:'lIzcD16-jF',37:'Iy_tk9XxJW',66:'D2sEsVthdK',70:'ZtMWKMSdSH',74:'m63fo8_lR3',75:'sSSTgaPhSs',79:'Zc10Bkvzsg'})[n];
 const dirty=await ev(`(()=>{const target=fd.querySelector('[data-node-id="${dirtyId}"]');target.setAttribute('data-cl-dirty','true');target.style.setProperty('left','77px','important');target.style.setProperty('top','777px','important');target.style.setProperty('width','123px','important');target.style.setProperty('height','56px','important');const ed=target.querySelector('[contenteditable]');if(ed)ed.textContent='Editor custom caption';const script=[...fd.scripts].find(x=>x.textContent.includes('cl-25-entry-cover')&&x.textContent.includes('cl-74-countdown-cards'));if(!script)throw Error('Serialized repair missing');fd.defaultView.eval(script.textContent);return {left:target.style.left,top:target.style.top,width:target.style.width,height:target.style.height,text:ed?.textContent,calendars:fd.querySelectorAll('[data-cl-calendar-heading]').length,covers:fd.querySelectorAll('[data-cl-entry-cover]').length}})()`);
 assert.equal(dirty.left,'77px');assert.equal(dirty.top,'777px');assert.equal(dirty.width,'123px');assert.equal(dirty.height,'56px');if(dirty.text!==undefined)assert.equal(dirty.text,'Editor custom caption');assert.ok(dirty.calendars<=1);assert.ok(dirty.covers<=1);
 results[results.length-1].checks=checks;results[results.length-1].dirty=dirty;
 }
 console.log(mode,n,width);
 fs.writeFileSync(path.join(out,'inventory.json'),JSON.stringify(results,null,2));
 }
 }
 }finally{await send('Page.close');ws.close();stopChrome()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
