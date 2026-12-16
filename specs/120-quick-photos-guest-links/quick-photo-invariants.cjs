const assert = require('node:assert/strict');
const { replaceQuickPhotos, validateQuickPhotoFiles } = require('../../THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/quickPhotoReplacement.ts');
const { editorHistoryReducer, initialEditorHistory } = require('../../THIEP_CUOI_ONL/fe/web/src/features/lovea-editor/editorHistory.ts');
const results = [];
const test = (name, work) => { try { work(); results.push({ name, passed: true }); } catch (error) { results.push({ name, passed: false, message: error.message }); } };
const scope = { pageId: 'page-1', sourceTemplateId: 'template-1' };
const nodes = [{ nodeId: 'photo-1', type: 'photo', defaultImageUrl: '/original.jpg' }, { nodeId: 'photo-2', type: 'photo', defaultImageUrl: '/other.jpg' }];
const first = '/api/v1/media/11111111-1111-4111-8111-111111111111/content';
const second = '/api/v1/media/22222222-2222-4222-8222-222222222222/content';
const page = { ...scope, localRevision: 2, syncedRevision: 1, settings: { status: 'published', customSlug: 'stable-slug', qrBankAccounts: [] }, publishedRevision: 1, serverPublishedRevision: 6, serverRevision: 9,
  designState: { 'photo-1': { nodeId: 'photo-1', type: 'photo', crop: { x: .2, y: .7, zoom: 1.6 }, left: 14, top: 32, width: 200, height: 240, bgPosition: '20% 70%', bgSize: 'cover', motion: { preset: 'float' } }, text: { nodeId: 'text', type: 'text', text: 'Preserved' } },
  publishedDesignState: { original: true }, publishedSettings: { original: true } };
const changes = [{ nodeId: 'photo-1', expectedImageUrl: '/original.jpg', imageUrl: first }, { nodeId: 'photo-2', expectedImageUrl: '/other.jpg', imageUrl: second }];
test('Batch replaces only sources and preserves crop/layer/motion and untouched text', () => {
  const result = replaceQuickPhotos(page, scope, changes, nodes);
  assert.deepEqual(result.designState['photo-1'], { ...page.designState['photo-1'], imageUrl: first });
  assert.equal(result.designState.text, page.designState.text); assert.equal(result.localRevision, 3); assert.equal(page.designState['photo-1'].imageUrl, undefined);
});
test('Published snapshot, server lifecycle and settings never change', () => {
  const result = replaceQuickPhotos(page, scope, changes, nodes);
  for (const key of ['settings', 'publishedDesignState', 'publishedSettings', 'serverRevision', 'serverPublishedRevision', 'publishedRevision', 'syncedRevision']) assert.equal(result[key], page[key]);
});
test('Latest crop edited while uploading survives source replacement', () => {
  const current = { ...page, designState: { ...page.designState, 'photo-1': { ...page.designState['photo-1'], crop: { x: .9, y: .1, zoom: 2 } } } };
  assert.deepEqual(replaceQuickPhotos(current, scope, changes, nodes).designState['photo-1'].crop, current.designState['photo-1'].crop);
});
test('Changed source rejects entire batch before any mutation', () => {
  const current = { ...page, designState: { ...page.designState, 'photo-2': { nodeId: 'photo-2', type: 'photo', imageUrl: '/newer.jpg' } } };
  assert.throws(() => replaceQuickPhotos(current, scope, changes, nodes), /trong lúc tải/); assert.equal(current.designState['photo-1'].imageUrl, undefined);
});
test('Page/template switches cannot receive stale batch', () => {
  assert.throws(() => replaceQuickPhotos({ ...page, pageId: 'other' }, scope, changes, nodes));
  assert.throws(() => replaceQuickPhotos({ ...page, sourceTemplateId: 'other' }, scope, changes, nodes));
});
test('Missing and nonphoto targets reject batch', () => {
  assert.throws(() => replaceQuickPhotos(page, scope, changes, nodes.slice(0, 1)));
  assert.throws(() => replaceQuickPhotos(page, scope, changes, nodes.map(node => ({ ...node, type: 'text' }))));
});
test('Duplicate targets and unconfirmed media URLs reject batch', () => {
  assert.throws(() => replaceQuickPhotos(page, scope, [changes[0], changes[0]], nodes));
  assert.throws(() => replaceQuickPhotos(page, scope, [{ ...changes[0], imageUrl: 'data:image/png;base64,AA' }], nodes));
});
test('Batch count is bounded', () => {
  assert.throws(() => replaceQuickPhotos(page, scope, [], nodes));
  assert.throws(() => replaceQuickPhotos(page, scope, Array(21).fill(changes[0]), nodes));
});
test('One undo reverses every source, redo restores them', () => {
  const loaded = editorHistoryReducer(initialEditorHistory, { type: 'set', next: page, timestamp: 1 });
  const changed = editorHistoryReducer(loaded, { type: 'set', next: replaceQuickPhotos(page, scope, changes, nodes), timestamp: 1000 });
  assert.equal(changed.past.length, 1);
  const undone = editorHistoryReducer(changed, { type: 'undo', timestamp: 2000 });
  assert.deepEqual(undone.page.designState, page.designState);
  assert.deepEqual(editorHistoryReducer(undone, { type: 'redo', timestamp: 3000 }).page.designState, changed.page.designState);
});
const file = new File(['real image'], 'anh-cuoi.jpg', { type: 'image/jpeg' });
test('Valid bounded image selection accepted', () => assert.equal(validateQuickPhotoFiles([file], 2), null));
test('Wrong MIME, zero/oversized and excess selection rejected before upload', () => {
  assert.ok(validateQuickPhotoFiles([new File(['x'], 'fake.txt', { type: 'text/plain' })], 2));
  assert.ok(validateQuickPhotoFiles([new File([], 'empty.jpg', { type: 'image/jpeg' })], 2));
  assert.ok(validateQuickPhotoFiles([{ name: 'large.jpg', type: 'image/jpeg', size: 20 * 1024 * 1024 + 1 }], 2));
  assert.ok(validateQuickPhotoFiles(Array(21).fill(file), 30)); assert.ok(validateQuickPhotoFiles([file, file], 1));
});
console.log(JSON.stringify({ results }, null, 2));
if (results.some(result => !result.passed)) process.exitCode = 1;
