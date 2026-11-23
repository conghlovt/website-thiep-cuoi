const fs = require('fs');

const content = fs.readFileSync('d:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/chungdoi/chungdoi.com/vi/mau-thiep/hoa-thuy-tinh-do/demo.html', 'utf8');

const regex = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
let match;
let fullStream = '';
while ((match = regex.exec(content)) !== null) {
  // unescape json string
  let str = match[1];
  try {
    str = JSON.parse(`"${str}"`);
  } catch (e) {
    // raw fallback
  }
  fullStream += str;
}

console.log('Total unescaped stream length:', fullStream.length);

// Search for groom / bride / parents / venue
const terms = ['groom', 'bride', 'father', 'mother', 'address', 'venue', 'guest', 'invitation'];
terms.forEach(t => {
  const count = (fullStream.toLowerCase().match(new RegExp(t, 'g')) || []).length;
  console.log(`Term "${t}": count=${count}`);
});

// Let's print snippets containing groom or bride
const idx = fullStream.indexOf('groomFullName');
if (idx !== -1) {
  console.log('\nSnippet around groomFullName:\n', fullStream.slice(Math.max(0, idx - 200), idx + 400));
}
