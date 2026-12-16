const fs=require('node:fs');
const path=require('node:path');
const {connect}=require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');
const allTemplates=require('../../fe/web/src/services/fullTemplateCatalog.json');
const catalog=process.env.QA_TEMPLATE_IDS?allTemplates.filter(item=>process.env.QA_TEMPLATE_IDS.split(',').includes(item.id)):allTemplates;
const width=Number(process.env.QA_WIDTH||1440);
const origin=process.env.QA_ORIGIN||'http://localhost:5183';
const reportPath=path.resolve(__dirname,`../../../specs/123-pricing-entitlements/editor-open-report${origin.includes('localhost')?'':'-lan'}${width===1440?'':'-'+width}.json`);
(async()=>{
 const results=[];let next=0;
 const first=await connect();
 const browsers=[first,await connect(),await connect(),await connect()];
 try{
  await Promise.all(browsers.map(async b=>{
   await b.viewport(width,1000,width<768);
   if(process.env.QA_SPA==='true'){await b.send('Page.navigate',{url:origin+'/mau-thiep'});await b.until('!!document.querySelector("#root")');}
   while(next<catalog.length){
    const item=catalog[next++],started=Date.now(),exceptionStart=b.exceptions.length;
    try{
     const route='/editor-template/'+encodeURIComponent(item.id);
     if(process.env.QA_SPA==='true')await b.run(`history.pushState({},'',${JSON.stringify(route)});window.dispatchEvent(new PopStateEvent('popstate'))`);
     else {
      await b.run('window.__qaPreviousEditorDocument=true');
      await b.send('Page.navigate',{url:origin+route});
      await b.until('!window.__qaPreviousEditorDocument && (!!document.querySelector("iframe") || !!document.querySelector(".editor-route-recovery"))');
     }
     await b.until(`(document.querySelector('iframe')?.getAttribute('src')?.split('?')[0]===${JSON.stringify(item.demoUrl.split('?')[0])}&&document.querySelector('iframe')?.style.opacity==='1')||!!document.querySelector('.editor-route-recovery')||document.body.innerText.includes('Mẫu thiệp chưa tải xong')`,24000);
     const state=await b.run(`(()=>{const f=document.querySelector('iframe'),d=f?.contentDocument;return {ready:f?.style.opacity==='1',nodes:d?.querySelectorAll('[data-node-id]').length||0,root:!!d?.querySelector('#root-page-container'),text:document.body.innerText.slice(-1200),url:f?.getAttribute('src')}})()`);
     const correctSource=state.url?.split('?')[0]===item.demoUrl.split('?')[0];
     results.push({id:item.id,ready:state.ready&&correctSource,nodes:state.nodes,root:state.root,url:state.url,ms:Date.now()-started,...(!state.ready||!correctSource?{text:state.text}:{}),exceptions:b.exceptions.slice(exceptionStart).map(e=>e.exception?.description||e.text)});
    }catch(error){results.push({id:item.id,ready:false,error:String(error),ms:Date.now()-started,exceptions:b.exceptions.slice(exceptionStart).map(e=>e.exception?.description||e.text)});}
    fs.writeFileSync(reportPath,JSON.stringify({total:catalog.length,checked:results.length,passed:results.filter(r=>r.ready).length,failed:results.filter(r=>!r.ready).length,results},null,2));
    if(results.length%10===0)console.log(`${results.length}/${catalog.length}; failed ${results.filter(r=>!r.ready).length}`);
   }
  }));
 }finally{await Promise.allSettled(browsers.map(b=>b.close()));}
 const report={total:catalog.length,passed:results.filter(r=>r.ready).length,failed:results.filter(r=>!r.ready).length,results};
 fs.writeFileSync(reportPath,JSON.stringify(report,null,2));console.log(JSON.stringify({total:report.total,passed:report.passed,failed:report.failed,failures:results.filter(r=>!r.ready)}));
 if(report.failed)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1});
