process.env.QA_BROWSER='edge'; process.env.QA_ORIGIN='http://localhost:5183';
const fs=require('node:fs');const path=require('node:path');const {connect}=require('./browser.cjs');
(async()=>{const b=await connect();const checks=[];let releaseChunk;
const check=(name,data,passed)=>{checks.push({name,passed,...data});console.log(name,passed?'PASS':'FAIL',JSON.stringify(data));};
try{
 await b.viewport(390,844,true);await b.send('Network.enable');await b.send('Network.setCacheDisabled',{cacheDisabled:true});
 const off=b.on('Fetch.requestPaused',e=>{if(e.request.url.includes('loadSupportArticles'))releaseChunk=()=>b.send('Fetch.continueRequest',{requestId:e.requestId});else b.send('Fetch.continueRequest',{requestId:e.requestId})});
 await b.send('Fetch.enable',{patterns:[{urlPattern:'*loadSupportArticles*',requestStage:'Request'}]});
 await b.navigate('/ho-tro','document.querySelectorAll(".support-article-skeleton").length===5');
 check('Actual pending module displays five skeletons, keeps search enabled',{},await b.run('document.querySelectorAll(".support-article-skeleton").length===5&&!document.querySelector("#support-query").disabled'));
 await b.shot('support-loading-mobile');await b.until('!!document.querySelector("#support-query")');
 await releaseChunk();await b.until('document.querySelectorAll(".support-article-card").length===5');off();await b.send('Fetch.disable');
 check('Skeleton resolves to five real articles',{},true);
 await b.viewport(1440,960,false);await b.navigate('/ho-tro','!!document.querySelector(".support-article-card")');
 const before=await b.run('(()=>{const r=document.querySelector(".support-hero-copy").getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})()');
 await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1100,y:180});await b.wait(500);
 const motion=await b.run('({x:document.querySelector(".support-hero").style.getPropertyValue("--support-x"),y:document.querySelector(".support-hero").style.getPropertyValue("--support-y"),scene:getComputedStyle(document.querySelector(".support-hero-scene")).transform,text:(()=>{const r=document.querySelector(".support-hero-copy").getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}})()})');
 check('Fine pointer moves decoration while text/search remain fixed',{before,motion},!!motion.x&&motion.scene!=='none'&&JSON.stringify(before)===JSON.stringify(motion.text));
 await b.run('window.scrollTo({top:1100,behavior:"instant"})');await b.wait(300);
 check('Offscreen hero clears parallax variables',{},await b.run('!document.querySelector(".support-hero").style.getPropertyValue("--support-x")'));
 await b.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await b.run('window.scrollTo({top:0,behavior:"instant"})');await b.wait(150);
 await b.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:1090,y:170});await b.wait(120);
 const reduced=await b.run('({root:document.querySelector(".lovea-support-page").className,scene:getComputedStyle(document.querySelector(".support-hero-scene")).transform,x:document.querySelector(".support-hero").style.getPropertyValue("--support-x"),anim:[...document.querySelectorAll(".support-reveal-in,.support-process-panel.is-active")].map(n=>getComputedStyle(n).animationName)})');
 check('Reduced motion removes parallax/reveal animations',{reduced},!reduced.root.includes('support-motion')&&reduced.scene==='none'&&!reduced.x&&reduced.anim.every(n=>n==='none'));
 await b.run('document.querySelectorAll(".support-process-tab")[3].click();document.querySelector(".support-faq-question").click()');
 check('Reduced motion preserves tabs/FAQ functionality',{},await b.run('document.querySelectorAll(".support-process-tab")[3].getAttribute("aria-selected")==="true"&&document.querySelector(".support-faq-question").getAttribute("aria-expanded")==="true"'));
 const seo=await b.run(`({title:document.title,canonical:document.querySelector('link[rel=canonical]')?.href,h1:document.querySelectorAll('h1').length,data:JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)})`);
 check('Metadata/canonical and structured data reflect the real support route',{seo},seo.title==='Trung tâm hỗ trợ | Lovea'&&seo.canonical==='http://localhost:5183/ho-tro'&&seo.h1===1&&seo.data['@graph'].find(n=>n['@type']==='FAQPage').mainEntity.length===5);
 await b.send('Emulation.setEmulatedMedia',{features:[]});
 const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8'));
 for(const route of ['/','/ve-lovea','/mau-thiep','/bang-gia']){
  await b.navigate(route,'!!document.querySelector("h1")');await b.wait(250);
  const styles=await b.run(`(()=>{return ['.lovea-header-inner','.lovea-brand','h1','.lovea-footer'].map(selector=>{const n=document.querySelector(selector);if(!n)return{selector,absent:true};const r=n.getBoundingClientRect(),s=getComputedStyle(n);return{selector,width:r.width,height:r.height,font:s.font,fontSize:s.fontSize,color:s.color,background:s.backgroundColor}})})()`);
  const old=baseline.find(n=>n.route===route&&n.width===1440).styles;
  const differences=styles.flatMap((s,i)=>Object.keys(s).filter(k=>typeof s[k]==='number'?Math.abs(s[k]-old[i][k])>.1:s[k]!==old[i][k]).map(k=>({selector:s.selector,key:k,before:old[i][k],after:s[k]})));
  check('Unchanged route geometry/styles after Support CSS loads: '+route,{differences},differences.length===0);
 }
 check('No runtime exceptions in loading/motion/route checks',{count:b.exceptions.length},b.exceptions.length===0);
}catch(e){check('Extras completed',{error:e.message},false)}finally{await b.close();fs.writeFileSync(path.join(__dirname,'extras.json'),JSON.stringify(checks,null,2));if(checks.some(c=>!c.passed))process.exitCode=1;}})();
