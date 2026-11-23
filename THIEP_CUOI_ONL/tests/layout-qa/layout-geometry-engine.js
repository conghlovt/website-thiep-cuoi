/**
 * Layout Geometry & Typography Engine
 * Tính toán hình học DOM, bounding boxes, text wrapping và layout coordinates
 */

// Bảng trọng số bề rộng ký tự theo tỷ lệ với font-size (Advance width factors)
const CHAR_WIDTH_WEIGHTS = {
  // Rất hẹp
  'i': 0.28, 'l': 0.28, 'j': 0.30, 't': 0.35, 'f': 0.35, 'r': 0.38, ' ': 0.28,
  '.': 0.25, ',': 0.25, ':': 0.28, ';': 0.28, '!': 0.30, '|': 0.28, '\'': 0.22, '"': 0.35,
  '-': 0.35, '(': 0.35, ')': 0.35, '/': 0.35,
  // Hẹp vừa
  's': 0.45, 'c': 0.45, 'z': 0.45, '1': 0.45,
  // Chuẩn trung bình
  'a': 0.52, 'b': 0.54, 'd': 0.54, 'e': 0.52, 'g': 0.54, 'h': 0.54, 'k': 0.52,
  'n': 0.54, 'o': 0.54, 'p': 0.54, 'q': 0.54, 'u': 0.54, 'v': 0.50, 'x': 0.50, 'y': 0.50,
  // Rộng
  'm': 0.82, 'w': 0.78, '&': 0.68,
  // Ký tự hoa
  'I': 0.32, 'J': 0.45, 'L': 0.52, 'T': 0.56, 'E': 0.58, 'F': 0.56,
  'A': 0.65, 'B': 0.65, 'C': 0.68, 'D': 0.70, 'G': 0.72, 'H': 0.72, 'K': 0.68,
  'N': 0.72, 'O': 0.75, 'P': 0.65, 'Q': 0.75, 'R': 0.68, 'S': 0.62, 'U': 0.72, 'V': 0.65, 'X': 0.65, 'Y': 0.65, 'Z': 0.62,
  'M': 0.88, 'W': 0.92,
  // Chữ cái tiếng Việt có dấu
  'Đ': 0.72, 'đ': 0.54,
  'Ă': 0.65, 'ă': 0.52, 'Â': 0.65, 'â': 0.52,
  'Ê': 0.58, 'ê': 0.52, 'Ô': 0.75, 'ô': 0.54, 'Ơ': 0.75, 'ơ': 0.54,
  'Ư': 0.72, 'ư': 0.54
};

// Hệ số font family (Script fonts thường bay bổng và rộng hơn font sans chuẩn)
const FONT_FAMILY_FACTORS = {
  'bucthu': 1.18,
  'hoatay1': 1.15,
  'hoatay2': 1.15,
  'great vibes': 1.22,
  'alex brush': 1.20,
  'pattaya': 1.12,
  'playfair display': 1.05,
  'cormorant garamond': 0.98,
  'quicksand': 0.96,
  'montserrat': 1.02,
  'roboto': 0.98,
  'sans-serif': 1.00
};

/**
 * Ước tính độ rộng chuỗi văn bản (px) dựa trên typography model
 */
function estimateTextWidth(text, fontSize = 16, fontFamily = 'sans-serif') {
  if (!text) return 0;
  
  let factor = 1.0;
  const ffLower = (fontFamily || '').toLowerCase();
  for (const [key, val] of Object.entries(FONT_FAMILY_FACTORS)) {
    if (ffLower.includes(key)) {
      factor = val;
      break;
    }
  }

  let totalFactor = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    // Tra bảng ký tự
    const w = CHAR_WIDTH_WEIGHTS[ch] || (ch === ch.toUpperCase() && /[A-ZÀ-Ỹ]/.test(ch) ? 0.70 : 0.52);
    totalFactor += w;
  }

  return Math.round(totalFactor * fontSize * factor * 10) / 10;
}

/**
 * Mô phỏng quá trình ngắt dòng (Text Wrapping Simulation)
 */
