import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { brandLoveaPreviewHead } from '../../fe/web/src/features/invitation/loveaPreviewMetadata.ts';

const app = fileURLToPath(new URL('../../', import.meta.url));
const cover = '/images/covers/v5/C122/preview.jpg';
const body = '<BODY data-origin="CineLove">\r\n<style>.CineLove{color:#800018}</style><script>window.provider="CineLove";</script><h1>Minh Quân &amp; Hải Yến</h1><p>22/03/2050</p></BODY></html>';
const document = head => '<!doctype html><html lang="vi"><HeAd data-x=">">' + head + '</HeAd>' + body;

test('changes only head metadata and preserves body bytes, names, dates, scripts and styles', () => {
  const input = document('<title>Minh Quân &amp; Hải Yến • 22/03/2050 - Thiệp online CineLove</title>');
  const output = brandLoveaPreviewHead(input, 'thiep-cuoi-122', cover);
  assert.equal(output.slice(output.indexOf('<BODY')), body);
  assert.match(output, /Minh Quân &amp; Hải Yến • 22\/03\/2050 - Thiệp online Lovea/);
  assert.match(output, /href="\/media\/lovea\/lovea-mark.svg"/);
  assert.match(output, /content="\/images\/covers\/v5\/C122\/preview.jpg"/);
});

test('rebrands combined old identities without duplicate Lovea names', () => {
  for (const title of ['Chung Đôi × CineLove', 'CineLove & ChungDoi', 'Chung Doi / CineLove']) {
    const output = brandLoveaPreviewHead(document('<title>' + title + '</title>'), 'thiep-cuoi-122');
    assert.match(output, /<title>Lovea<\/title>/);
  }
});

test('preserves the wedding phrase chung đôi while adding the product brand', () => {
  const output = brandLoveaPreviewHead(document('<title>Ngày Mình Chung Đôi - An &amp; Mai</title>'), 'wedding');
  assert.match(output, /<title>Ngày Mình Chung Đôi - An &amp; Mai \| Lovea<\/title>/);
});

test('removes archived icon families and app manifest, leaving one actual Lovea favicon', () => {
  const output = brandLoveaPreviewHead(document('<title>CineLove</title><link rel="shortcut icon" href="https://cinelove.me/favicon.ico"><link rel="apple-touch-icon" href="/old-apple.png"><link rel="mask-icon" href="/old-mask.svg"><link rel="manifest" href="https://cinelove.me/manifest.json">'), 'wedding');
  const head = output.slice(0, output.indexOf('<BODY'));
  assert.equal((head.match(/rel="icon"/g) || []).length, 1);
  assert.doesNotMatch(head, /shortcut|apple-touch-icon|mask-icon|manifest\.json|favicon\.ico/);
  assert.match(head, /type="image\/svg\+xml" href="\/media\/lovea\/lovea-mark.svg"/);
});

test('normalizes titles, site name, descriptions and canonical sharing URLs without fake domains', () => {
  const output = brandLoveaPreviewHead(document('<title>An &amp; Mai</title><meta property="og:title" content="An và Mai - CineLove"><meta name="twitter:title" content="An và Mai - ChungDoi"><meta property="og:site_name" content="Chung Đôi × CineLove"><meta name="description" content="Thiệp của An và Mai tại https://cinelove.me/wedding"><link rel="canonical" href="https://cinelove.me/old"><meta property="og:url" content="https://cinelove.me/old"><meta name="twitter:url" content="https://chungdoi.com/old">'), 'thiep-cuoi-122');
  const head = output.slice(0, output.indexOf('<BODY'));
  assert.doesNotMatch(head, /CineLove|ChungDoi|Chung Đôi|cinelove\.me|chungdoi\.com/);
  assert.match(head, /property="og:site_name" content="Lovea"/);
  assert.equal((head.match(/\/templates\/lovea\/thiep-cuoi-122\/preview\.html/g) || []).length, 3);
  assert.doesNotMatch(head, /lovea\.(?:me|com|vn)|https:\/\/Lovea/);
});

test('omits old vendor share images when no reviewed cover is available', () => {
  const output = brandLoveaPreviewHead(document('<meta property="og:image" content="https://assets.cinelove.me/old.jpg"><meta name="twitter:image" content="/legacy/cinelove/old.jpg"><meta property="og:image:secure_url" content="https://assets.cinelove.me/old.jpg">'), 'wedding');
  const head = output.slice(0, output.indexOf('<BODY'));
  assert.doesNotMatch(head, /og:image|twitter:image|old\.jpg/);
});

