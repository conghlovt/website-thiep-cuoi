const fs=require('node:fs');const path=require('node:path');const{connect}=require('./browser.cjs');
(async()=>{const b=await connect();try{await b.viewport(1440,1000,false);await b.send('Emulation.setTouchEmulationEnabled',{enabled:false});
for(const reduced of[false,true]){const dir=path.join(__dirname,'motion',reduced?'reduced':'normal');fs.mkdirSync(dir,{recursive:true});const phases={};
await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
const record=async(name,action)=>{const frames=[];const off=b.on('Page.screencastFrame',event=>{const n=frames.length;const file=name+'-'+String(n).padStart(3,'0')+'.jpg';fs.writeFileSync(path.join(dir,file),Buffer.from(event.data,'base64'));frames.push({file,timestamp:event.metadata.timestamp,scrollY:event.metadata.scrollOffsetY});void b.send('Page.screencastFrameAck',{sessionId:event.sessionId});});await b.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:1440,maxHeight:1000,everyNthFrame:1});await b.wait(120);await action();await b.wait(1700);await b.send('Page.stopScreencast');off();phases[name]=frames;};
await b.navigate('/ve-lovea','!!document.querySelector(".lovea-about-page")');
await b.run('Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>{}))])');
await b.run('document.querySelector(".lovea-about-page").classList.remove("about-motion")');await b.wait(150);
// Replay the actual finite CSS entrance after assets decode, to isolate its
// frames from navigation/loading. Reduced mode executes the same action gate.
await record('arrival',()=>b.run('if(!matchMedia("(prefers-reduced-motion:reduce)").matches)document.querySelector(".lovea-about-page").classList.add("about-motion");true'));
await record('anchor',()=>b.run('document.querySelector(".about-hero button").click()'));
await b.run('document.querySelector(".about-audience-card").scrollIntoView({block:"center",behavior:"instant"})');await b.wait(850);
const rect=await b.run('(()=>{const r=document.querySelector(".about-audience-card").getBoundingClientRect();return{x:r.x+30,y:r.y+30}})()');
await record('hover',async()=>{await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',...rect});await b.wait(650);await b.leave()});
const data=await b.run('({reduced:matchMedia("(prefers-reduced-motion:reduce)").matches,focus:document.activeElement.id,activeAnimations:document.querySelector(".lovea-about-page").getAnimations({subtree:true}).filter(a=>a.playState==="running").map(a=>a.animationName),headerAnimations:document.querySelector(".lovea-about-header").getAnimations({subtree:true}).filter(a=>a.playState==="running").map(a=>a.animationName)})');
fs.writeFileSync(path.join(dir,'screencast-report.json'),JSON.stringify({capture:'Native Chrome CDP screencast fallback; Impeccable motion-capture could not reach its page-rest gate. Actual compositor frames, paired viewport/actions. Arrival replays the actual CSS entrance after images/fonts decode, isolating it from navigation/loading.',viewport:{width:1440,height:1000},...data,phases,limits:'Headless Chrome only; no physical-device FPS, production INP or cross-browser certification.'},null,2));console.log(reduced?'reduced':'normal',Object.fromEntries(Object.entries(phases).map(([k,v])=>[k,v.length])));
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
