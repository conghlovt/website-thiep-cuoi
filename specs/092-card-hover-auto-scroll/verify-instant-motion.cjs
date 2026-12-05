const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { connect } = require('./browser.cjs');
(async () => {
  const b=await connect(),report={sequences:[],limitations:['CDP screenshots and timestamps, not a hardware FPS benchmark.']};
  try{
    await b.viewport(1440);
    for(const [name,reduced,leave] of [['normal',false,false],['reduced',true,false],['return',false,true]]){
      await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduced?'reduce':'no-preference'}]});
      await b.leave();await b.navigate('/mau-thiep');
      await b.run(`document.querySelector('[data-card-preview]').scrollIntoView({block:'center',behavior:'instant'})`);await b.wait(400);
      const point=await b.run(`(()=>{const r=document.querySelector('[data-card-preview]').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+80}})()`);
      if(leave){await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await b.wait(350)}
      const directory=path.join(__dirname,'motion-instant',name);fs.mkdirSync(directory,{recursive:true});
      const box=await b.run(`(()=>{const r=document.querySelector('[data-card-preview]').getBoundingClientRect();return{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()`);
      const frames=[],start=Date.now();
      for(const [index,at] of [0,20,50,90,160,260,500,800,1100].entries()){
        if(index===1)await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',...(leave?{x:2,y:90}:point)});
        const delay=start+at-Date.now();if(delay>0)await b.wait(delay);
        const shot=await b.send('Page.captureScreenshot',{format:'png',clip:box,captureBeyondViewport:true});
        fs.writeFileSync(path.join(directory,index+'.png'),Buffer.from(shot.data,'base64'));
        const state=await b.run(`(()=>{const c=document.querySelector('[data-card-preview]'),t=c.querySelector('.card-interior-strip-track'),b=c.getBoundingClientRect(),m=t?new DOMMatrixReadOnly(t.style.transform):null;const indices=[...c.querySelectorAll('[data-card-preview-strip]')].map(e=>+e.dataset.cardPreviewStrip);return{phase:c.dataset.cardPreview,position:m&&indices.length?Math.min(...indices)*1000*m.m22-m.m42:null,instances:document.querySelectorAll('.card-interior-viewport').length,rect:{x:b.x,y:b.y,w:b.width,h:b.height}}})()`);
        frames.push({file:index+'.png',elapsed:Date.now()-start,...state});
      }
      if(reduced)assert(frames.filter(f=>f.position!==null).every(f=>Math.abs(f.position)<1));
      else if(!leave)assert(frames.at(-1).position>40);
      else assert(frames.at(-1).instances===0);
      assert(frames.every(f=>Object.keys(f.rect).every(k=>Math.abs(f.rect[k]-frames[0].rect[k])<=1)));
      report.sequences.push({name,reduced,leave,frames});
    }
    report.status='passed';
  }finally{fs.writeFileSync(path.join(__dirname,'motion-instant-report.json'),JSON.stringify(report,null,2));await b.close()}
  console.log(JSON.stringify({status:report.status,sequences:report.sequences.map(s=>({name:s.name,frames:s.frames.length}))}));
})().catch(e=>{console.error(e);process.exitCode=1});
