const fs=require('fs');const {connect}=require('./browser.cjs');
(async()=>{const b=await connect();const r={checks:[],errors:[]};const check=(name,passed)=>r.checks.push({name,passed:!!passed});try{
  for(const width of [1440,390]){
    await b.viewport(width,1000,width<600);await b.send('Emulation.setTouchEmulationEnabled',{enabled:width<600});await b.navigate('/','!!document.querySelector(".lovea-home-ref-faq")');
    for(const [part,selector]of[['faq','.lovea-home-ref-faq'],['editor','.lovea-home-ref-editor']]){
      const present=await b.run(`!!document.querySelector(${JSON.stringify(selector)})`);if(!present)continue;
      await b.run(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center',behavior:'instant'})`);await b.wait(600);await b.run('document.fonts.ready');
      await b.run('Promise.race([Promise.all([...document.images].filter(i=>{const r=i.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0&&r.left<innerWidth&&r.right>0}).map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,2500))])');
      const s=await b.send('Page.captureScreenshot',{format:'jpeg',quality:88,fromSurface:true,captureBeyondViewport:false});fs.writeFileSync(__dirname+`/evidence/final-chrome-${part}-${width}.jpg`,Buffer.from(s.data,'base64'));
    }
    await b.press('Tab','Tab',9);await b.run('document.querySelector(".lovea-home-ref-faq-list summary").focus()');await b.press('Enter','Enter',13);
    check(`native FAQ opens with Enter ${width}`,await b.run('document.querySelector(".lovea-home-ref-faq-list details").open&&document.activeElement===document.querySelector(".lovea-home-ref-faq-list summary")'));
    check(`FAQ keyboard focus is visible ${width}`,await b.run('getComputedStyle(document.activeElement).outlineStyle!=="none"&&parseFloat(getComputedStyle(document.activeElement).outlineWidth)>=2'));
    await b.press(' ','Space',32);check(`native FAQ closes with Space ${width}`,await b.run('!document.querySelector(".lovea-home-ref-faq-list details").open'));
    const poster=await b.run('(()=>{const p=document.querySelector(".lovea-home-ref-faq-poster"),r=p.getBoundingClientRect(),c=p.querySelector(".lovea-home-ref-faq-poster-copy").getBoundingClientRect(),i=p.querySelector(".lovea-home-ref-faq-poster-icon").getBoundingClientRect();return{poster:{top:r.top,height:r.height,bottom:r.bottom},copy:{top:c.top,bottom:c.bottom},icon:{top:i.top,bottom:i.bottom},touchHeight:document.querySelector(".lovea-home-ref-device-link").getBoundingClientRect().height}})()');r[`poster${width}`]=poster;check(`editor link touch target ${width}`,poster.touchHeight>=44);
  }
  r.errors=b.exceptions;r.allPassed=r.checks.every(c=>c.passed)&&r.errors.length===0;fs.writeFileSync(__dirname+'/section-checks.json',JSON.stringify(r,null,2));console.log(JSON.stringify(r));if(!r.allPassed)process.exitCode=1;
}finally{await b.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
