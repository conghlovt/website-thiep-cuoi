const {connect}=require('./browser.cjs');
(async()=>{const b=await connect();try{
  b.on('Page.javascriptDialogOpening',()=>b.send('Page.handleJavaScriptDialog',{accept:true}));
  await b.send('Page.addScriptToEvaluateOnNewDocument',{source:`if(location.origin==='http://localhost:5183')localStorage.removeItem('tc_auth_token');`});
  await b.viewport(1440,1000);await b.navigate('/editor-template/thiep-cuoi-122','!!document.querySelector(".editor-toolbar")');
  await b.until(`document.querySelector('iframe')?.style.opacity==='1'`);await b.wait(650);
  await b.run(`Promise.all([document.fonts.ready,document.querySelector('iframe').contentDocument.fonts.ready,...Array.from(document.querySelector('iframe').contentDocument.images).slice(0,4).map(n=>n.decode().catch(()=>{}))])`);await b.shot('lovea-editor-desktop');
  await b.viewport(390,844,true);await b.wait(180);await b.shot('lovea-editor-mobile');
  await b.run(`document.querySelector('[aria-controls="editor-library-panel"]').click()`);await b.wait(160);await b.shot('lovea-editor-mobile-tools');
  await b.press('Escape','Escape',27);await b.wait(80);
  await b.run(`Array.from(document.querySelectorAll('header button')).find(n=>n.textContent.trim()==='Xem trước').click()`);
  await b.until(`document.querySelector('.editor-preview-modal iframe')?.style.opacity==='1'`,18000);await b.run(`document.querySelector('.editor-preview-modal iframe').contentDocument.fonts.ready`);await b.wait(350);await b.shot('lovea-editor-mobile-preview');
  console.log(JSON.stringify({captured:4,route:'/editor-template/thiep-cuoi-122',loaded:true,exceptions:b.exceptions.length}));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
