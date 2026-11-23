const fs = require('fs');
const path = require('path');

const catalog = JSON.parse(fs.readFileSync('d:/developer/Website/THIEP_CUOI_ONL/frontend/src/services/fullTemplateCatalog.json', 'utf8'));

console.log('Total catalog templates:', catalog.length);

const cineloveSample = catalog.find(t => t.source === 'CINELOVE');
const chungdoiSample = catalog.find(t => t.source === 'CHUNGDOI');

console.log('CineLove sample:', cineloveSample?.id, cineloveSample?.demoUrl);
console.log('ChungDoi sample:', chungdoiSample?.id, chungdoiSample?.demoUrl);

function inspectHtml(filePath) {
  const fullPath = path.join('d:/developer/Website/THIEP_CUOI_ONL/frontend/public', filePath.replace(/^\//, ''));
  if (!fs.existsSync(fullPath)) {
    return { error: 'File not found: ' + fullPath };
  }
  const content = fs.readFileSync(fullPath, 'utf8');
  
  // Find interesting tags/classes
  const textBoxCount = (content.match(/text-box-component/g) || []).length;
  const photoBoxCount = (content.match(/photo-box-component|photo-component/g) || []).length;
  const dataNodeCount = (content.match(/data-node-id/g) || []).length;
  const rootPageContainer = content.includes('root-page-container');
  const pcContent = content.includes('pc-content');
  const pcContainer = content.includes('pc-container');
  const autoscrollRoot = content.includes('data-autoscroll-root');

  return {
    length: content.length,
    textBoxCount,
    photoBoxCount,
    dataNodeCount,
    rootPageContainer,
    pcContent,
    pcContainer,
    autoscrollRoot,
  };
}

console.log('\n--- CineLove Inspection ---');
console.log(inspectHtml(cineloveSample.demoUrl));

console.log('\n--- ChungDoi Inspection ---');
console.log(inspectHtml(chungdoiSample.demoUrl));