test('removes provider contacts before rebranding without inventing email addresses or domains', () => {
  const output = brandLoveaPreviewHead(document('<title>hello@cinelove.me</title><meta name="description" content="cinelove.contact@gmail.com chungdoi.support@gmail.com hello@cinelove.me https://cinelove.me/contact an.mai@example.com">'), 'wedding');
  const head = output.slice(0, output.indexOf('<BODY'));
  assert.doesNotMatch(head, /cinelove|chungdoi|lovea[^\s"<>]*@|@lovea|https?:\/\/lovea|lovea\.(?:me|com|vn)/i);
  assert.match(head, /an\.mai@example\.com/);
  assert.match(head, /<title>Lovea<\/title>/);
});

test('retains an existing non-vendor share image when no replacement is supplied', () => {
  const output = brandLoveaPreviewHead(document('<meta property="og:image" content="/images/wedding-existing.jpg">'), 'wedding');
  assert.match(output, /property="og:image" content="\/images\/wedding-existing.jpg"/);
});

test('keeps font/CSS links and raw-text head script/style blocks byte exact', () => {
  const raw = '<link rel="stylesheet" href="https://assets.cinelove.me/fonts/font.css"><style>.CineLove::before{content:"</head><body>"}</style><script>window.raw="</head><body>";</script>';
  const output = brandLoveaPreviewHead(document(raw + '<title>CineLove</title>'), 'wedding');
  assert.ok(output.includes(raw));
  assert.equal(output.slice(output.indexOf('<BODY')), body);
  assert.match(output, /<title>Lovea<\/title>/);
});

test('escapes changed metadata attributes and canonical slug without creating tags', () => {
  const output = brandLoveaPreviewHead(document('<title>An &amp; Mai</title><meta name="description" content="CineLove &quot;&gt;&lt;script&gt;evil&lt;/script&gt; &amp; Mai">'), 'wedding"><script>evil</script>');
  const head = output.slice(0, output.indexOf('<BODY'));
  assert.doesNotMatch(head, /<script>/);
  assert.match(head, /Lovea &quot;&gt;&lt;script&gt;evil&lt;\/script&gt; &amp; Mai/);
  assert.match(head, /wedding%22%3E%3Cscript%3Eevil%3C%2Fscript%3E/);
});

test('is idempotent, including duplicate original title/icon/share tags', () => {
  const input = document('<title>An &amp; Mai - CineLove</title><title>ChungDoi</title><link rel="icon" href="/old.ico"><link rel="shortcut icon" href="/old2.ico"><meta property="og:title" content="CineLove"><meta property="og:title" content="ChungDoi">');
  const first = brandLoveaPreviewHead(input, 'thiep-cuoi-122', cover);
  assert.equal(brandLoveaPreviewHead(first, 'thiep-cuoi-122', cover), first);
});

test('inserts a head in a full headless document while leaving the body untouched', () => {
  const output = brandLoveaPreviewHead('<html>' + body, 'wedding');
  assert.match(output, /<head><title>Lovea<\/title>/);
  assert.equal(output.slice(output.indexOf('<BODY')), body);
  assert.equal(brandLoveaPreviewHead(output, 'wedding'), output);
});

test('leaves standalone HTML fragments unchanged', () => {
  const input = '<main><h1>CineLove wedding archive</h1></main>';
  assert.equal(brandLoveaPreviewHead(input, 'wedding'), input);
});

test('every active reviewed profile cover referenced by metadata exists in the actual public assets', () => {
  const invitation = path.join(app, 'fe/web/src/features/invitation');
  const source = fs.readFileSync(path.join(invitation, 'weddingCoverV5.ts'), 'utf8');
  const files = [...source.matchAll(/import\s+\w+\s+from '\.\/([^']+Profiles\.json)'/g)].map(match => match[1]);
  const profiles = Object.assign({}, ...files.map(file => JSON.parse(fs.readFileSync(path.join(invitation, file), 'utf8'))));
  const catalog = JSON.parse(fs.readFileSync(path.join(app, 'fe/web/src/services/fullTemplateCatalog.json'), 'utf8'));
  let checked = 0;
  for (const item of catalog) {
    const profile = profiles[item.originalSlug];
    if (!profile) continue;
    const image = path.join(app, 'fe/web/public/images/covers/v5', profile.code.replace(/^CL(?=\d)/, 'L'), 'preview.jpg');
    assert.ok(fs.statSync(image).isFile(), item.originalSlug + ': actual cover preview');
    checked += 1;
  }
  assert.ok(checked > 0);
  assert.ok(fs.statSync(path.join(app, 'fe/web/public/media/lovea/lovea-mark.svg')).isFile());
});
