// Continuous composited frames avoid screenshot round trips skipping a 160ms exit.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {connect}=require('./browser.cjs');
(async()=>{
 const b=await connect(),report={sequences:[],limitations:['Composited screencast frames, not a hardware FPS certification.']};
 try{
  await b.viewport(1440);
  for(const [name,reduced,leaving] of [['normal',false,false],['reduced',true,false],['return',false,true]]){
   await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
   await b.leave();await b.navigate('/mau-thiep');await b.run(`document.querySelector('[data-card-preview]').scrollIntoView({block:'center',behavior:'instant'})`);await b.wait(500);
   const point=await b.run(`(()=>{const r=document.querySelector('[data-card-preview]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+80}})()`);
   if(leaving){await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await b.wait(300)}
   await b.run(`(()=>{window.__motionEvents=[];const log=(type,extra={})=>window.__motionEvents.push({type,at:Date.now(),...extra});const c=document.querySelector('[data-card-preview]');for(const event of ['pointerenter','pointerleave','focusin','focusout'])c.addEventListener(event,e=>log(event,{target:e.target.className}));document.addEventListener('visibilitychange',()=>log('visibility',{hidden:document.hidden}));new MutationObserver(()=>log('phase',{phase:c.dataset.cardPreview})).observe(c,{attributes:true,attributeFilter:['data-card-preview']})})()`);
   const directory=path.join(__dirname,'motion-stream',name);fs.mkdirSync(directory,{recursive:true});
   const region=await b.run(`(()=>{const r=document.querySelector('[data-card-preview]').getBoundingClientRect();return{x:Math.max(0,Math.round(r.x-24)),y:Math.max(0,Math.round(r.y-24)),width:Math.round(r.width*2+72),height:Math.round(r.height+48)}})()`);
   const frames=[],actions=[];
   const off=b.on('Page.screencastFrame',e=>{
    const file=String(frames.length).padStart(3,'0')+'.jpg';
    fs.writeFileSync(path.join(directory,file),Buffer.from(e.data,'base64'));
    frames.push({file,at:e.metadata.timestamp*1000});void b.send('Page.screencastFrameAck',{sessionId:e.sessionId});
   });
   await b.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:1440,maxHeight:1000,everyNthFrame:1});await b.wait(160);
   const action=async(type,params)=>{actions.push({type,at:await b.run('Date.now()')});await b.send('Input.dispatchMouseEvent',params)};
   await action(leaving?'leave':'hover',{type:'mouseMoved',...(leaving?{x:2,y:90}:point)});
   await b.wait(leaving?450:950);
   const hold=await b.run(`({phase:document.querySelector('[data-card-preview]').dataset.cardPreview,transform:document.querySelector('.card-interior-strip-track')?.style.transform})`);
   if(reduced){
    assert.equal(hold.phase,'active');
    const snapshot=await b.send('Page.captureScreenshot',{format:'jpeg',quality:90});fs.writeFileSync(path.join(directory,'hold.jpg'),Buffer.from(snapshot.data,'base64'));frames.push({file:'hold.jpg',at:await b.run('Date.now()')});
    const p=await b.run(`(()=>{const r=document.querySelector('.card-preview-manual-step').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);
    await action('manual-step-pointer',{type:'mouseMoved',...p});await action('manual-step-down',{type:'mousePressed',button:'left',clickCount:1,...p});await action('manual-step-up',{type:'mouseReleased',button:'left',clickCount:1,...p});await b.wait(300);
    assert(await b.run(`document.querySelector('.card-interior-strip-track').style.transform!==${JSON.stringify(hold.transform)}`));
   }
   await b.send('Page.stopScreencast');off();
   const events=await b.run('window.__motionEvents');
   report.sequences.push({name,reduced,leaving,directory:path.relative(__dirname,directory),region,actions,events,hold,frames});
  }
  report.status='passed';
 }finally{fs.writeFileSync(path.join(__dirname,'motion-stream-report.json'),JSON.stringify(report,null,2));await b.close()}
 console.log(JSON.stringify({status:report.status,sequences:report.sequences.map(s=>({name:s.name,frames:s.frames.length,events:s.events}))}));
})().catch(e=>{console.error(e);process.exitCode=1});
