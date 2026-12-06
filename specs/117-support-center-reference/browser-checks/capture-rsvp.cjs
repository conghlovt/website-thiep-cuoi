process.env.QA_BROWSER='chrome';process.env.QA_ORIGIN='http://localhost:5183';
const fs=require('node:fs');const path=require('node:path');const {connect}=require('./browser.cjs');
(async()=>{const b=await connect();try{
await b.viewport(900,820);await b.navigate('/preview/thiep-cuoi-122','!!document.querySelector("iframe")');await b.until('document.querySelector("iframe")?.style.opacity==="1"',25000);
await b.run(`(()=>{const d=document.querySelector('iframe').contentDocument;d.querySelector('[data-v5-open],[data-cl-collection-cover] button,[data-cl-entry-cover] button').focus()})()`);await b.press('Enter','Enter',13);await b.until('!!document.querySelector(".lovea-guest-tools")',19000);
console.log(await b.run(`([...document.querySelectorAll('.lovea-guest-tools button')].map(n=>n.textContent))`));
await b.run(`[...document.querySelectorAll('.lovea-guest-tools button')].find(n=>/tham dự|RSVP/i.test(n.textContent)).click()`);await b.wait(300);
const clip=await b.run(`(()=>{const n=document.querySelector('[role="dialog"]')||document.querySelector('dialog[open]');if(!n)throw Error('Missing demo RSVP dialog');const r=n.getBoundingClientRect();return{x:r.x+scrollX,y:r.y+scrollY,width:r.width,height:r.height,scale:1}})()`);
const shot=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true,clip});fs.writeFileSync(path.resolve(__dirname,'../../../THIEP_CUOI_ONL/fe/web/public/media/lovea/support/article-rsvp.png'),Buffer.from(shot.data,'base64'));console.log('Actual demo RSVP captured without submitting',clip);
}finally{await b.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
