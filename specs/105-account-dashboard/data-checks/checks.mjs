import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { combineDashboardInvitations, normalizeDashboardOwnedInvitations, restoreDashboardInvitation } from '../../../THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/dashboardData.ts';
import { readDashboardFavorites, toggleDashboardFavorite } from '../../../THIEP_CUOI_ONL/fe/web/src/features/account-dashboard/dashboardFavorites.ts';
import { createDefaultPageSettings } from '../../../THIEP_CUOI_ONL/fe/web/src/features/cinelove-editor/cineLoveAutosave.ts';
import { getAllTemplates } from '../../../THIEP_CUOI_ONL/fe/web/src/services/catalogService.ts';
import { rsvpService } from '../../../THIEP_CUOI_ONL/fe/web/src/services/rsvpService.ts';

class MemoryStorage {
  values = new Map();
  failWrites = false;
  get length() { return this.values.size; }
  key(index) { return [...this.values.keys()][index] ?? null; }
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { if (this.failWrites) throw new Error('QA storage unavailable'); this.values.set(String(key), String(value)); }
  removeItem(key) { this.values.delete(key); }
  clear() { this.values.clear(); this.failWrites = false; }
}
const memory = new MemoryStorage();
Object.defineProperty(globalThis, 'localStorage', { value: memory, configurable: true });
globalThis.window = new EventTarget();
const checked = [];
async function check(name, fn) { await fn(); checked.push({ name, passed: true }); }
const templates = getAllTemplates().filter(item => item.eventType === 'WEDDING');
const template = templates[0];
const secondTemplate = templates[1];
const owner = '11111111-1111-1111-1111-111111111111';
const serverId = '22222222-2222-2222-2222-222222222222';
const backendTemplateId = '33333333-3333-3333-3333-333333333333';
const settings = { ...createDefaultPageSettings(template), pageName: 'Thiệp QA', customSlug: 'qa-couple', sharedData: { ...createDefaultPageSettings(template).sharedData, groomName: 'Tên QA một', brideName: 'Tên QA hai', weddingDate: '2030-12-28' } };
const page = {
  pageId: 'qa_page', backendId: serverId, sourceTemplateId: template.id, templateCode: template.code, templateName: template.name,
  demoUrl: template.demoUrl, thumbnailUrl: template.thumbnailUrl, localRevision: 8, syncedRevision: 5, publishedRevision: null,
  designState: { qa_text: { nodeId: 'qa_text', type: 'text', text: 'Giữ bản mới' } }, publishedDesignState: null,
  settings, publishedSettings: null, createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-12-01T00:00:00Z', lastSavedAt: null, lastBackupAt: null,
};
const canvas = { engine: 'CINELOVE_CANVAS_V1', pageId: 'qa_restore', revision: 3, designState: { qa_text: { nodeId: 'qa_text', type: 'text', text: 'Nội dung máy chủ' } }, settings };
const server = {
  id: serverId, userId: owner, templateId: backendTemplateId, slug: 'server-qa', groomName: 'Server QA một', brideName: 'Server QA hai', weddingDate: '2031-01-02T00:00:00Z',
  venueName: 'QA', venueAddress: 'QA', invitationMessage: 'QA', primaryColor: '#790c24', secondaryColor: '#fff8ef', isPublished: true, allowSearchIndex: false, viewCount: 7,
  editorData: JSON.stringify(canvas), createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-11-01T00:00:00Z',
};
const writes = pages => memory.setItem('cinelove_pages_v1', JSON.stringify(pages));
const reads = () => JSON.parse(memory.getItem('cinelove_pages_v1') ?? '[]');
const item = payload => ({ key: `account:${payload.id}`, source: 'account', title: 'QA', couple: '', date: null, status: 'draft', thumbnailUrl: '', publicUrl: null, server: payload });
let apiServer = server;
let requests = [];
let reply = null;
globalThis.fetch = async (url, options = {}) => {
  requests.push({ url, options });
  const payload = reply ? await reply(url, options) : url.startsWith('/api/v1/templates?') ? {
    items: url.includes('page=0') ? [] : [{ id: backendTemplateId, code: template.code, originalSlug: template.originalSlug, slug: template.slug, source: template.source, eventType: 'WEDDING' }],
    totalPages: 2,
  } : apiServer;
  return new Response(JSON.stringify({ success: true, data: payload }), { status: 200, headers: { 'Content-Type': 'application/json' } });
};

