const fs = require('fs');
const path = require('path');

const filePath = 'd:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/chungdoi/chungdoi.com/vi/mau-thiep/hoa-thuy-tinh-do/demo.html';
const content = fs.readFileSync(filePath, 'utf8');

// Find all HTML tags in ChungDoi demo.html
const tags = content.match(/<([a-z0-9-]+)(\s+[^>]*)?>/gi) || [];
console.log('Total HTML tags:', tags.length);

// Count tags by name
const counts = {};
tags.forEach(t => {
  const m = t.match(/^<([a-z0-9-]+)/i);
  if (m) {
    const name = m[1].toLowerCase();
    counts[name] = (counts[name] || 0) + 1;
  }
});
console.log('Tag counts:', counts);

// Look for data payload in scripts
const scriptMatches = content.match(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g) || [];
console.log('Next.js stream pushes:', scriptMatches.length);

// Search for text like bride/groom in ChungDoi
const keywords = ['Chú rể', 'Cô dâu', 'Gia Khánh', 'Quỳnh Anh', 'Lễ Thành Hôn', 'Tư gia', 'Trân trọng'];
keywords.forEach(kw => {
  const found = content.includes(kw);
  console.log(`Keyword "${kw}": ${found}`);
});
