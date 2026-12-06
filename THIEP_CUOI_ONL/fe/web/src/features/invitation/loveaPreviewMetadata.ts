/** Brand only the document head. Archived body/style/script bytes stay untouched. */
interface Tag {
  name: string;
  closing: boolean;
  start: number;
  end: number;
  raw: string;
}

function nextTag(html: string, from: number): Tag | null {
  let start = html.indexOf('<', from);
  while (start !== -1) {
    if (html.startsWith('<!--', start)) {
      const close = html.indexOf('-->', start + 4);
      const end = close < 0 ? html.length : close + 3;
      return { name: '!comment', closing: false, start, end, raw: html.slice(start, end) };
    }
    const match = /^<\s*(\/?)\s*([a-z][\w:-]*)\b/i.exec(html.slice(start));
    if (match) {
      let quote = '';
      for (let index = start + match[0].length; index < html.length; index += 1) {
        const character = html[index];
        if (quote) { if (character === quote) quote = ''; }
        else if (character === '"' || character === "'") quote = character;
        else if (character === '>') {
          return { name: match[2].toLowerCase(), closing: !!match[1], start, end: index + 1, raw: html.slice(start, index + 1) };
        }
      }
      return null;
    }
    start = html.indexOf('<', start + 1);
  }
  return null;
}

function rawTextEnd(html: string, tag: Tag): { start: number; end: number } | null {
  if (tag.closing || !['script', 'style', 'title', 'textarea'].includes(tag.name)) return null;
  const pattern = new RegExp('</\\s*' + tag.name + '\\s*>', 'ig');
  pattern.lastIndex = tag.end;
  const closing = pattern.exec(html);
  return closing ? { start: closing.index, end: pattern.lastIndex } : { start: html.length, end: html.length };
}

function headRange(html: string): { start: number; end: number; wrap: boolean } | null {
  let position = 0;
  let start: number | undefined;
  for (let tag = nextTag(html, position); tag; tag = nextTag(html, position)) {
    if (tag.name === 'head') {
      if (!tag.closing && start === undefined) start = tag.end;
      else if (tag.closing && start !== undefined) return { start, end: tag.start, wrap: false };
    }
    if (tag.name === 'body' && !tag.closing) return { start: start ?? tag.start, end: tag.start, wrap: start === undefined };
    position = rawTextEnd(html, tag)?.end ?? tag.end;
  }
  return start === undefined ? null : { start, end: html.length, wrap: false };
}

function decode(value: string): string {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|lt|gt);/gi, (entity, code: string) => {
    if (code[0] === '#') {
      const point = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : entity;
    }
    return ({ amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' } as Record<string, string>)[code.toLowerCase()];
  });
}

