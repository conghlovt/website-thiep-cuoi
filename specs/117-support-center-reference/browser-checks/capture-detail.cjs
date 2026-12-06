process.env.QA_BROWSER='chrome';process.env.QA_ORIGIN='http://localhost:5183';
const fs=require('node:fs');const path=require('node:path');const {connect}=require('./browser.cjs');
const assets=path.resolve(__dirname,'../../../THIEP_CUOI_ONL/fe/web/public/media/lovea/support');
(async()=>{const b=await connect();const evidence=[];try{
 await b.viewport(390,844,true);await b.navigate('/templates/lovea/thiep-cuoi-122/preview.html','!!document.getElementById("lovea-source-template")');
 await b.run(`document.querySelector('[data-v5-open],[data-cl-collection-cover] button,[data-cl-entry-cover] button').focus()`);await b.press('Enter','Enter',13);await b.until('!document.documentElement.hasAttribute("data-v5-pending")',18000);await b.wait(1000);
 const shot=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(path.join(assets,'invitation-mobile.png'),Buffer.from(shot.data,'base64'));evidence.push({name:'invitation-mobile',width:390,height:844});
 const form=await b.run(`(()=>{const n=document.querySelector('#root-page-container form');if(!n)return null;n.scrollIntoView({block:'center',behavior:'instant'});return true})()`);
 if(form){await b.wait(1000);const clip=await b.run(`(()=>{const r=document.querySelector('#root-page-container form').getBoundingClientRect();return{x:Math.max(0,r.x+scrollX),y:Math.max(0,r.y+scrollY),width:Math.min(r.width,innerWidth),height:Math.min(r.height,1200),scale:1}})()`);const r=await b.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true,clip});fs.writeFileSync(path.join(assets,'article-rsvp.png'),Buffer.from(r.data,'base64'));evidence.push({name:'article-rsvp',width:clip.width,height:clip.height});}
 else throw Error('No actual RSVP form in CL122');
}finally{await b.close();fs.writeFileSync(path.join(__dirname,'detail-captures.json'),JSON.stringify(evidence,null,2));console.log('Detail captures',evidence);}})().catch(e=>{console.error(e.message);process.exitCode=1});
