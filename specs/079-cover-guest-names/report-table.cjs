const fs=require('fs'),path='specs/079-cover-guest-names/report.md';
const entries=require('./covers.json'),before=require('./baseline-summary.json'),changed=new Set(require('./changed-codes.json'));
const rows=entries.map(e=>{
 const b=before.find(x=>x.code===e.code);
 const design=e.code==='CL83'?'Hiện lời mời mặc định, nới vùng tên':!b.exists?'Thêm vùng khách mời':changed.has(e.code)?'Nới vùng tên dài':'Đã đủ, giữ bố cục';
 return `| ${e.code} | ${design} | ${e.profile?.effect||'book'} (giữ nguyên) | [Preview](http://127.0.0.1:5173/template/${e.slug}/preview) | Giữ tên/ngày nguồn |`;
});
let report=fs.readFileSync(path,'utf8');report=report.split('| Mã mẫu |')[0];
fs.writeFileSync(path,report+'| Mã mẫu | Thiết kế bìa | Hiệu ứng mở | Link demo cục bộ | Khác biệt dữ liệu |\n|---|---|---|---|---|\n'+rows.join('\n')+'\n');
console.log('Report includes',rows.length,'templates');
