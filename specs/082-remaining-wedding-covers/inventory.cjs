const fs=require('fs'),crypto=require('crypto');
const root='THIEP_CUOI_ONL/frontend/',cat=require('../../'+root+'src/services/fullTemplateCatalog.json'),refs=require('../../'+root+'src/services/cineLoveTemplateReferences.json');
const entries=[];fs.mkdirSync('specs/082-remaining-wedding-covers',{recursive:true});
for(const n of [47,163,5,12,21,10,50,13,26,27,58,62,67,82,89,158,120,125,126]){
 const ref=Object.entries(refs).find(([,code])=>Number(code.replace(/\D/g,''))===n)[0],item=cat.find(t=>t.slug===ref),file=root+'public/legacy/cinelove/config/'+item.originalSlug+'.json',raw=fs.readFileSync(file),s=JSON.parse(raw);
 const texts=Object.entries(s.nodes).filter(([,x])=>x.props?.text||x.props?.content).map(([id,x])=>({id,text:(x.props.text||x.props.content).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim(),top:x.props.top,left:x.props.left,parent:x.parent}));
 const images=Object.entries(s.nodes).filter(([,x])=>x.props?.imgKey).map(([id,x])=>({id,key:x.props.imgKey,path:s.media[x.props.imgKey]||s.media['https://assets.cinelove.me/'+x.props.imgKey],top:x.props.top,width:x.props.width,height:x.props.height}));
 entries.push({n,code:'CL'+String(n).padStart(2,'0'),slug:item.originalSlug,item,sourceHash:crypto.createHash('sha256').update(raw).digest('hex'),texts,images});
}
fs.writeFileSync('specs/082-remaining-wedding-covers/inventory.json',JSON.stringify(entries,null,2));
for(const e of entries){console.log(e.code,e.slug,e.item.name);console.log(e.texts.filter(t=>t.text.length<105).map(t=>`${t.id}: ${t.text}`).join('\n'));console.log('photos',e.images.filter(i=>!i.key.startsWith('resources')).length)}
