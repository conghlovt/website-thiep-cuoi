const assert = require('node:assert/strict');
const { connect } = require('../../../specs/111-codebase-cleanup/browser-checks/browser.cjs');

(async () => {
  const browser = await connect();
  try {
    await browser.navigate('/templates/lovea/thiep-cuoi-8/preview.html', '!!document.querySelector(".v5-open")');
    const registry = await browser.run(`(async () => {
      const registrySource=await(await fetch('/src/services/publicTemplateRegistry.ts')).text();
      const catalogUrl=registrySource.match(/from ["']([^"']*catalogData[^"']*)["']/)[1];
      const { WEDDING_TEMPLATES } = await import(catalogUrl);
      const { loadPublicTemplateCatalog } = await import('/src/services/publicTemplateRegistry.ts');
      const source = WEDDING_TEMPLATES.find(t => t.originalSlug === 'thiep-cuoi-8');
      const before = { thumbnailUrl: source.thumbnailUrl, showcaseUrl: source.showcaseUrl };
      const fetchOriginal = window.fetch;
      const row = { id: source.id, code: source.code, slug: source.slug, original_slug: source.originalSlug,
        name: source.name, tier: source.tier, thumbnail_url: '/legacy/cinelove/images/logos/logo-cinelove-full.png',
        admin_generated: false, admin_status: 'PUBLISHED' };
      window.fetch = async () => new Response(JSON.stringify({ success: true, data: [row,
        { ...row, id: 'generated-artwork-test', slug: 'generated-artwork-test', code: 'TEST-ART', original_slug: '',
          admin_generated: true, thumbnail_url: '/uploads/custom-cover.jpg' }] }));
      try {
        await loadPublicTemplateCatalog(true);
        await loadPublicTemplateCatalog(true);
        const generated = WEDDING_TEMPLATES.find(t => t.id === 'generated-artwork-test');
        return { before, after: { thumbnailUrl: source.thumbnailUrl, showcaseUrl: source.showcaseUrl },
          generated: generated.thumbnailUrl };
      } finally { window.fetch = fetchOriginal; }
    })()`);
    assert.deepEqual(registry.after, registry.before);
    assert.equal(registry.generated, '/uploads/custom-cover.jpg');

    const cleanup = await browser.run(`(async () => {
      const { removeTemplateProviderBrand } = await import('/src/features/invitation/templateProviderBrand.ts');
      const doc = document.implementation.createHTMLDocument('Brand fixture');
      doc.body.innerHTML = '<div class="watermark">CineLove</div><img src="/images/logos/logo-cinelove-full.png">'
        + '<div style="background-image:url(/images/logo-cinelove-full.png)"></div>'
        + '<a href="https://cinelove.me">Provider</a>'
        + '<img id="photo" src="https://assets.cinelove.me/templates/assets/couple/photo.jpg">'
        + '<div id="decoration">US ABOUT 喜歡你</div><div data-cl-dirty><span class="watermark">Custom</span></div>';
      removeTemplateProviderBrand(doc); removeTemplateProviderBrand(doc);
      return { logos: doc.querySelectorAll('img[src*="logo"],a,[style*="logo"]').length,
        watermarks: doc.querySelectorAll('body > .watermark').length,
        photo: !!doc.querySelector('#photo'), decoration: doc.querySelector('#decoration').textContent,
        custom: !!doc.querySelector('[data-cl-dirty] .watermark'), styles: doc.querySelectorAll('#lovea-provider-brand-style').length };
    })()`);
    assert.deepEqual(cleanup, { logos: 0, watermarks: 0, photo: true, decoration: 'US ABOUT 喜歡你', custom: true, styles: 1 });

    const related = [8, 40, 69, 78, 144, 148, 157, 161, 162];
    for (const width of [390, 1440]) {
      await browser.viewport(width, width === 390 ? 844 : 1000, width === 390);
      for (const number of related) {
        await browser.navigate('/templates/lovea/thiep-cuoi-' + number + '/preview.html', '!!document.querySelector("#root-page-container")');
        assert.equal(await browser.run(`document.querySelectorAll('.watermark,.watermark-content,.watermark-link,img[src*="logo-cinelove"]').length`), 0);
        if (number !== 8) continue;
        await browser.until('!!document.querySelector(".v5-open")');
        await browser.run('document.querySelector(".v5-open").focus()');
        await browser.shot('cl08-clean-cover-' + width);
        await browser.press('Enter', 'Enter', 13);
        await browser.until('document.querySelector("[data-v5-cover]").hidden');
        assert.ok(await browser.run('document.querySelector("#root-page-container").getBoundingClientRect().height > 1000'));
        await browser.shot('cl08-clean-interior-' + width);
      }
    }
    console.log('PASS: provider cleanup, repeated catalog refresh, generated artwork, 9 scrapbook templates at desktop/mobile, CL08 keyboard opening.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
