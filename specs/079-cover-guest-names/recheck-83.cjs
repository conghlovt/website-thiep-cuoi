const fs=require('fs'),{execFileSync}=require('child_process');
for(const [f,out]of [['audit-after.cjs','check-83-mobile.cjs'],['audit-desktop.cjs','check-83-desktop.cjs'],['audit-narrow.cjs','check-83-narrow.cjs']]){
 let s=fs.readFileSync('specs/079-cover-guest-names/'+f,'utf8').replace('for(const entry of entries){',"for(const entry of entries.filter(e=>e.code==='CL83')){");
 s=s.replace(/fs.writeFileSync\('specs\/079-cover-guest-names\/(mobile|desktop|narrow)-audit.json',JSON.stringify\(result,null,2\)\)/,"console.log('CL83 rechecked')");
 fs.writeFileSync('specs/079-cover-guest-names/'+out,s);
 execFileSync(process.execPath,['specs/079-cover-guest-names/'+out],{stdio:'inherit'});
}
