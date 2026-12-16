import fs from 'node:fs';
import path from 'node:path';
import { sourceCoupleNames } from '../../THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/sourceCoupleNames.ts';
import { sourceNameRole } from '../../THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/editorFieldCatalog.ts';
import { splitCoupleText } from '../../THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/coupleText.ts';
const root='THIEP_CUOI_ONL/fe/web',profiles={};
for(const file of fs.readdirSync(root+'/src/features/invitation').filter(file=>file.endsWith('Profiles.json')))Object.assign(profiles,JSON.parse(fs.readFileSync(root+'/src/features/invitation/'+file)));
const reviewed=JSON.parse(fs.readFileSync(root+'/src/features/lovea-editor/reviewedCoupleFields.json'));
const results=[];
for(const file of fs.readdirSync(root+'/public/legacy/cinelove/config').filter(file=>/^thiep-cuoi-.*\.json$/.test(file))){
 const source=JSON.parse(fs.readFileSync(root+'/public/legacy/cinelove/config/'+file)),slug=source.slug;
 if(profiles[slug]?.nameNodes)continue;
 const clean=value=>String(value||'').replace(/<\/?(?:div|br|p)[^>]*>/g,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim();
 const nodes=Object.entries(source.nodes).filter(([id,n])=>n.type?.resolvedName==='TextBox').map(([id,n])=>({nodeId:id,type:'text',defaultText:clean(n.props.text),top:n.props.top||0,left:n.props.left||0,width:n.props.width||100,height:n.props.height||30}));
 const links=sourceCoupleNames(nodes);
 for(const node of nodes){const role=sourceNameRole(node.defaultText);if(role)links.set(node.nodeId,role.field);}
 for(const [id,field]of Object.entries(reviewed[slug]||{})){
  const node=nodes.find(n=>n.nodeId===id);if(!node)throw Error('Missing reviewed node '+slug+'/'+id);
  if(field.startsWith('couple')){
   if(splitCoupleText(node.defaultText).length!==3)throw Error('Invalid reviewed pair '+slug+'/'+id);
   links.set(id+'/bride','brideName');links.set(id+'/groom','groomName');
  }else links.set(id,field);
 }
 const fields=new Set(links.values());
 results.push({slug,bride:fields.has('brideName'),groom:fields.has('groomName'),links:[...links].map(([id,field])=>({id,field,text:nodes.find(n=>n.nodeId===id)?.defaultText})),...(!fields.has('brideName')||!fields.has('groomName')?{candidates:nodes.filter(n=>n.defaultText.length<50).map(n=>({id:n.nodeId,text:n.defaultText,top:n.top}))}:{})});
}
fs.writeFileSync('specs/126-invitation-engagement/name-audit.json',JSON.stringify(results,null,2));
console.log(JSON.stringify(results.filter(r=>!r.bride||!r.groom).map(r=>({slug:r.slug,bride:r.bride,groom:r.groom,candidates:r.candidates?.length}))));
