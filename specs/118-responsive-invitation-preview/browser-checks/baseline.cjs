process.env.QA_BROWSER='chrome';process.env.QA_ORIGIN='http://localhost:5183';process.env.QA_PHASE='before';
const fs=require('node:fs'),path=require('node:path');const {connect}=require('./browser.cjs');
(async()=>{const b=await connect(),rows=[];try{for(const width of [1440,768,390]){
 await b.viewport(width,width===390?844:1000,width===390);await b.navigate('/editor-template/thiep-cuoi-39','!!document.querySelector(".editor-toolbar")');
 await b.until(`[...document.querySelectorAll('.editor-toolbar button')].some(n=>n.textContent.trim()==='Xem trước'&&!n.disabled)`,25000);
 await b.run(`[...document.querySelectorAll('.editor-toolbar button')].find(n=>n.textContent.trim()==='Xem trước').click()`);await b.until('!!document.querySelector(".editor-preview-modal[open]")');
 await b.until('document.querySelector(".editor-preview-modal iframe")?.style.opacity==="1"',25000);await b.wait(500);
 const data=await b.run(`(()=>{const modal=document.querySelector('.editor-preview-modal'),stage=modal.querySelector('.editor-preview-stage'),frame=modal.querySelector('iframe'),doc=frame.contentDocument;const rect=n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height}};return {width,overflow:document.documentElement.scrollWidth-innerWidth,modal:rect(modal),toolbar:rect(modal.querySelector('.editor-preview-toolbar')),stage:rect(stage),frame:rect(frame),stageBg:getComputedStyle(stage).background,bodyBg:doc.defaultView.getComputedStyle(doc.body).background,root:doc.querySelector('#root-page-container')?.getBoundingClientRect().toJSON(),buttons:[...modal.querySelectorAll('button')].map(n=>({text:n.textContent.trim(),...rect(n)}))}})()` .replace('{width,overflow','{width:innerWidth,overflow'));
 rows.push({...data,shot:await b.shot('preview-'+width)});console.log(width,JSON.stringify(data));
}}
finally{fs.writeFileSync(path.join(__dirname,'baseline.json'),JSON.stringify(rows,null,2));await b.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
