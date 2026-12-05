const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {connect}=require('./browser.cjs');
(async()=>{
 const b=await connect(),report={sequences:[],limitations:['Native motion tool did not reach rest in either normal or reduced mode; the precise cause is unconfirmed. Paired evidence uses continuous CDP screencast.','Composited frames and local event timestamps, not a hardware FPS certification.']};
 const root=path.join(__dirname,'motion');
 const sample=()=>b.run(`(()=>{const root=document.querySelector('.catalog-cinema-intro');const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height}};return{at:Date.now(),scrollY,mode:root.dataset.cinemaMotion,raf:root.dataset.cinemaRaf,layers:[...root.querySelectorAll('[data-cinema-depth]')].map(e=>({name:e.className,x:e.style.getPropertyValue('--cinema-x'),y:e.style.getPropertyValue('--cinema-y')})),search:rect('.catalog-cinema-search'),categories:rect('.catalog-cinema-categories'),header:rect('.lovea-header'),runningAnimations:root.getAnimations({subtree:true}).filter(a=>a.playState==='running').length}})()`);
 try{
  await b.viewport(1440,900);await b.send('Emulation.setTouchEmulationEnabled',{enabled:false});
  for(const reduced of [false,true]){
   const name=reduced?'reduced':'normal',directory=path.join(root,name);fs.mkdirSync(directory,{recursive:true});
   await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
   await b.send('Page.navigate',{url:'about:blank'});await b.until(`location.href==='about:blank'`);
   const frames=[],actions=[],states=[];
   const off=b.on('Page.screencastFrame',event=>{
    const file=String(frames.length).padStart(3,'0')+'.jpg';fs.writeFileSync(path.join(directory,file),Buffer.from(event.data,'base64'));
    frames.push({file,at:event.metadata.timestamp*1000});void b.send('Page.screencastFrameAck',{sessionId:event.sessionId});
   });
   await b.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:1440,maxHeight:900,everyNthFrame:2});
   actions.push({type:'navigate',at:Date.now()});await b.send('Page.navigate',{url:'http://127.0.0.1:5183/mau-thiep'});
   await b.until(`!!document.querySelector('.catalog-cinema-scene img')`);
   await b.run(`Promise.all([document.fonts.ready,...[...document.querySelectorAll('.catalog-cinema-intro img')].map(i=>i.decode().catch(()=>{}))])`);await b.wait(1000);
   const firstPaint=await b.run(`performance.timeOrigin+(performance.getEntriesByName('first-contentful-paint')[0]?.startTime||0)`);
   states.push({name:'settled entrance',...await sample()});
   const hold=async(label)=>{
    const shot=await b.send('Page.captureScreenshot',{format:'png'}),file=label+'.png';fs.writeFileSync(path.join(directory,file),Buffer.from(shot.data,'base64'));frames.push({file,at:await b.run('Date.now()'),label});
   };
   await hold('entrance-settled');
   actions.push({type:'pointer-to-art',at:await b.run('Date.now()')});await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1310,y:190});await b.wait(600);states.push({name:'pointer depth',...await sample()});await hold('pointer-settled');
   actions.push({type:'pointer-leave',at:await b.run('Date.now()')});await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:850});await b.wait(1200);states.push({name:'pointer restored',...await sample()});assert.equal(states.at(-1).raf,'idle');assert(states.at(-1).layers.every(l=>parseFloat(l.x)===0&&parseFloat(l.y)===0));await b.wait(250);states.push({name:'stationary idle dwell',...await sample()});assert.equal(states.at(-1).raf,'idle');
   actions.push({type:'native-wheel',at:await b.run('Date.now()')});await b.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:5,y:450,deltaX:0,deltaY:680});await b.wait(700);states.push({name:'scrolled below hero',...await sample()});await hold('scroll-settled');
   await b.send('Page.stopScreencast');off();
   // Blank about:blank frames before the application's first paint are not evidence.
   const visible=frames.filter(f=>f.at>=firstPaint);for(const f of frames.filter(f=>f.at<firstPaint))fs.unlinkSync(path.join(directory,f.file));
   for(const f of visible)f.relativeMs=+(f.at-actions[0].at).toFixed(1);
   assert.equal(states.at(-1).mode,'paused');
   assert(states[0].search.x===states[1].search.x&&states[0].search.y===states[1].search.y);
   const art=states[1].layers.find(e=>e.name==='catalog-cinema-scene');
   if(reduced)assert.equal(parseFloat(art.x)||0,0);else assert(Math.abs(parseFloat(art.x))>1);
   report.sequences.push({name,reduced,url:'http://localhost:5183/mau-thiep',viewport:[1440,900],directory:path.relative(__dirname,directory),firstPaint,actions,states,frames:visible});
  }
  report.status='passed';
 }finally{fs.writeFileSync(path.join(__dirname,'motion-report.json'),JSON.stringify(report,null,2));await b.close()}
 console.log(JSON.stringify({status:report.status,sequences:report.sequences.map(s=>({name:s.name,frames:s.frames.length,states:s.states.map(t=>({name:t.name,mode:t.mode,scrollY:t.scrollY}))}))}));
})().catch(e=>{console.error(e);process.exitCode=1});
