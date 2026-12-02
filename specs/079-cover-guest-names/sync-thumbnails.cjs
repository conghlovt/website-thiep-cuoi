const fs=require('fs');
const changed=new Set(require('./changed-codes.json'));
const entries=require('./covers.json').filter(x=>changed.has(x.code));
const urls=new Map(entries.map(x=>[x.slug,`/images/covers/${x.profile?'v5':'bespoke'}/${x.code}/preview.jpg`]));
for(const file of ['THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json','THIEP_CUOI_ONL/backend/src/main/resources/data/fullTemplateCatalog.json']){
 const before=JSON.parse(fs.readFileSync(file,'utf8'));
 fs.mkdirSync('specs/079-cover-guest-names/catalog-before',{recursive:true});
 const snapshot='specs/079-cover-guest-names/catalog-before/'+(file.includes('/frontend/')?'frontend':'backend')+'.json';
 if(!fs.existsSync(snapshot))fs.writeFileSync(snapshot,JSON.stringify(before,null,2));
 for(const item of before){const url=urls.get(item.originalSlug);if(url){item.thumbnailUrl=url;item.showcaseUrl=url}}
 fs.writeFileSync(file,JSON.stringify(before,null,2)+'\n');
}
const values=[...urls].map(([slug,url])=>`('${slug}', '${url}')`).join(',\n    ');
fs.writeFileSync('THIEP_CUOI_ONL/backend/src/main/resources/db/migration/V6__sync_guest_cover_thumbnails.sql',`-- Refresh only thumbnails for covers with corrected recipient text.\nUPDATE wedding_templates AS template\nSET thumbnail_url = covers.url\nFROM (VALUES\n    ${values}\n) AS covers(slug, url)\nWHERE template.source = 'CINELOVE' AND template.original_slug = covers.slug;\n`);
console.log(urls.size+' thumbnail URLs synchronized');
