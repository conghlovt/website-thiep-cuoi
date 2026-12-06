process.env.QA_BROWSER = process.env.QA_BROWSER || 'edge';
process.env.QA_ORIGIN = 'http://localhost:5185';
const fs = require('node:fs');
const path = require('node:path');
const { connect } = require('./browser.cjs');
let browser;
(async () => {
  const checks = [];
  try {
    browser = await connect();
    await browser.navigate('/editor-template/thiep-cuoi-69', '!!document.querySelector(".editor-toolbar")');
    await browser.until('document.querySelector("iframe")?.style.opacity === "1"', 25000);
    const actual = await browser.run(`(()=>{const d=document.querySelector('iframe').contentDocument;return {text:d.body.innerText,source:d.getElementById('lovea-source-template').textContent}})()`);
    checks.push({ name: 'Actual editor venue is branded while embedded original source stays intact', passed: !/CineLove/i.test(actual.text) && /CineLove/i.test(actual.source) && /Lovea/i.test(actual.text) });
    await browser.run(`(()=>{const nav=document.querySelector('nav[aria-label="Các bước tạo thiệp"]'),select=nav?.querySelector('select');if(select){select.value='1';select.dispatchEvent(new Event('change',{bubbles:true}));}else [...(nav?.querySelectorAll('button')||[])].find(n=>n.textContent.includes('Lịch & địa điểm'))?.click()})()`);
    await browser.wait(250);
    const controls = await browser.run(`([...document.querySelectorAll('input:not([type="password"]),textarea,select')].filter(n=>n.getClientRects().length&&/cinelove|chungdoi/i.test(n.value||'')).map(n=>n.id||n.getAttribute('aria-label')||n.tagName))`);
    checks.push({ name: 'Visible editor event fields do not expose old default branding', passed: controls.length === 0, evidence: controls });
    const results = await browser.run(`(async()=>{
      const {brandLoveaTemplateDefaults:brand}=await import('/src/features/invitation/loveaTemplateBrand.ts');
      const {stripLegacyBrandTextNodes:strip}=await import('/src/features/invitation/templateDomSync.ts');
      const d=document.implementation.createHTMLDocument('Brand boundary fixture');
      const source={nodes:{venue:{props:{text:'Khách sạn CineLove'}},custom:{props:{text:'CineLove'}},plain:{props:{text:'Tên địa điểm'}},prose:{props:{text:'Ngày mình chung đôi'}},contacts:{props:{text:'hello@cinelove.me https://cinelove.me'}}}};
      d.body.innerHTML='<div id="root-page-container"><div data-node-id="venue"><p style="color:rgb(122,16,39)">Khách sạn <strong>CineLove</strong></p><img src="/legacy/cinelove/photo.jpg"></div><div data-node-id="custom" data-cl-dirty>Địa điểm riêng CineLove</div><div data-node-id="plain">Nội dung CineLove do khách nhập</div><div data-node-id="prose">Ngày mình chung đôi</div><div data-node-id="contacts">hello@cinelove.me https://cinelove.me</div><script>window.fixture="CineLove"</script><style>.CineLove{color:red}</style></div><p id="outside">Bản ghi lịch sử CineLove</p>';
      const m=d.createElement('script');m.id='lovea-source-template';m.type='application/json';m.textContent=JSON.stringify(source);d.body.appendChild(m);
      const beforeMetadata=m.textContent, beforeStyle=d.querySelector('style').textContent, beforeScript=d.querySelector('#root-page-container script').textContent;
      brand(d);
      const value=id=>d.querySelector('[data-node-id="'+id+'"]').textContent;
      const results=[
        {name:'Only supplied provider placeholder becomes Lovea',passed:value('venue')==='Khách sạn Lovea'},
        {name:'Editor-owned custom text remains byte exact',passed:value('custom')==='Địa điểm riêng CineLove'},
        {name:'Unrelated non-default text is not rewritten',passed:value('plain')==='Nội dung CineLove do khách nhập'},
        {name:'Ordinary wedding prose stays intact',passed:value('prose')==='Ngày mình chung đôi'},
        {name:'Contact domains are never invented',passed:value('contacts')==='hello@cinelove.me https://cinelove.me'},
        {name:'Source metadata is unchanged',passed:m.textContent===beforeMetadata},
        {name:'Image URL and text markup/style stay intact',passed:d.querySelector('img').getAttribute('src')==='/legacy/cinelove/photo.jpg'&&d.querySelector('strong').textContent==='Lovea'&&d.querySelector('p').style.color==='rgb(122, 16, 39)'},
        {name:'Source script and CSS bytes stay intact',passed:d.querySelector('style').textContent===beforeStyle&&d.querySelector('#root-page-container script').textContent===beforeScript},
        {name:'Text outside source canvas is unchanged',passed:d.getElementById('outside').textContent==='Bản ghi lịch sử CineLove'}
      ];
      const after=d.body.innerHTML;brand(d);results.push({name:'Repeated application is idempotent',passed:d.body.innerHTML===after});
      strip(d);results.push({name:'Legacy credit cleaner also preserves editor-owned text',passed:value('custom')==='Địa điểm riêng CineLove'});
      const isolated=document.implementation.createHTMLDocument('Serialized');isolated.body.innerHTML='<div id="root-page-container"><div data-node-id="venue">Khách sạn CineLove</div></div>';const meta=isolated.createElement('script');meta.id='lovea-source-template';meta.textContent=JSON.stringify(source);isolated.body.appendChild(meta);
      new Function('doc','('+brand.toString()+')(doc)')(isolated);
      results.push({name:'Serialized standalone function has no missing closure',passed:isolated.querySelector('[data-node-id="venue"]').textContent==='Khách sạn Lovea'});
      return results;
    })()`);
    checks.push(...results);
  } catch (error) { checks.push({ name: 'Browser boundary scenario completes', passed: false, error: error.message }); }
  finally {
    if (browser) { checks.push({ name: 'No runtime exception', passed: browser.exceptions.length === 0 }); await browser.close(); }
    const result = { passed: checks.filter(check => check.passed).length, total: checks.length, checks };
    fs.writeFileSync(path.join(__dirname, 'default-boundaries.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result));
    if (checks.some(check => !check.passed)) process.exitCode = 1;
  }
})();
