const fs = require('node:fs');
const {connect} = require('./browser.cjs');
(async () => {
  const b = await connect();
  try {
    await b.viewport(1440,1000);
    await b.navigate('/editor-template/thiep-cuoi-122','!!document.querySelector(".editor-toolbar")');
    await b.until('!!document.querySelector("iframe") && document.querySelectorAll("input,textarea").length>5');
    await b.wait(1600);
    const layouts=[];
    for (const width of [1440,1280,1024,768,430,390,375,320,1920]) {
      await b.viewport(width,900,width<800); await b.wait(180);
      layouts.push(await b.run(`(()=>{const r=n=>{if(!n)return null;const q=n.getBoundingClientRect();return{x:q.x,y:q.y,w:q.width,h:q.height,right:q.right,bottom:q.bottom}};return{width:innerWidth,main:r(document.querySelector('main')),viewport:r(document.querySelector('.editor-canvas-scroll')),frame:r(document.querySelector('.editor-canvas-frame')),toolbar:r(document.querySelector('header')),offscreen:[...document.querySelectorAll('header button,header a')].filter(n=>n.getClientRects().length).filter(n=>{const q=n.getBoundingClientRect();return q.left<0||q.right>innerWidth}).map(n=>n.textContent.trim()||n.ariaLabel),status:document.querySelector('.editor-toolbar-status')?.textContent,iframe:[...document.querySelectorAll('iframe')].map(n=>({title:n.title,src:n.src}))}})()`));
      if([1440,390,768].includes(width)) await b.shot('editor-'+width);
    }
    await b.viewport(390,844,true);await b.wait(150);
    await b.run(`document.querySelector('[aria-controls="editor-library-panel"]').click()`);await b.wait(200);await b.shot('editor-mobile-content');
    console.log(JSON.stringify({layouts,panel:await b.run(`(()=>{const d=document.querySelector('dialog[open]');return{open:!!d,name:d?.ariaLabel,text:d?.innerText.slice(0,160),fields:[...d.querySelectorAll('input,textarea,select')].map(n=>({label:n.ariaLabel,placeholder:n.placeholder,type:n.type,value:n.value})).slice(0,12)}})()`),exceptions:b.exceptions}));
    fs.writeFileSync(__dirname+'/inventory-after.json',JSON.stringify({layouts,exceptions:b.exceptions},null,2));
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
