const fs=require('fs'),p='THIEP_CUOI_ONL/frontend/src/features/invitation/',a=require('./baseline-summary.json'),c=require('./covers.json');
const codes=new Set(a.filter(x=>!x.exists||!x.visible||x.longFont<15).map(x=>x.code));
for(const file of new Set(c.filter(x=>x.profile).map(x=>x.file))){const path=p+file,profiles=JSON.parse(fs.readFileSync(path,'utf8'));for(const v of Object.values(profiles))if(codes.has(v.code))v.recipientPanel=true;fs.writeFileSync(path,JSON.stringify(profiles,null,2)+'\n')}
fs.writeFileSync('specs/079-cover-guest-names/changed-codes.json',JSON.stringify([...codes],null,2));console.log(codes.size+' changed covers');
for(const f of ['audit-after.cjs','audit-desktop.cjs']){
 let s=fs.readFileSync('specs/079-cover-guest-names/'+f,'utf8');
 s=s.replace("`!!document.querySelector('[data-v5-cover],#cl-bespoke-entry-cover')`", "`location.pathname.includes('/${entry.slug}/') && !!document.querySelector('[data-v5-cover=\"${entry.code}\"],#cl-bespoke-entry-cover')`");
 s=s.replace('baseline-audit.json',f==='audit-after.cjs'?'mobile-audit.json':'desktop-audit.json');
 s=s.replace("await run(`Promise.all([document.fonts.ready,...[...document.querySelectorAll('[data-v5-cover] img,#cl-bespoke-entry-cover img')].map(i=>i.decode().catch(()=>{}))])`);", "await run(`Promise.race([Promise.all([document.fonts.ready,...[...document.querySelectorAll('[data-v5-cover] img,#cl-bespoke-entry-cover img')].map(i=>i.decode().catch(()=>{}))]),new Promise(r=>setTimeout(r,8000))])`);");
 fs.writeFileSync('specs/079-cover-guest-names/'+f,s);
}
