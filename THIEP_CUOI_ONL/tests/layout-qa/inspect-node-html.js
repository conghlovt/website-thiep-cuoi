const fs = require('fs');
const html = fs.readFileSync('d:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html', 'utf8');

const targetNodes = ['gGIGEA6OsO', 'qwGJp4zhBD', 'kwkIyNdroq', 'yzG9SiFPMT'];
for (const id of targetNodes) {
  const re = new RegExp(`<div[^>]*data-node-id="${id}"[^>]*class="[^"]*text-box-component[^"]*"[\\s\\S]*?<\\/div>`, 'i');
  // Or match from data-node-id="id" to the matching closing tag
  const idx = html.indexOf(`data-node-id="${id}"`);
  if (idx !== -1) {
    console.log(`=== Node: ${id} ===`);
    console.log(html.slice(idx - 50, idx + 1200));
  }
}
