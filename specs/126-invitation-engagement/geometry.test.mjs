import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fitFaces } from '../../THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/faceCrop.ts';
import { sourceCoupleNames } from '../../THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/sourceCoupleNames.ts';
import { splitCoupleText } from '../../THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/coupleText.ts';

test('combined names retain ampersands, hyphens and source line breaks', () => {
  for (const separator of [' & ', '\n\n&\n', '   -   ', '\n']) {
    assert.deepEqual(splitCoupleText('Minh An'+separator+'Hải Hà'),['Minh An',separator,'Hải Hà']);
  }
});

test('portrait frame aligns an off-center face using image excess, without zooming it away', () => {
  const face={x:.74,y:.3,width:.1,height:.2}, crop=fitFaces(1600,900,300,400,[face]);
  const visibleWidth=(300/400)/(1600/900), left=crop.x*(1-visibleWidth);
  assert.ok(left<=face.x && left+visibleWidth>=face.x+face.width);
  assert.ok(crop.x>.8);assert.equal(crop.zoom,1);
});
test('landscape frame preserves a high face instead of cutting it with center crop', () => {
  const face={x:.35,y:.08,width:.2,height:.16}, crop=fitFaces(900,1600,400,220,[face]);
  const visibleHeight=(900/1600)/(400/220), top=crop.y*(1-visibleHeight);
  assert.ok(top<=face.y && top+visibleHeight>=face.y+face.height);
});
test('couple bounding region keeps both faces where the frame can contain them', () => {
  const faces=[{x:.28,y:.25,width:.12,height:.18},{x:.55,y:.3,width:.12,height:.18}];
  const crop=fitFaces(1200,1000,600,800,faces), width=(600/800)/(1200/1000), left=crop.x*(1-width);
  assert.ok(left<=faces[0].x);assert.ok(left+width>=.67);
  assert.deepEqual(fitFaces(600,800,300,400,[]),{x:.5,y:.5,zoom:1,imageAspect:.75,frameAspect:.75});
});
test('a wide group fits the whole photo when cover would remove a face', () => {
  const crop=fitFaces(1800,900,300,500,[{x:.1,y:.3,width:.1,height:.15},{x:.8,y:.3,width:.1,height:.15}]);
  assert.equal(crop.fit,'contain');assert.equal(crop.zoom,1);
});
test('role labels establish names; layout alone does not invent roles', () => {
  const node=(nodeId,defaultText,top)=>({nodeId,defaultText,top,left:100,width:180,height:28,type:'text'});
  const nodes=[node('label','Cô dâu',100),node('name','Nguyễn Mai Anh',140),node('repeat','Nguyễn Mai Anh',800),node('short','Mai Anh',10),node('unknown','Phạm Quốc Huy',300)];
  assert.deepEqual([...sourceCoupleNames(nodes)], [['name','brideName'],['repeat','brideName'],['short','brideName']]);
  assert.equal(sourceCoupleNames(nodes.filter(n=>n.nodeId!=='label')).size,0);
});
