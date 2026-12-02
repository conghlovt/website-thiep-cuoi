const fs=require('fs'),entries=require('./inventory.json');
fs.writeFileSync('specs/080-nine-wedding-covers/covers.json',JSON.stringify(entries.map(e=>({code:e.code,slug:e.slug,profile:true})),null,2));
fs.writeFileSync('specs/080-nine-wedding-covers/changed-codes.json',JSON.stringify(entries.map(e=>e.code)));
let code=fs.readFileSync('specs/079-cover-guest-names/verify-gallery.cjs','utf8').replaceAll('079-cover-guest-names','080-nine-wedding-covers').replaceAll('CL122','CL07').replaceAll('CL83','CL45');
fs.writeFileSync('specs/080-nine-wedding-covers/verify-gallery.cjs',code);
