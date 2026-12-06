const {connect}=require('./browser-capture.cjs');
(async()=>{const b=await connect();try{
b.on('Page.javascriptDialogOpening',()=>b.send('Page.handleJavaScriptDialog',{accept:true}));
await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(window.top===window && location.origin==='http://localhost:5183'){localStorage.removeItem('tc_auth_token');localStorage.removeItem('cinelove_pages_v1');}`});
for(const [w,h] of [[1440,1000],[1200,800],[390,844],[844,390]]){
await b.viewport(w,h,w<900);await b.navigate('/editor-template/thiep-cuoi-122','!!document.querySelector(".editor-toolbar")');
await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(400);
await b.shot('editor-'+w+'x'+h);
console.log(JSON.stringify(await b.run(`(()=>({w:innerWidth,h:innerHeight,rootWidth:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,panels:[...document.querySelectorAll('.editor-panel')].map(n=>({tag:n.tagName,h:n.getBoundingClientRect().height,scroll:n.scrollHeight,display:getComputedStyle(n).display}))}))()`)));
if(w===390){await b.run(`document.querySelector('[aria-controls="editor-library-panel"]').click()`);await b.wait(130);await b.shot('editor-content-390');}
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
