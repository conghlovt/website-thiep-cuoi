const fs=require('fs');let s=fs.readFileSync('specs/080-nine-wedding-covers/source-render.cjs','utf8').replaceAll('080-nine-wedding-covers','081-experimental-eleven-covers');
s=s.replace(/const eventId=\{[^}]+\}\[e.code\]/,"const eventId={CL157:'xVba1uFZBn',CL40:'3mO2JtHogN',CL08:'I0aojlm1rj',CL22:'HanizE3yyn',CL29:'_KZUw75fJc',CL70:'8WYGA6tp06',CL107:'GY1YMMbDRJ',CL78:'iBx1VS2Sco',CL148:'UTWs5Bflpi',CL133:'xcmdQR4F_B',CL162:'qRN7QKqngP'}[e.code]");
fs.writeFileSync('specs/081-experimental-eleven-covers/source-render.cjs',s);
