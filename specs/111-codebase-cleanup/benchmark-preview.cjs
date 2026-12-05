const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const label = process.argv[2] || 'before';
(async () => {
  const rows = [];
  for (const slug of ['thiep-cuoi-122', 'thiep-cuoi-66']) {
    const samples = [], hashes = new Set(); let bytes = 0;
    for (let index = 0; index < 9; index++) {
      const started = performance.now();
      const response = await fetch('http://localhost:5183/legacy/cinelove/cinelove.me/template/' + slug + '/preview.html');
      if (!response.ok) throw Error('Preview HTTP ' + response.status);
      const body = Buffer.from(await response.arrayBuffer());
      samples.push(performance.now() - started); bytes = body.length;
      hashes.add(crypto.createHash('sha256').update(body).digest('hex'));
    }
    const warm = samples.slice(1).sort((a, b) => a - b);
    rows.push({ slug, firstMs: samples[0], medianWarmMs: (warm[3] + warm[4]) / 2, samples, bytes, hashes: [...hashes] });
  }
  const result = { label, rows };
  fs.writeFileSync(path.join(__dirname, 'preview-' + label + '.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
})().catch(error => { console.error(error); process.exitCode = 1; });
