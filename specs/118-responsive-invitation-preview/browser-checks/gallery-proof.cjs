const fs = require('node:fs');
const path = require('node:path');
const {connect} = require('./browser.cjs');

(async () => {
  const browser = await connect();
  const checks = [];
  try {
    for (const width of [1440, 390]) {
      await browser.viewport(width, width === 390 ? 844 : 1000);
      await browser.navigate('/screenshots/preview118/index.html', 'document.querySelectorAll("article img").length===12');
      const result = await browser.run(`(async()=>{
        const images=[...document.images];
        for(const image of images){image.loading='eager';await image.decode();}
        return {width:innerWidth,overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),images:images.length,loaded:images.every(image=>image.complete&&image.naturalWidth>0),report:document.querySelector('#report pre').textContent.includes('Giới hạn và trạng thái')};
      })()`);
      checks.push({...result,passed:result.overflow===0&&result.loaded&&result.report&&result.images===12});
    }
    const urls = await browser.run(`[...document.querySelectorAll('img,nav a')].filter(node=>node.tagName==='IMG'||node.getAttribute('href').startsWith('/')).map(node=>node.src||node.href)`);
    if(urls.length!==14)throw new Error(`Expected 14 image/route URLs, got ${urls.length}`);
    const links = await Promise.all(urls.map(async url => {
      const response = await fetch(url);
      await response.arrayBuffer();
      return {url,status:response.status,type:response.headers.get('content-type')};
    }));
    const report = {checks,links,runtimeExceptions:browser.exceptions.length};
    fs.writeFileSync(path.join(__dirname,'gallery-proof.json'),JSON.stringify(report,null,2));
    console.log(JSON.stringify(report,null,2));
    if(checks.some(check=>!check.passed)||links.some(link=>link.status!==200)||browser.exceptions.length)process.exitCode=1;
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1});
