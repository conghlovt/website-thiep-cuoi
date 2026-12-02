const fs=require('fs');const entries=require('./inventory.json'),profiles=require('../../THIEP_CUOI_ONL/frontend/src/features/invitation/folioEntryProfiles.json');
for(const [kind,file]of [['frontend','THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json'],['backend','THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json']]){
 const rows=JSON.parse(fs.readFileSync(file,'utf8')),snapshot='specs/080-nine-wedding-covers/'+kind+'-catalog-before.json';if(!fs.existsSync(snapshot))fs.writeFileSync(snapshot,JSON.stringify(rows,null,2));
 for(const e of entries){const row=rows.find(t=>t.originalSlug===e.slug),p=profiles[e.slug],image=`/images/covers/v5/${e.code}/preview.jpg`;if(!fs.existsSync('THIEP_CUOI_ONL/frontend/public'+image))throw Error('Missing '+image);Object.assign(row,{thumbnailUrl:image,showcaseUrl:image,hasEnvelope:true,openingEffectType:p.catalogOpeningType,openingEffectLabel:p.catalogOpeningLabel})}
 fs.writeFileSync(file,JSON.stringify(rows,null,2)+'\n');
}
const values=entries.map(e=>`('${e.slug}', '/images/covers/v5/${e.code}/preview.jpg')`).join(',\n    ');
fs.writeFileSync('THIEP_CUOI_ONL/backend/src/main/resources/db/migration/V7__sync_nine_folio_cover_thumbnails.sql',`-- Preserve template content and invitations; refresh only the nine cover thumbnails.\nUPDATE wedding_templates AS template\nSET thumbnail_url = covers.url\nFROM (VALUES\n    ${values}\n) AS covers(slug, url)\nWHERE template.source = 'CINELOVE' AND template.original_slug = covers.slug;\n`);
console.log('Updated exactly nine catalog entries in both sources');