function simulateTextWrap(text, availableWidth, fontSize = 16, fontFamily = 'sans-serif', lineHeight = 1.4) {
  if (!text) {
    return { lines: [''], height: Math.round(fontSize * lineHeight), maxLineWidth: 0, isWrapped: false, orphanWord: false };
  }

  // Tách theo dòng có sẵn nếu có \n
  const paragraphs = text.split('\n');
  const allLines = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      allLines.push('');
      continue;
    }

    let currentLine = words[0];
    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const testLine = `${currentLine} ${word}`;
      const testWidth = estimateTextWidth(testLine, fontSize, fontFamily);

      if (testWidth <= availableWidth) {
        currentLine = testLine;
      } else {
        allLines.push(currentLine);
        currentLine = word;
      }
    }
    allLines.push(currentLine);
  }

  let maxLineWidth = 0;
  for (const line of allLines) {
    const w = estimateTextWidth(line, fontSize, fontFamily);
    if (w > maxLineWidth) maxLineWidth = w;
  }

  const height = Math.max(Math.round(fontSize * lineHeight), Math.round(allLines.length * fontSize * lineHeight));
  const isWrapped = allLines.length > paragraphs.length;

  // Kiểm tra rớt từ đơn lẻ cuối câu (Orphan word: dòng cuối chỉ có đúng 1 từ ngắn)
  let orphanWord = false;
  if (allLines.length > 1) {
    const lastLine = allLines[allLines.length - 1].trim();
    if (lastLine.split(/\s+/).length === 1 && lastLine.length < 10) {
      orphanWord = true;
    }
  }

  return {
    lines: allLines,
    lineCount: allLines.length,
    height,
    maxLineWidth,
    isWrapped,
    orphanWord
  };
}

/**
 * Parse CSS inline style string
 */
function parseStyleString(styleStr) {
  const styles = {};
  if (!styleStr) return styles;
  const parts = styleStr.split(';');
  for (const part of parts) {
    const colon = part.indexOf(':');
    if (colon > 0) {
      const k = part.slice(0, colon).trim().toLowerCase();
      const v = part.slice(colon + 1).trim();
      styles[k] = v;
    }
  }
  return styles;
}

/**
 * Trích xuất cấu trúc DOM & Bounding Boxes từ CineLove template HTML
 */