try {
  await check('server-linked cache is not exposed without current-account ownership', () => {
    assert.deepEqual(combineDashboardInvitations([], [page]), []);
    const other = { ...server, id: '55555555-5555-4555-8555-555555555555' };
    const items = combineDashboardInvitations([other], [page]);
    assert.equal(items.length, 1);
    assert.equal(items[0].server.id, other.id);
    assert.equal(items[0].localPage, undefined);
  });
  await check('favorites require an explicit account', () => {
    assert.deepEqual(readDashboardFavorites(''), []);
    assert.throws(() => toggleDashboardFavorite('', template.id), /đăng nhập/);
  });
  await check('favorite values are isolated by account', () => {
    toggleDashboardFavorite('owner-a', template.id);
    assert.deepEqual(readDashboardFavorites('owner-a'), [template.id]);
    assert.deepEqual(readDashboardFavorites('owner-b'), []);
    toggleDashboardFavorite('owner-b', secondTemplate.id);
    assert.deepEqual(readDashboardFavorites('owner-a'), [template.id]);
  });
  await check('favorite toggle persists removal', () => {
    assert.deepEqual(toggleDashboardFavorite('owner-a', template.id), []);
    assert.deepEqual(readDashboardFavorites('owner-a'), []);
  });
  await check('favorite loader rejects unknown IDs and duplicates', () => {
    memory.setItem('lovea:dashboard:favorites:v1:owner-a', JSON.stringify([template.id, 'not-a-template', template.id, 4]));
    assert.deepEqual(readDashboardFavorites('owner-a'), [template.id]);
    assert.throws(() => toggleDashboardFavorite('owner-a', 'not-a-template'), /không còn/);
  });
  await check('corrupt favorites do not break account UI', () => {
    memory.setItem('lovea:dashboard:favorites:v1:owner-a', '{broken');
    assert.deepEqual(readDashboardFavorites('owner-a'), []);
  });
  await check('favorite storage failure never claims success', () => {
    memory.failWrites = true;
    assert.throws(() => toggleDashboardFavorite('owner-a', template.id), /Chưa thể lưu/);
    memory.failWrites = false;
  });
  await check('adapter deduplicates linked server and device records', () => {
    const device = { ...page, pageId: 'qa_device', backendId: undefined };
    const combined = combineDashboardInvitations([server], [page, device]);
    assert.equal(combined.length, 2);
    assert.equal(combined.filter(entry => entry.source === 'account').length, 1);
    assert.equal(combined.filter(entry => entry.source === 'device').length, 1);
  });
  await check('adapter preserves newer local names date and unpublished draft status', () => {
    const [combined] = combineDashboardInvitations([server], [page]);
    assert.equal(combined.couple, 'Tên QA một & Tên QA hai');
    assert.equal(combined.date, '2030-12-28');
    assert.equal(combined.status, 'draft');
    assert.equal(combined.publicUrl, '/thiep/server-qa');
  });
  await check('device-only expired draft stays explicitly local', () => {
    const [combined] = combineDashboardInvitations([], [{ ...page, backendId: undefined, settings: { ...settings, status: 'expired' } }]);
    assert.equal(combined.source, 'device');
    assert.equal(combined.status, 'expired');
    assert.equal(combined.publicUrl, null);
  });
  await check('malformed local records are omitted rather than crashing adapter', () => {
    assert.deepEqual(combineDashboardInvitations([], [null, {}, { settings: {} }]), []);
  });
  await check('authenticated backend DTO without owner or createdAt is normalized only in scoped endpoint adapter', () => {
    const actual = { ...server }; delete actual.userId; delete actual.createdAt;
    const normalized = normalizeDashboardOwnedInvitations([actual], owner);
    assert.equal(normalized.length, 1);
    assert.equal(normalized[0].userId, owner);
    assert.equal(normalized[0].createdAt, undefined);
    assert.equal(actual.userId, undefined);
  });
  await check('explicit foreign owner rows are discarded from authenticated response', () => {
    const normalized = normalizeDashboardOwnedInvitations([server, { ...server, id: 'foreign', userId: 'another-account' }, null], owner);
    assert.equal(normalized.length, 1);
    assert.equal(normalized[0].id, serverId);
  });
  await check('opening existing newer draft does not fetch or overwrite', async () => {
    memory.clear(); writes([page]); requests = [];
    const before = memory.getItem('cinelove_pages_v1');
    assert.equal(await restoreDashboardInvitation({ ...item(server), localPage: { ...page, localRevision: 2 } }), '/editor/qa_page');
    assert.equal(memory.getItem('cinelove_pages_v1'), before);
    assert.equal(requests.length, 0);
  });
  await check('server restore requires an active account', async () => {
    memory.clear();
    await assert.rejects(restoreDashboardInvitation(item(server)), /đăng nhập/);
    assert.deepEqual(reads(), []);
  });
  await check('noncanvas server content is never opened with a guessed template', async () => {
    memory.clear(); memory.setItem('tc_auth_token', 'qa-only');
    apiServer = { ...server, editorData: JSON.stringify({ otherEngine: true }) };
    await assert.rejects(restoreDashboardInvitation(item(apiServer)), /chưa có dữ liệu chỉnh sửa tương thích/);
    assert.deepEqual(reads(), []);
  });
  await check('malformed canvas settings are rejected without persistence', async () => {
    apiServer = { ...server, editorData: JSON.stringify({ ...canvas, settings: { ...settings, qrBankAccounts: null } }) };
    await assert.rejects(restoreDashboardInvitation(item(apiServer)), /chưa có dữ liệu chỉnh sửa tương thích/);
    assert.deepEqual(reads(), []);
  });
  await check('old canvas restores only after exact paginated template UUID mapping', async () => {
    apiServer = server; requests = [];
    assert.equal(await restoreDashboardInvitation(item(server)), '/editor/qa_restore');
    const restored = reads()[0];
    assert.equal(restored.sourceTemplateId, template.id);
    assert.equal(restored.backendId, serverId);
    assert.equal(restored.settings.status, 'published');
    assert.deepEqual(restored.designState, canvas.designState);
    assert.deepEqual(restored.publishedDesignState, canvas.designState);
    assert.equal(restored.publishedRevision, canvas.revision);
    assert.equal(requests.filter(entry => entry.url.startsWith('/api/v1/templates?')).length, 2);
  });
  await check('restore collision preserves unrelated local page and creates a new ID', async () => {
    const unrelated = { ...page, pageId: canvas.pageId, backendId: 'another-id', settings: { ...settings, pageName: 'Bản phải giữ nguyên' } };
    writes([unrelated]);
    const route = await restoreDashboardInvitation(item(server));
    assert.match(route, /^\/editor\/cl_restore_/);
    const pages = reads();
    assert.equal(pages.length, 2);
    assert.deepEqual(pages.find(entry => entry.pageId === unrelated.pageId), unrelated);
  });
  await check('new explicit template metadata restores without catalog network lookup', async () => {
    writes([]); requests = [];
    apiServer = { ...server, editorData: JSON.stringify({ ...canvas, sourceTemplateId: template.id, templateCode: template.code }) };
    await restoreDashboardInvitation(item(apiServer));
    assert.equal(requests.length, 1);
    assert.equal(reads()[0].sourceTemplateId, template.id);
  });
  await check('unrecognized template never falls back to the first catalog card', async () => {
    writes([]);
    apiServer = { ...server, templateId: 'unknown-template-id' };
    await assert.rejects(restoreDashboardInvitation(item(apiServer)), /Chưa xác định được mẫu gốc/);
    assert.deepEqual(reads(), []);
  });
  await check('restoring actual backend shape tolerates omitted owner and creation timestamp', async () => {
    writes([]);
    apiServer = { ...server, editorData: JSON.stringify({ ...canvas, sourceTemplateId: template.id }) }; delete apiServer.userId; delete apiServer.createdAt;
    const normalized = normalizeDashboardOwnedInvitations([apiServer], owner)[0];
    await restoreDashboardInvitation(item(normalized));
    assert.equal(reads()[0].backendId, serverId);
    assert.equal(reads()[0].createdAt, server.updatedAt);
    writes([]);
  });
  await check('account switch during restore prevents local writes', async () => {
    writes([]); apiServer = server;
    reply = () => { memory.setItem('tc_auth_token', 'qa-other-account'); return server; };
    await assert.rejects(restoreDashboardInvitation(item(server)), /Tài khoản đã thay đổi/);
    assert.deepEqual(reads(), []);
    reply = null;
  });
  await check('public wish wrapper accepts only public response shape without requiring RSVP fields', async () => {
    const wish = { id: 'wish-qa', respondentName: 'Khách QA', wishMessage: 'Chúc mừng', createdAt: '2026-12-04T00:00:00Z' };
    reply = () => [wish];
    assert.deepEqual(await rsvpService.getPublicWishes(serverId), [wish]);
    reply = null;
  });
  await check('owner RSVP wrapper preserves private fields and abort signal', async () => {
    const response = { id: 'rsvp-qa', invitationId: serverId, respondentName: 'Khách QA', attendanceStatus: 'ATTENDING', attendeeCount: 2, needsShuttle: true, dietaryNote: 'QA', songRequest: 'QA', createdAt: '2026-12-04T00:00:00Z' };
    reply = () => [response]; requests = [];
    const controller = new AbortController();
    assert.deepEqual(await rsvpService.getResponses(serverId, controller.signal), [response]);
    assert.equal(requests[0].options.signal, controller.signal);
    reply = null;
  });
  await check('invalid owner RSVP result is an error rather than an empty success', async () => {
    reply = () => ({ unexpected: true });
    await assert.rejects(rsvpService.getResponses(serverId), /Chưa thể đọc danh sách phản hồi/);
    reply = null;
  });
  const result = { checks: checked, allPassed: true, note: 'Pure bundled production helpers, synthetic memory storage/fetch only; no real account or project localStorage mutation. Hook concurrency/session rendering remains for browser QA.' };
  fs.writeFileSync(path.resolve('specs/105-account-dashboard/data-checks/results.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify({ checks: checked.length, allPassed: true }));
} catch (error) {
  fs.writeFileSync(path.resolve('specs/105-account-dashboard/data-checks/results.json'), JSON.stringify({ checks: checked, allPassed: false, error: error.message }, null, 2));
  throw error;
}
