const fs=require('node:fs');
const {connect}=require('./browser.cjs');
(async()=>{
  const browser=await connect();
  const result={origin:'http://127.0.0.1:5184',bundle:'vite production preview',fixture:false,checks:[]};
  const check=(name,passed)=>result.checks.push({name,passed:!!passed});
  try{
    for(const width of [1440,390]){
      await browser.viewport(width,1000,width<600);
      await browser.run('window.__productionOld=true');
      await browser.send('Page.navigate',{url:result.origin+'/'});
      await browser.until('!window.__productionOld&&!!document.querySelector(".lovea-home-reference")');
      await browser.run('document.fonts.ready');await browser.wait(700);
      const data=await browser.run(`(()=>({regions:[...document.querySelectorAll('[data-lovea-region]')].map(n=>n.dataset.loveaRegion),overflow:document.documentElement.scrollWidth>innerWidth,h1:document.querySelectorAll('h1').length,hero:document.querySelector('.lovea-home-ref-hero-media img')?.naturalWidth>0,rows:document.querySelectorAll('.lovea-wall-row').length,hasFeatureAnchor:!!document.getElementById('lovea-features-title'),canonical:document.querySelector('link[rel=canonical]')?.href}))()`);
      check(`production13regions${width}`,JSON.stringify(data.regions)===JSON.stringify(Array.from({length:13},(_,i)=>'R'+String(i+1).padStart(2,'0'))));
      check(`productionlayout${width}`,!data.overflow&&data.h1===1&&data.hero&&data.rows===2&&data.hasFeatureAnchor);
      check(`productioncanonical${width}`,data.canonical===result.origin+'/');
      await browser.run('document.querySelector(".lovea-home-ref-faq summary").scrollIntoView({block:"center",behavior:"instant"});document.querySelector(".lovea-home-ref-faq summary").focus()');
      await browser.press('Enter','Enter',13);
      check(`productionFAQEnter${width}`,await browser.run('document.querySelector(".lovea-home-ref-faq details").open'));
      await browser.press(' ','Space',32);
      check(`productionFAQSpace${width}`,await browser.run('!document.querySelector(".lovea-home-ref-faq details").open'));
      check(`productionnoFakePlayer${width}`,await browser.run('document.querySelectorAll(".lovea-home-reference video").length===0&&![...document.querySelectorAll(".lovea-home-reference button")].some(b=>/Xem video|Phát video/i.test(b.textContent))'));
    }
    result.runtimeErrors=browser.exceptions;result.allPassed=result.checks.every(c=>c.passed)&&!result.runtimeErrors.length;
    fs.writeFileSync(__dirname+'/production-results.json',JSON.stringify(result,null,2));
    console.log(JSON.stringify({checks:result.checks.length,allPassed:result.allPassed,failed:result.checks.filter(c=>!c.passed),runtimeErrors:result.runtimeErrors}));
    if(!result.allPassed)process.exitCode=1;
  }finally{await browser.close();}
})().catch(e=>{console.error(e.message);process.exitCode=1});