function parseCineLoveDOM(htmlContent) {
  let canvasWidth = 500;
  let canvasHeight = 8000;

  const containerMatch = htmlContent.match(/id="root-page-container"[^>]*style="([^"]+)"/i);
  if (containerMatch) {
    const st = parseStyleString(containerMatch[1]);
    if (st.width) canvasWidth = parseFloat(st.width) || 500;
    if (st.height) canvasHeight = parseFloat(st.height) || 8000;
  }

  const textBoxes = [];
  // Match every div with text-box-component
  const regex = /<div\s+([^>]*data-node-id="([^"]+)"[^>]*class="[^"]*text-box-component[^"]*"[^>]*)>([\s\S]*?)<\/div>(?=\s*(?:<div\s+data-node-id|<\/div\s*>))/g;

  let match;
  while ((match = regex.exec(htmlContent)) !== null) {
    const outerTag = match[1];
    const nodeId = match[2];
    const innerHtml = match[3];

    const styleMatch = outerTag.match(/style="([^"]+)"/i);
    const outerStyle = parseStyleString(styleMatch ? styleMatch[1] : '');

    const top = parseFloat(outerStyle.top || '0') || 0;
    const left = parseFloat(outerStyle.left || '0') || 0;
    const width = parseFloat(outerStyle.width || '0') || 200;
    let height = parseFloat(outerStyle.height || '0') || 0;

    // Find inner content
    const contentMatch = innerHtml.match(/contenteditable="[^"]*"[^>]*>([\s\S]*?)<\/div>/i) ||
                         innerHtml.match(/<div[^>]*style="([^"]*font-size[^"]*)"[^>]*>([\s\S]*?)<\/div>/i);

    let rawText = '';
    let innerStyle = {};
    if (contentMatch) {
      if (contentMatch[1] && contentMatch[2]) {
        innerStyle = parseStyleString(contentMatch[1]);
        rawText = contentMatch[2];
      } else {
        rawText = contentMatch[1];
      }
    } else {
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

    // Font size
    let fontSize = 16;
    const fsMatch = innerHtml.match(/font-size:\s*([0-9.]+)px/i);
    if (fsMatch) {
      fontSize = parseFloat(fsMatch[1]) || 16;
    } else if (innerStyle['font-size']) {
      fontSize = parseFloat(innerStyle['font-size']) || 16;
    }

    // Font family
    let fontFamily = 'sans-serif';
    const ffMatch = innerHtml.match(/font-family:\s*&quot;([^&]+)&quot;|font-family:\s*"([^"]+)"|font-family:\s*'([^']+)'/i);
    if (ffMatch) {
      fontFamily = ffMatch[1] || ffMatch[2] || ffMatch[3] || 'sans-serif';
    }

    // Text align
    let textAlign = 'center';
    const taMatch = innerHtml.match(/text-align:\s*([a-z]+)/i);
    if (taMatch) textAlign = taMatch[1];

    // White space
    const whiteSpace = innerHtml.includes('nowrap') ? 'nowrap' : 'normal';

    // Role classification
    let role = 'generic';
    const lower = cleanText.toLowerCase();

    if (cleanText === '&' || cleanText === '♥' || cleanText === '囍' || cleanText === 'AND') {
      role = 'ampersand';
    } else if (
      lower.includes('chú rể') || lower.includes('groom') ||
      lower === 'quốc huy' || lower === 'minh trí' || lower === 'gia khánh' ||
      lower === 'văn quân' || lower === 'hoàng nam' || lower === 'văn quang'
    ) {
      role = 'groom_name';
    } else if (
      lower.includes('cô dâu') || lower.includes('bride') ||
      lower === 'mai anh' || lower === 'thuỳ dương' || lower === 'quỳnh anh' ||
      lower === 'thu trang' || lower === 'thanh hằng' || lower === 'thanh vân'
    ) {
      role = 'bride_name';
    } else if (lower.includes('nhà trai') || lower.includes('ông:') || lower.includes('thân phụ:') || lower.includes('ông bà:')) {
      role = 'groom_family';
    } else if (lower.includes('nhà gái') || lower.includes('bà:') || lower.includes('thân mẫu:')) {
      role = 'bride_family';
    } else if (lower.includes('tư gia') || lower.includes('trung tâm') || lower.includes('palace') || lower.includes('sảnh') || lower.includes('địa chỉ:') || lower.includes('hà nội')) {
      role = 'venue_address';
    } else if (lower.includes('kính mời') || lower.includes('trân trọng') || lower.includes('thân mến') || lower.includes('chung vui')) {
      role = 'invitation_message';
    } else if (fontSize >= 28 && cleanText.length < 35 && !lower.includes('thành hôn') && !lower.includes('ngày') && !lower.includes('tháng')) {
      role = 'title_or_name';
    }

    // Calculate initial height if 0
    if (height <= 0) {
      const wrap = simulateTextWrap(cleanText, width, fontSize, fontFamily);
      height = wrap.height;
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
      whiteSpace,
      originalText: cleanText,
      role
    });
  }

  return {
    source: 'CINELOVE',
    canvasWidth,
    canvasHeight,
    textBoxes
  };
}

/**
 * Parse ChungDoi template HTML and extract Next.js RSC components
 */
function parseChungDoiDOM(htmlContent) {
  let groomName = '';
  let brideName = '';
  let groomFather = '';
  let groomMother = '';
  let brideFather = '';
  let brideMother = '';
  let partyVenue = '';
  let address = '';

  const regex = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
  let match;
  let stream = '';
  while ((match = regex.exec(htmlContent)) !== null) {
    try {
      stream += JSON.parse(`"${match[1]}"`);
    } catch (e) {
      stream += match[1];
    }
  }

  function getField(key) {
    const m = stream.match(new RegExp(`"${key}"\\s*:\\s*"([^"\\\\]*)"`, 'i'));
    return m ? m[1] : '';
  }

  groomName = getField('groomFullName') || getField('groomShortName') || 'Lê Hoàng Nam';
  brideName = getField('brideFullName') || getField('brideShortName') || 'Thuỳ Dương';
  groomFather = getField('groomFather');
  groomMother = getField('groomMother');
  brideFather = getField('brideFather');
  brideMother = getField('brideMother');
  partyVenue = getField('partyVenue') || getField('ceremonyVenue') || 'Tư gia';
  address = getField('address') || getField('partyAddress') || '';

  // ChungDoi has responsive sections with Tailwind containers
  // Standard mobile container width: min(viewportWidth - 32, 640)
  return {
    source: 'CHUNGDOI',
    canvasWidth: 640,
    extracted: {
      groomName,
      brideName,
      groomFather,
      groomMother,
      brideFather,
      brideMother,
      partyVenue,
      address
    }
  };
}

module.exports = {
  estimateTextWidth,
  simulateTextWrap,
  parseCineLoveDOM,
  parseChungDoiDOM
};
