process.env.QA_BROWSER ||= 'chrome';process.env.QA_ORIGIN='http://localhost:5183';
const fs=require('node:fs');const path=require('node:path');const {connect}=require('./browser.cjs');
(async()=>{const b=await connect();const result=[];try{for(const width of [1024,1440,1920,768,390,360]){
 await b.viewport(width,width===1024?1536:width<500?844:1000,width<500);await b.navigate('/ho-tro','!!document.querySelector(".support-article-card")');await b.wait(700);
 const height=await b.run('document.documentElement.scrollHeight');for(let top=0;top<height;top+=700){await b.run(`window.scrollTo({top:${top},behavior:'instant'})`);await b.wait(45)}await b.wait(600);await b.run('window.scrollTo({top:0,behavior:"instant"})');await b.wait(300);
 const view=await b.run(`({width:innerWidth,height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth-innerWidth,title:document.title,h1:document.querySelectorAll('h1').length,regions:[...document.querySelectorAll('[data-support-region]')].map(n=>({id:n.dataset.supportRegion,y:n.getBoundingClientRect().y+scrollY,height:n.getBoundingClientRect().height})),broken:[...document.querySelectorAll('img')].filter(n=>n.getClientRects().length&&n.complete&&!n.naturalWidth).map(n=>n.getAttribute('src')),fallbacks:document.querySelectorAll('.lovea-image-fallback').length})`);
 result.push({...view,shot:await b.shot('support-'+width,true)});console.log(width,JSON.stringify(view));
}
 await b.viewport(1440,1000);await b.navigate('/ho-tro','!!document.querySelector(".support-article-card")');
 for(let i=0;i<4;i++){
  await b.run(`document.querySelectorAll('.support-process-tab')[${i}].click();document.querySelector('.support-process').scrollIntoView({block:'center',behavior:'instant'})`);
  await b.until(`[...document.querySelectorAll('.support-process-panel.is-active img')].every(n=>n.complete&&n.naturalWidth>0)`);await b.wait(700);
  result.push({state:i+1,shot:await b.shot('support-process-'+(i+1)),panel:await b.run(`({height:document.querySelector('.support-process-panels').getBoundingClientRect().height,title:document.querySelector('.support-process-panel.is-active h3').textContent})`)});
 }
 console.log('Final runtime errors:',b.exceptions.length);
}finally{await b.close();fs.writeFileSync(path.join(__dirname,'renders.json'),JSON.stringify(result,null,2));}})().catch(e=>{console.error(e.message);process.exitCode=1});
