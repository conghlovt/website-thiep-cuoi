process.env.QA_BROWSER='chrome';process.env.QA_ORIGIN='http://localhost:5183';
const fs=require('node:fs'),path=require('node:path');const {connect}=require('./browser.cjs');
(async()=>{const b=await connect();const results=[];try{for(const width of [1440,390]){
 await b.viewport(width,width===390?844:960,width===390);
 for(const route of ['/screenshots/support117/index.html','/screenshots/support117/report.html']){
  await b.navigate(route,'!!document.querySelector("h1")');await b.wait(150);
  if(route.endsWith('index.html'))await b.until('document.querySelector("img").complete&&document.querySelector("img").naturalWidth>0');
  const data=await b.run(`({title:document.title,overflow:document.documentElement.scrollWidth-innerWidth,images:document.querySelectorAll('img').length,report:[...document.querySelectorAll('a')].some(n=>n.getAttribute('href')==='report.html'),stale:document.body.textContent.includes('F1 partial'),has1734:document.body.textContent.includes('1734px')})`);
  const passed=data.overflow<=0&&!data.stale&&data.has1734&&(route.endsWith('index.html')?data.images===10&&data.report:true);results.push({width,route,...data,passed});
 }
}results.push({runtimeErrors:b.exceptions.length,passed:b.exceptions.length===0});
}finally{await b.close();fs.writeFileSync(path.join(__dirname,'delivery.json'),JSON.stringify(results,null,2));console.log(JSON.stringify(results));if(results.some(r=>!r.passed))process.exitCode=1}})().catch(e=>{console.error(e.message);process.exitCode=1});
