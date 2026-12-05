const fs=require('node:fs');
const {connect}=require('./browser.cjs');
(async()=>{const b=await connect();try{
for(const [w,h,m] of [[1024,1536,false],[390,1000,true]]){
await b.viewport(w,h,m); await b.navigate('/ve-lovea','!!document.querySelector(".lovea-about-page")');
await b.run('Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))'); await b.wait(1400);
await b.shot('about-first-'+w);
console.log(w,await b.run('JSON.stringify({height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,sections:[...document.querySelectorAll(".lovea-about-page>section,.lovea-about-footer,.lovea-about-header")].map(e=>({class:e.className,y:Math.round(e.getBoundingClientRect().y),h:Math.round(e.getBoundingClientRect().height)})),images:[...document.images].filter(i=>!i.complete||!i.naturalWidth).map(i=>i.src)})'));
}console.log('exceptions',b.exceptions);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
