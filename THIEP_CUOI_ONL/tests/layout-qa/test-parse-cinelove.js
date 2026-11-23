const fs = require('fs');
const path = require('path');

const samplePreview = 'd:/developer/Website/THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-42/preview.html';
const html = fs.readFileSync(samplePreview, 'utf8');

// Parse text-box-components
// Regex to extract text-box-component divs and their style / content
const textBoxRegex = /<div\s+([^>]*class="[^"]*text-box-component[^"]*"[^>]*)>([\s\S]*?)<\/div>(?=\s*<div|\s*<\/div>)/g;

function parseStyle(styleStr) {
  const styles = {};
  if (!styleStr) return styles;
  styleStr.split(';').forEach(pair => {
    const [k, v] = pair.split(':');
    if (k && v) {
      styles[k.trim().toLowerCase()] = v.trim();
    }
  });
  return styles;
}

let count = 0;
const textBoxes = [];

// More robust regex for CineLove text boxes
// Matches: <div data-node-id="xyz" style="..." class="... text-box-component ...">...</div>
const divRegex = /<div\s+([^>]*data-node-id="([^"]+)"[^>]*style="([^"]+)"[^>]*class="[^"]*text-box-component[^"]*"[^>]*)>([\s\S]*?)<\/div>(?=\s*(?:<div\s+data-node-id|<\/div\s*>))/g;

let m;
while ((m = divRegex.exec(html)) !== null) {
  const outerAttrs = m[1];
  const nodeId = m[2];
  const outerStyleStr = m[3];
  const innerHtml = m[4];
  
  const outerStyles = parseStyle(outerStyleStr);
  
  // Extract text content and inner font styles
  const textMatch = innerHtml.match(/contenteditable="[^"]*">([\s\S]*?)<\/div>/i) ||
                    innerHtml.match(/<div[^>]*style="([^"]*font-size[^"]*)"[^>]*>([\s\S]*?)<\/div>/i);
  
  let text = '';
  let innerStyles = {};
  if (textMatch) {
    if (textMatch[1] && textMatch[2]) {
      innerStyles = parseStyle(textMatch[1]);
      text = textMatch[2].replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '').trim();
    } else {
      text = textMatch[1].replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '').trim();
    }
  }
  
  textBoxes.push({
    nodeId,
    top: parseFloat(outerStyles.top || '0'),
    left: parseFloat(outerStyles.left || '0'),
    width: parseFloat(outerStyles.width || '0'),
    height: parseFloat(outerStyles.height || '0') || 0,
    fontSize: parseFloat(innerStyles['font-size'] || outerStyles['font-size'] || '16'),
    fontFamily: innerStyles['font-family'] || outerStyles['font-family'] || '',
    text,
  });
}

console.log('Extracted text boxes with divRegex:', textBoxes.length);
if (textBoxes.length > 0) {
  console.log('First 10 text boxes:');
  console.log(JSON.stringify(textBoxes.slice(0, 10), null, 2));
}
