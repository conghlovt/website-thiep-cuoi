const fs = require('fs');
const path = require('path');

function parseStyle(styleStr) {
  const styles = {};
  if (!styleStr) return styles;
  const parts = styleStr.split(';');
  for (const part of parts) {
    const colonIdx = part.indexOf(':');
    if (colonIdx > 0) {
      const k = part.slice(0, colonIdx).trim().toLowerCase();
      const v = part.slice(colonIdx + 1).trim();
      styles[k] = v;
    }
  }
  return styles;
}

function parseCineLoveTemplate(htmlContent) {
  // Extract container width
  let canvasWidth = 500;
  const containerMatch = htmlContent.match(/id="root-page-container"[^>]*style="([^"]+)"/i);
  if (containerMatch) {
    const st = parseStyle(containerMatch[1]);
    if (st.width) {
      canvasWidth = parseFloat(st.width) || 500;
    }
  }

  // Parse text boxes
  // Find all <div ... class="...text-box-component..." ...>
  // We can scan by regex matching text-box-component blocks
  const textBoxes = [];
  const regex = /<div\s+([^>]*data-node-id="([^"]+)"[^>]*class="[^"]*text-box-component[^"]*"[^>]*)>([\s\S]*?)<\/div>(?=\s*(?:<div\s+data-node-id|<\/div\s*>))/g;

  let match;
  while ((match = regex.exec(htmlContent)) !== null) {
    const outerTag = match[1];
    const nodeId = match[2];
    const innerHtml = match[3];

    // Extract outer style
    const styleMatch = outerTag.match(/style="([^"]+)"/i);
    const outerStyle = parseStyle(styleMatch ? styleMatch[1] : '');

    const top = parseFloat(outerStyle.top || '0') || 0;
    const left = parseFloat(outerStyle.left || '0') || 0;
    const width = parseFloat(outerStyle.width || '0') || 0;
    let height = parseFloat(outerStyle.height || '0') || 0;

    // Extract inner content & font
    const contentMatch = innerHtml.match(/contenteditable="[^"]*"[^>]*>([\s\S]*?)<\/div>/i) ||
                         innerHtml.match(/<div[^>]*style="([^"]*font-size[^"]*)"[^>]*>([\s\S]*?)<\/div>/i);

    let rawText = '';
    let innerStyle = {};
    if (contentMatch) {
      if (contentMatch[1] && contentMatch[2]) {
        innerStyle = parseStyle(contentMatch[1]);
        rawText = contentMatch[2];
      } else {
        rawText = contentMatch[1];
      }
    } else {
      // Fallback clean innerHtml
      rawText = innerHtml.replace(/<[^>]+>/g, ' ');
    }

    const cleanText = rawText
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .trim();

    // Extract font size
    let fontSize = 16;
    const fsMatch = innerHtml.match(/font-size:\s*([0-9.]+)px/i);
    if (fsMatch) {
      fontSize = parseFloat(fsMatch[1]) || 16;
    } else if (innerStyle['font-size']) {
      fontSize = parseFloat(innerStyle['font-size']) || 16;
    }

    // Extract font family
    let fontFamily = 'sans-serif';
    const ffMatch = innerHtml.match(/font-family:\s*&quot;([^&]+)&quot;|font-family:\s*"([^"]+)"|font-family:\s*'([^']+)'/i);
    if (ffMatch) {
      fontFamily = ffMatch[1] || ffMatch[2] || ffMatch[3] || 'sans-serif';
    }

    // Extract text-align
    let textAlign = 'center';
    const taMatch = innerHtml.match(/text-align:\s*([a-z]+)/i);
    if (taMatch) {
      textAlign = taMatch[1];
    }

    // Deduce role
    let role = 'generic';
    const lower = cleanText.toLowerCase();

    if (cleanText === '&' || cleanText === '♥' || cleanText === '囍' || cleanText === 'AND') {
      role = 'ampersand';
    } else if (lower.includes('chú rể') || lower.includes('groom') || lower === 'quốc huy' || lower === 'minh trí' || lower === 'gia khánh' || lower === 'văn quân' || lower === 'hoàng nam') {
      role = 'groom_name';
    } else if (lower.includes('cô dâu') || lower.includes('bride') || lower === 'mai anh' || lower === 'thuỳ dương' || lower === 'quỳnh anh' || lower === 'thu trang' || lower === 'thanh hằng') {
      role = 'bride_name';
    } else if (lower.includes('nhà trai') || lower.includes('ông:') || lower.includes('thân phụ:') || lower.includes('ông bà:')) {
      role = 'groom_family';
    } else if (lower.includes('nhà gái') || lower.includes('bà:') || lower.includes('thân mẫu:')) {
      role = 'bride_family';
    } else if (lower.includes('tư gia') || lower.includes('trung tâm') || lower.includes('palace') || lower.includes('sảnh') || lower.includes('khách sạn') || lower.includes('địa chỉ:')) {
      role = 'venue_address';
    } else if (lower.includes('trân trọng') || lower.includes('kính mời') || lower.includes('chung vui') || lower.includes('thân mến')) {
      role = 'invitation_message';
    } else if (fontSize >= 28 && cleanText.length < 30 && !lower.includes('thành hôn') && !lower.includes('ngày') && !lower.includes('tháng')) {
      // Large heading text candidate
      role = 'title_or_name';
    }

    textBoxes.push({
      nodeId,
      top,
      left,
      width,
      height,
      fontSize,
      fontFamily,
      textAlign,
      text: cleanText,
      role
    });
  }

  return {
    canvasWidth,
    textBoxes
  };
}

// Test on first 5 cinelove templates
const catalog = JSON.parse(fs.readFileSync('d:/developer/Website/THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json', 'utf8'));
const clTemplates = catalog.filter(t => t.source === 'CINELOVE').slice(0, 5);

clTemplates.forEach(t => {
  const filePath = path.join('d:/developer/Website/THIEP_CUOI_ONL/frontend/public', t.demoUrl.replace(/^\//, ''));
  const html = fs.readFileSync(filePath, 'utf8');
  const parsed = parseCineLoveTemplate(html);
  console.log(`\nTemplate ${t.id} (${t.name}): ${parsed.textBoxes.length} text boxes, canvasWidth=${parsed.canvasWidth}`);
  
  const roles = {};
  parsed.textBoxes.forEach(b => {
    roles[b.role] = (roles[b.role] || 0) + 1;
  });
  console.log('Roles breakdown:', roles);
  
  const keyNodes = parsed.textBoxes.filter(b => ['groom_name', 'bride_name', 'ampersand'].includes(b.role));
  console.log('Sample key nodes:', keyNodes.map(n => `[${n.role}] "${n.text}" at top=${n.top}, left=${n.left}, w=${n.width}, fs=${n.fontSize}`));
});