function escape(value: string): string {
  return value.replace(/&(?!(?:#x[\da-f]+|#\d+|[a-z][a-z\d]+);)/gi, '&amp;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    .replace(/\r/g, '&#13;').replace(/\n/g, '&#10;');
}

function attributes(tag: Tag): Map<string, string> {
  const opening = /^<\s*\/?\s*[\w:-]+/.exec(tag.raw)?.[0].length || 0;
  const body = tag.raw.slice(opening, -1);
  const values = new Map<string, string>();
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of body.matchAll(pattern)) values.set(match[1].toLowerCase(), decode(match[2] ?? match[3] ?? match[4] ?? ''));
  return values;
}

function renderTag(name: string, values: Map<string, string>): string {
  return '<' + name + [...values].map(([key, value]) => ` ${key}="${escape(value)}"`).join('') + '>';
}

const vendor = /cinelove|chungdoi|chung[\s_-]*đôi/i;

function brandText(value: string): string {
  return decode(value)
    .replace(/[\w.+%-]+@[\w.-]+\.[a-z]{2,}/gi, address => vendor.test(address) ? 'Lovea' : address)
    .replace(/https?:\/\/(?:[\w-]+\.)*(?:cinelove\.me|chungdoi\.(?:com|vn))[^\s"'<>]*/gi, 'Lovea')
    .replace(/\b(?:www\.)?(?:cinelove\.me|chungdoi\.(?:com|vn))\b/gi, 'Lovea')
    .replace(/\b(?:cinelove|chungdoi)\b/gi, 'Lovea')
    .replace(/\bchung\s+(?:đôi|doi)\s*(?:×|x|&|\+|\/)\s*Lovea\b/giu, 'Lovea')
    .replace(/\bLovea\s*(?:×|x|&|\+|\/)\s*chung\s+(?:đôi|doi)\b/giu, 'Lovea')
    .replace(/(^|\s[|–—-]\s*)chung\s+(?:đôi|doi)\s*$/giu, '$1Lovea')
    .replace(/\bLovea(?:\s*(?:×|x|&|\+|\/|\||[–—-])\s*Lovea)+\b/giu, 'Lovea');
}

function brandedTitle(value: string): string {
  const result = brandText(value).trim();
  return /\blovea\b/i.test(result) ? result : result ? result + ' | Lovea' : 'Lovea';
}

/** A local image is supplied only from a reviewed, materialized cover profile. */
export function brandLoveaPreviewHead(html: string, templateSlug: string, coverImageUrl?: string): string {
  const range = headRange(html);
  if (!range) return html;
  const head = html.slice(range.start, range.end);
  const canonical = '/templates/lovea/' + encodeURIComponent(templateSlug) + '/preview.html';
  const cover = coverImageUrl && /^\/images\/covers\/v5\/[a-z\d_-]+\/preview\.jpg$/i.test(coverImageUrl) ? coverImageUrl : undefined;
  const titleTag = (() => {
    let position = 0;
    for (let tag = nextTag(head, position); tag; tag = nextTag(head, position)) {
      if (tag.name === 'title' && !tag.closing) return brandedTitle(head.slice(tag.end, rawTextEnd(head, tag)!.start));
      position = rawTextEnd(head, tag)?.end ?? tag.end;
    }
    return 'Lovea';
  })();
  const seen = new Set<string>();
  const pieces: string[] = [];
  let cursor = 0;
  let position = 0;
  for (let tag = nextTag(head, position); tag; tag = nextTag(head, position)) {
    pieces.push(head.slice(cursor, tag.start));
    let replacement = tag.raw;
    const rawEnd = rawTextEnd(head, tag);
    position = rawEnd?.end ?? tag.end;
    if (tag.name === 'title' && !tag.closing) {
      replacement = seen.has('title') ? '' : tag.raw + escape(titleTag) + head.slice(rawEnd!.start, rawEnd!.end);
      seen.add('title');
    } else if (tag.name === 'link' && !tag.closing) {
      const values = attributes(tag), rel = (values.get('rel') || '').toLowerCase();
      if (/\b(?:apple-touch-icon(?:-precomposed)?|mask-icon|manifest)\b/.test(rel)) replacement = '';
      else if (/\bicon\b/.test(rel)) {
        replacement = seen.has('icon') ? '' : '<link rel="icon" type="image/svg+xml" href="/media/lovea/lovea-mark.svg">';
        seen.add('icon');
      } else if (rel === 'canonical') {
        replacement = seen.has('canonical') ? '' : `<link rel="canonical" href="${escape(canonical)}">`;
        seen.add('canonical');
      }
    } else if (tag.name === 'meta' && !tag.closing) {
      const values = attributes(tag), key = (values.get('property') || values.get('name') || '').toLowerCase();
      const content = values.get('content') || '';
      const image = key === 'og:image' || key === 'twitter:image';
      if (image || ['og:title', 'twitter:title', 'og:site_name', 'og:url', 'twitter:url'].includes(key)) {
        if (seen.has(key)) replacement = '';
        else if (image && !cover && vendor.test(content)) replacement = '';
        else {
          seen.add(key);
          const next = image ? cover || content : key.endsWith(':url') ? canonical : key === 'og:site_name' ? 'Lovea' : brandedTitle(content);
          values.set('content', next);
          replacement = renderTag('meta', values);
        }
      } else if ((key.startsWith('og:image:') || key.startsWith('twitter:image:')) && (cover || vendor.test(content))) replacement = '';
      else if (['twitter:site', 'twitter:creator', 'msapplication-tileimage'].includes(key) && vendor.test(content)) replacement = '';
      else if (vendor.test(content)) {
        values.set('content', brandText(content));
        replacement = renderTag('meta', values);
      }
    } else if (rawEnd) replacement = head.slice(tag.start, rawEnd.end);
    pieces.push(replacement);
    cursor = position;
  }
  pieces.push(head.slice(cursor));
  if (!seen.has('title')) pieces.push('<title>' + escape(titleTag) + '</title>');
  if (!seen.has('icon')) pieces.push('<link rel="icon" type="image/svg+xml" href="/media/lovea/lovea-mark.svg">');
  if (!seen.has('canonical')) pieces.push(`<link rel="canonical" href="${escape(canonical)}">`);
  for (const [key, value] of [['og:title', titleTag], ['og:site_name', 'Lovea'], ['og:url', canonical], ...(cover ? [['og:image', cover]] : [])]) {
    if (!seen.has(key)) pieces.push(`<meta property="${key}" content="${escape(value)}">`);
  }
  const branded = pieces.join('');
  return html.slice(0, range.start) + (range.wrap ? '<head>' + branded + '</head>' : branded) + html.slice(range.end);
}
