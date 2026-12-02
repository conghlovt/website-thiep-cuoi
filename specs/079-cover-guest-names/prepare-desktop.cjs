const fs=require('fs');
let s=fs.readFileSync('specs/079-cover-guest-names/audit-desktop.cjs','utf8');
s=s.replace("const result=[];", "const result=[];");
s=s.replace("  let personal=null,long=null;", `
  if(JSON.parse(fs.readFileSync('specs/079-cover-guest-names/changed-codes.json','utf8')).includes(entry.code)){
   const clip=await run(\`(()=>{const e=document.querySelector('.v5-stage,.cl-ec-book-stage'),r=e.getBoundingClientRect(),h=Math.min(innerHeight-8,r.height+12),w=Math.max(r.width+12,h*1000/1470);return {x:Math.max(0,r.x+r.width/2-w/2),y:Math.max(0,r.y-6),width:w,height:h,scale:1}})()\`);
   const thumb=await send('Page.captureScreenshot',{format:'jpeg',quality:92,clip});
   const dir='THIEP_CUOI_ONL/frontend/public/images/covers/'+(entry.profile?'v5/':'bespoke/')+entry.code;
   fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(dir+'/preview.jpg',Buffer.from(thumb.data,'base64'));
  }
  let personal=null,long=null;`);
s=s.replace("  result.push({code:entry.code", `  const longShot=await send('Page.captureScreenshot',{format:'jpeg',quality:80});fs.mkdirSync('specs/079-cover-guest-names/long-desktop',{recursive:true});fs.writeFileSync('specs/079-cover-guest-names/long-desktop/'+entry.code+'.jpg',Buffer.from(longShot.data,'base64'));
  result.push({code:entry.code`);
fs.writeFileSync('specs/079-cover-guest-names/audit-desktop.cjs',s);
