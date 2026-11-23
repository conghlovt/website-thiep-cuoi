import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'd:/developer/Website';
const FRONTEND = path.join(ROOT, 'THIEP_CUOI_ONL/frontend');
const TPL_ROOT = path.join(FRONTEND, 'public/legacy/cinelove/cinelove.me/template');
const CLEANED_JSON = path.join(FRONTEND, 'src/features/invitation/cleanedTemplateAssets.json');
const RESTORED_JSON = path.join(FRONTEND, 'src/features/invitation/restoredTemplateAssets.json');

const cleaned = JSON.parse(fs.readFileSync(CLEANED_JSON, 'utf8'));
const restored = JSON.parse(fs.readFileSync(RESTORED_JSON, 'utf8'));

function resolveCleanUrl(rawUrl) {
  const decoded = rawUrl.replace(/&amp;/g, '&');
  if (cleaned[decoded]) return cleaned[decoded].url;
  if (restored[decoded]) return restored[decoded].url;

  const match = decoded.match(/(?:(?:assets|img|cdn)\.)?cinelove\.me\/(templates\/assets\/[^/?#]+\/[^/?#.]+)/i);
  if (!match) return rawUrl;
  const key = match[1];
  const rep = cleaned[key] || restored[key];
  if (!rep) return rawUrl;

  const crop = decoded.match(/[?&]crop=([\d.,-]+)/)?.[1]
    || decoded.match(/\.crop_([\d_]+)_/i)?.[1]?.replace(/_/g, ',');
  if (crop) {
    return (rep.crops && rep.crops[crop]) ? rep.crops[crop] : rawUrl;
  }
  return rep.url;
}

function cleanVisibleText(text) {
  if (!/cinelove/i.test(text)) return text;

  let out = text;

  // Credit / watermark phrases -> remove completely
  out = out.replace(/(?:designed\s+by|created\s+by|design)\s+cinelove\.me/gi, '');
  out = out.replace(/thiết\s+kế\s+thiệp(?:\s+cưới)?\s+online\s+tại\s+(?:cinelove\.me|cinelove)/gi, '');
  out = out.replace(/thiệp\s+online\s+tại\s+cinelove/gi, '');
  out = out.replace(/trung\s+tâm\s+thiệp\s+online\s+cinelove/gi, '');
  out = out.replace(/https?:\/\/cinelove\.me\/?/gi, '');
  out = out.replace(/cinelove\s+love\.\s*me/gi, 'Love. Me');

  // Venue / Host / Company phrases -> natural wedding equivalents
  out = out.replace(/tập\s+đoàn\s+công\s+nghệ\s+cinelove/gi, 'Ban Tổ Chức');
  out = out.replace(/trung\s+tâm\s+ti[eêệ]c\s+cưới\s+cinelove/gi, 'Trung Tâm Tiệc Cưới Grand Palace');
  out = out.replace(/trung\s+tâm\s+sự\s+kiện\s+cinelove/gi, 'Trung tâm sự kiện Grand Palace');
  out = out.replace(/nhà\s+hàng\s+cinelove\s+restaurant/gi, 'Nhà hàng Grand Palace');
  out = out.replace(/nhà\s+hàng\s+cinelove/gi, 'Nhà Hàng Grand Palace');
  out = out.replace(/cinelove\s+restaurant/gi, 'Grand Palace Restaurant');
  out = out.replace(/the\s+cinelove\s+hotel/gi, 'The Grand Palace Hotel');
  out = out.replace(/cinelove\s+hotel/gi, 'Grand Palace Hotel');
  out = out.replace(/khách\s+sạn\s+cinelove/gi, 'Khách sạn Grand Palace');
  out = out.replace(/cinelove\s+palace/gi, 'Grand Palace');
  out = out.replace(/tttm\s+cinelove/gi, 'TTTM Grand Center');
  out = out.replace(/cinelove\s+trân\s+trọng\s+kính\s+mời/gi, 'Trân trọng kính mời');

  // Any remaining standalone cinelove.me or cinelove
  out = out.replace(/cinelove\.me/gi, '');
  out = out.replace(/\bcinelove\b/gi, '');

  // Clean up leftover multiple spaces around removals without destroying intentional spacing
  out = out.replace(/[ \t]{2,}/g, ' ').replace(/^\s+$/g, '');
  return out;
}

function processHtml(html) {
  // 1. Rewrite all template asset image URLs (both https://assets|img|cdn.cinelove.me and https://cinelove.me/templates/assets/...)
  html = html.replace(
    /https?:\/\/(?:(?:assets|img|cdn)\.)?cinelove\.me\/templates\/assets\/[^\s"'()<>]+?\.(?:png|jpe?g|webp|jfif|gif|svg)(?:\?[^\s"'()<>]*)?/gi,
    (url) => resolveCleanUrl(url)
  );

  // 2. Remove Schema.org ld+json script containing CineLove
  html = html.replace(/<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?cinelove[\s\S]*?<\/script>/gi, '');

  // 3. Remove watermark container (<div class="... watermark ...">...</div>) & cinelove logo images
  html = html.replace(/<div[^>]*class=["'][^"']*\bwatermark\b[^"']*["'][^>]*>(?:<div[^>]*>[\s\S]*?<\/div>|[\s\S])*?<\/div>/gi, '');
  html = html.replace(/<div[^>]*class=["'][^"']*\bwatermark-content\b[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '');
  html = html.replace(/<a[^>]*class=["'][^"']*\bwatermark-link\b[^"']*["'][^>]*>[\s\S]*?<\/a>/gi, '');
  html = html.replace(/<img[^>]*src=["'][^"']*cinelove-logo[^"']*["'][^>]*>/gi, '');

  // 4. Clean <title>, <meta>, <link rel="canonical|icon|apple-touch-icon">
  html = html.replace(/<title[^>]*>([\s\S]*?)<\/title>/gi, (m, inner) => {
    const cleanedTitle = inner.replace(/\s*[-|–]\s*Thiệp online CineLove/gi, '').replace(/CineLove/gi, 'ChungĐôi.com').trim();
    return `<title>${cleanedTitle}</title>`;
  });
  html = html.replace(/<meta[^>]*name=["']twitter:(?:site|creator)["'][^>]*>/gi, '');
  html = html.replace(/<meta[^>]*property=["']og:url["'][^>]*>/gi, '');
  html = html.replace(/<link[^>]*href=["']https?:\/\/cinelove\.me[^"']*["'][^>]*>/gi, '');
  html = html.replace(/(<meta[^>]*content=["'])([^"']*cinelove[^"']*)(["'][^>]*>)/gi, (m, p1, content, p3) => {
    const cleanedMeta = content
      .replace(/https?:\/\/cinelove\.me\/images\/logos\/logo-cinelove-full\.png/gi, '')
      .replace(/https?:\/\/cinelove\.me/gi, 'https://chungdoi.com')
      .replace(/trên\s+CineLove/gi, 'tại ChungĐôi.com')
      .replace(/CineLove/gi, 'ChungĐôi.com');
    return `${p1}${cleanedMeta}${p3}`;
  });

  // 5. Clean alt/title/aria-label attributes containing cinelove
  html = html.replace(/(\b(?:alt|title|aria-label)=["'])([^"']*cinelove[^"']*)(["'])/gi, (m, p1, val, p3) => {
    return `${p1}${cleanVisibleText(val).trim()}${p3}`;
  });

  // 6. Clean visible text nodes inside <body> (preserving <script> and <style> blocks untouched)
  const bodyIdx = html.search(/<body\b/i);
  if (bodyIdx !== -1) {
    const headPart = html.slice(0, bodyIdx);
    let bodyPart = html.slice(bodyIdx);

    // Temporarily mask <script> and <style> blocks
    const blocks = [];
    bodyPart = bodyPart.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, (m) => {
      const idx = blocks.length;
      blocks.push(m);
      return `__BLOCK_MASK_${idx}__`;
    });

    // Replace text between > and <
    bodyPart = bodyPart.replace(/>([^<]+)</g, (m, text) => {
      if (!/cinelove/i.test(text)) return m;
      return `>${cleanVisibleText(text)}<`;
    });

    // Restore <script> and <style> blocks
    bodyPart = bodyPart.replace(/__BLOCK_MASK_(\d+)__/g, (_, idx) => blocks[Number(idx)]);
    html = headPart + bodyPart;
  }

  return html;
}

const dirs = fs.readdirSync(TPL_ROOT, { withFileTypes: true }).filter(d => d.isDirectory());
let updated = 0;

for (const d of dirs) {
  const f = path.join(TPL_ROOT, d.name, 'preview.html');
  if (!fs.existsSync(f)) continue;
  const orig = fs.readFileSync(f, 'utf8');
  const next = processHtml(orig);
  if (next !== orig) {
    fs.writeFileSync(f, next, 'utf8');
    updated++;
  }
}

console.log(`Processed ${dirs.length} templates. Updated ${updated} preview.html files.`);
