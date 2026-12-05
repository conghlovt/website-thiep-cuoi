const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { connect } = require('./browser.cjs');
const baseline = process.argv.includes('--baseline');
const mode = baseline ? 'baseline' : 'final';
const engine = process.env.QA_BROWSER === 'edge' ? 'edge' : 'chrome';
const root = path.resolve(__dirname, '../../..');
const output = name => path.join(__dirname, name);
const source = 'THIEP_CUOI_ONL/fe/web/src/';
const frozenRoots = ['features/marketing/LoveaCollections.tsx','features/marketing/useWallInteraction.ts','components/common/ShowcaseVisual.tsx','styles/lovea-template-rails.css','components/common/card-preview','components/common/InteriorHoverPreview.tsx','components/common/TemplateInteriorPoster.tsx','features/invitation/animations'];
const hashFiles = () => {
  const files = [];
  const visit = entry => { const stat=fs.statSync(path.join(root,entry));if(stat.isDirectory())for(const name of fs.readdirSync(path.join(root,entry)))visit(entry+'/'+name);else files.push(entry); };
  frozenRoots.forEach(entry=>visit(source+entry));
  return Object.fromEntries(files.sort().map(file=>[file,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')]));
};
const stateExpression = `(()=>({running:document.querySelector('.lovea-template-wall')?.dataset.running,paused:document.querySelector('.lovea-template-wall')?.dataset.paused,scrollY,rows:[...document.querySelectorAll('.lovea-wall-track')].map(t=>({x:new DOMMatrixReadOnly(getComputedStyle(t).transform).m41,play:getComputedStyle(t).animationPlayState,time:t.getAnimations()[0]?.currentTime,name:getComputedStyle(t).animationName,direction:getComputedStyle(t).animationDirection,duration:getComputedStyle(t).animationDuration,gesture:t.closest('.lovea-wall-row').dataset.gesture,active:t.querySelectorAll('[data-card-preview="active"]').length}))}))()`;

(async()=>{
  fs.mkdirSync(output('evidence'),{recursive:true});
  const report={mode,engine,checks:[],viewports:[],errors:[],badImages:[],badLinks:[],frozen:hashFiles()};
  const save=()=>fs.writeFileSync(output(`${mode}-${engine}.json`),JSON.stringify(report,null,2));
  if(baseline)fs.writeFileSync(output('frozen-source-hashes.json'),JSON.stringify(report.frozen,null,2));
  else {const before=JSON.parse(fs.readFileSync(output('frozen-source-hashes.json'),'utf8'));report.frozenChanges=Object.keys(before).filter(k=>before[k]!==report.frozen[k]);}
  save();
  const browser=await connect();
  let stage='initialization';
  const check=(name,passed,details)=>{report.checks.push({name,passed:!!passed,...(details?{details}:{})});save();};
  const shoot=async(name,full=false)=>{
    if(process.env.QA_CAPTURE!=='true')return;
    await browser.run('document.fonts.ready');
    await browser.run('Promise.race([Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0}).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))])');
    await browser.wait(180);
    const params={format:'jpeg',quality:82,fromSurface:true,captureBeyondViewport:full};
    if(full){const m=await browser.run('({width:innerWidth,height:document.documentElement.scrollHeight})');params.clip={x:0,y:0,width:m.width,height:m.height,scale:1};}
    const shot=await browser.send('Page.captureScreenshot',params);fs.writeFileSync(output(`evidence/${mode}-${engine}-${name}.jpg`),Buffer.from(shot.data,'base64'));
  };
  const settleImages=async()=>{
    await browser.run('document.fonts.ready');
    await browser.run('(async()=>{const height=document.documentElement.scrollHeight;for(let y=0;y<height;y+=700){scrollTo({top:y,behavior:"instant"});await new Promise(r=>setTimeout(r,90));}scrollTo({top:0,behavior:"instant"});await Promise.race([Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0}).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))]);})()');
    await browser.wait(250);
  };
  const wallIntoView=async()=>{
    await browser.run('(()=>{const w=document.querySelector(".lovea-wall-rows");scrollTo({top:scrollY+w.getBoundingClientRect().top-120,behavior:"instant"});})()');
    await browser.until('document.querySelector(".lovea-template-wall").dataset.running==="true"');
    await browser.wait(350);
  };
  const pointer=async(x,y)=>browser.send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y});
  const metrics=async()=>browser.run(stateExpression);
  const click=async selector=>{
    const p=await browser.run(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await browser.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await browser.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});
  };
  try{
    stage='baseline captures';
    await browser.viewport(1440,1000,false);await browser.navigate('/','!!document.querySelector(".lovea-template-wall")');
    await settleImages();
    await shoot('hero-desktop');if(!baseline)await shoot('home-desktop-full',true);
    if(baseline){await browser.viewport(390,844,true);await browser.send('Emulation.setTouchEmulationEnabled',{enabled:true});await browser.navigate('/','!!document.querySelector(".lovea-template-wall")');await settleImages();await shoot('hero-mobile');}
    if(!baseline){
      stage='responsive matrix';
      for(const width of [320,375,390,430,768,1024,1280,1440,1920]){
        await browser.viewport(width,width<600?844:1000,width<600);await browser.send('Emulation.setTouchEmulationEnabled',{enabled:width<1024});
        await browser.navigate('/','!!document.querySelector(".lovea-template-wall")');await settleImages();
        const m=await browser.run('(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,h1:document.querySelectorAll("h1").length,rows:document.querySelectorAll(".lovea-wall-row").length,images:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.getAttribute("src")),fontStatus:document.fonts.status,sections:[...document.querySelectorAll("main section")].map(s=>s.id||s.className),homeNav:[...document.querySelectorAll(".lovea-header nav a")].some(a=>a.textContent.trim()==="Trang chủ")}))()');
        report.viewports.push(m);check(`responsive ${width}`,m.scrollWidth<=m.width&&m.h1===1&&m.rows===2&&m.fontStatus==='loaded'&&m.images.length===0&&!m.homeNav,m);
        if([390,768,1440,1920].includes(width)){await shoot(`home-${width}-full`,true);await shoot(`hero-${width}`);}
      }
      check('frozen marquee source is byte-identical',report.frozenChanges.length===0,report.frozenChanges);
    }
    stage='marquee motion';
    await browser.viewport(1440,1000,false);await browser.send('Emulation.setTouchEmulationEnabled',{enabled:false});await browser.navigate('/','!!document.querySelector(".lovea-template-wall")');await wallIntoView();await pointer(5,90);
    await browser.run('window.__qaRows=[...document.querySelectorAll(".lovea-wall-track")];window.__qaAnimations=window.__qaRows.map(t=>t.getAnimations()[0])');
    const a=await metrics();await browser.wait(650);const b=await metrics();
    report.motionIdle={a,b};check('two rows move in opposite directions',a.rows.length===2&&b.rows[0].x<a.rows[0].x&&b.rows[1].x>a.rows[1].x,{a:a.rows,b:b.rows});
    const ancestors=await browser.run('(()=>{const a=[];for(let e=document.querySelector(".lovea-template-wall");e&&e!==document.body;e=e.parentElement){const s=getComputedStyle(e);a.push({tag:e.tagName,classes:e.className,transform:s.transform,translate:s.translate,scale:s.scale,animations:e.getAnimations().filter(x=>x.effect?.target===e).length})}return a})()');
    check('marquee and ancestors receive no extra transform animation',ancestors.every(a=>a.transform==='none'&&a.translate==='none'&&a.scale==='none'&&a.animations===0),ancestors);
    const cardPoint=await browser.run('(()=>{const row=document.querySelector(".lovea-wall-row");const c=[...row.querySelectorAll(".lovea-showcase-visual")].find(c=>{const r=c.getBoundingClientRect();return r.left>100&&r.right<innerWidth-100});const r=c?.getBoundingClientRect();return r?{x:r.left+r.width*.5,y:Math.max(130,r.top+Math.min(120,r.height/3)),valid:true}:{x:innerWidth*.55,y:150,valid:false};})()');
    await pointer(cardPoint.x,cardPoint.y);await browser.wait(560);
    const preview=await metrics();check('deliberate hover pauses only the interacted row',cardPoint.valid&&preview.rows.filter(r=>r.active>0).length===1&&preview.rows.filter(r=>r.play==='paused').length===1,preview);
    const beforeWheel=await metrics();
    await browser.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:cardPoint.x,y:cardPoint.y,deltaX:0,deltaY:75});await browser.wait(450);const afterWheel=await metrics();
    check('vertical wheel leaves horizontal animation running',afterWheel.rows.every(r=>r.play==='running'&&r.active===0),{before:beforeWheel,after:afterWheel});
    await pointer(4,91);await browser.wait(600);
    await browser.run('scrollBy({top:30,behavior:"instant"})');
    const p=await browser.run('(()=>{const r=document.querySelector(".lovea-wall-row").getBoundingClientRect();return{x:innerWidth*.5,y:Math.max(130,r.top+100)}})()');
    await pointer(p.x,p.y);await browser.wait(260);await browser.run('scrollBy({top:1,behavior:"instant"})');await browser.wait(1200);
    const still=await metrics();check('stationary pointer does not restart chained previews after scrolling',still.rows.every(r=>r.active===0&&r.play==='running'),still);
    await pointer(2,90);
    check('scroll and pointer input keep original DOM and animation instances',await browser.run('window.__qaRows.every((t,i)=>t===document.querySelectorAll(".lovea-wall-track")[i]&&t.getAnimations()[0]===window.__qaAnimations[i])'));
    await shoot('marquee-desktop');
    stage='performance sample';
    await browser.send('Performance.enable');const perfBefore=await browser.send('Performance.getMetrics');
    report.frameSample=await browser.run('(async()=>{const gaps=[];const long=[];const po=new PerformanceObserver(list=>list.getEntries().forEach(e=>long.push({start:e.startTime,duration:e.duration})));po.observe({type:"longtask",buffered:false});await new Promise(resolve=>{let last=performance.now(),start=last;function frame(now){gaps.push(now-last);last=now;if(now-start<3000)requestAnimationFrame(frame);else resolve();}requestAnimationFrame(frame);});po.disconnect();gaps.sort((a,b)=>a-b);return{sampleMs:3000,frames:gaps.length,p50:gaps[Math.floor(gaps.length*.5)],p95:gaps[Math.floor(gaps.length*.95)],max:Math.max(...gaps),gapsOver50:gaps.filter(x=>x>50).length,longTasks:long};})()');
    const perfAfter=await browser.send('Performance.getMetrics');const get=(a,name)=>a.metrics.find(m=>m.name===name)?.value||0;
    report.performanceDelta=Object.fromEntries(['TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration','LayoutCount','RecalcStyleCount'].map(k=>[k,get(perfAfter,k)-get(perfBefore,k)]));
    if(!baseline&&engine==='chrome'){
      let complete;const tracingComplete=new Promise(resolve=>{complete=resolve});const removeTrace=browser.on('Tracing.tracingComplete',event=>complete(event));
      try{
        await browser.send('Tracing.start',{categories:'devtools.timeline,toplevel,blink.user_timing',transferMode:'ReturnAsStream'});await browser.wait(2200);await browser.send('Tracing.end');
        const done=await tracingComplete;let trace='';for(;;){const chunk=await browser.send('IO.read',{handle:done.stream});trace+=chunk.base64Encoded?Buffer.from(chunk.data,'base64').toString():chunk.data;if(chunk.eof)break;}await browser.send('IO.close',{handle:done.stream});
        fs.writeFileSync(output('final-chrome.trace.json'),trace);const events=JSON.parse(trace).traceEvents||[];
        report.trace={sampleMs:2200,eventCount:events.length,layout:events.filter(e=>e.name==='Layout').length,paint:events.filter(e=>e.name==='Paint').length,runTasksOver50ms:events.filter(e=>e.name==='RunTask'&&e.dur>50000).length,droppedFrameEvents:events.filter(e=>e.name==='DroppedFrame').length,limits:'Separate short headless software-rendering trace; trace event counts are not a claim of physical GPU dropped-frame performance.'};
      }finally{removeTrace();}
    }
    stage='touch and reduced motion';
    await browser.viewport(390,844,true);await browser.send('Emulation.setTouchEmulationEnabled',{enabled:true});await browser.navigate('/','!!document.querySelector(".lovea-template-wall")');await wallIntoView();
    const touchPoint=await browser.run('(()=>{const r=document.querySelector(".lovea-wall-row").getBoundingClientRect();return{x:innerWidth*.6,y:Math.max(130,r.top+90)}})()');
    await browser.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touchPoint]});await browser.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await browser.wait(450);
    const touched=await metrics();check('tap activates one card preview on phone',touched.rows.reduce((n,r)=>n+r.active,0)===1,touched);
    await browser.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:5,y:90}]});await browser.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await browser.wait(500);
    const yBefore=await browser.run('scrollY');
    await browser.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[touchPoint]});
    for(let i=1;i<=5;i++){await browser.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touchPoint.x,y:touchPoint.y-i*25}]});await browser.wait(25);}
    await browser.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await browser.wait(400);
    const swiped=await metrics();check('vertical touch swipe scrolls page without activating preview',swiped.scrollY>yBefore&&swiped.rows.every(r=>r.active===0),{before:yBefore,after:swiped});
    await wallIntoView();
    const panPoint=await browser.run('(()=>{const r=document.querySelector(".lovea-wall-row").getBoundingClientRect();return{x:innerWidth*.8,y:Math.max(130,r.top+90)}})()');
    const scrollBefore=await browser.run('document.querySelector(".lovea-wall-row").scrollLeft');
    await browser.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[panPoint]});
    for(let i=1;i<=5;i++){await browser.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:panPoint.x-i*35,y:panPoint.y}]});await browser.wait(25);}
    await browser.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await browser.wait(600);
    const panned=await browser.run('({left:document.querySelector(".lovea-wall-row").scrollLeft,active:document.querySelectorAll(".lovea-wall-row [data-card-preview=active]").length})');
    check('horizontal touch swipe pans its row without preview',panned.left>scrollBefore&&panned.active===0,{before:scrollBefore,after:panned});
    await browser.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[panPoint]});await browser.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await browser.wait(250);
    check('touch cancel releases row interaction',await browser.run('[...document.querySelectorAll(".lovea-wall-row")].every(r=>r.dataset.gesture!=="true")'));
    await browser.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await browser.wait(150);
    const reduced=await metrics();check('reduced motion disables marquee animation without removing both rows',reduced.rows.length===2&&reduced.rows.every(r=>r.name==='none'),reduced);
    await shoot('reduced-motion-mobile');await browser.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    stage='internal links';
    if(!baseline){const links=await browser.run('[...new Set([...document.querySelectorAll("main a[href],header a[href],footer a[href]")].map(a=>a.getAttribute("href")).filter(h=>h.startsWith("/")&&!h.startsWith("//")))]');for(const href of links){try{const r=await fetch('http://localhost:5183'+href,{method:'HEAD'});if(!r.ok)report.badLinks.push({href,status:r.status});}catch{report.badLinks.push({href,status:'failed'});}}check('internal URLs respond successfully',report.badLinks.length===0,report.badLinks);}
    report.errors=browser.exceptions;report.allPassed=report.checks.every(c=>c.passed)&&report.errors.length===0;save();console.log(JSON.stringify({mode,engine,checks:report.checks.length,failures:report.checks.filter(c=>!c.passed),errors:report.errors.length,allPassed:report.allPassed}));if(!report.allPassed)process.exitCode=1;
  }catch(error){report.stage=stage;report.failure=error.message;report.errors=browser.exceptions;report.allPassed=false;save();try{await shoot('failure')}catch{}throw error;}
  finally{await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1});
