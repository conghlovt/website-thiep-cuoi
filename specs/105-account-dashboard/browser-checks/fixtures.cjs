const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const templates = JSON.parse(fs.readFileSync(path.join(root, 'THIEP_CUOI_ONL/fe/web/src/services/fullTemplateCatalog.json'), 'utf8')).filter(item => item.eventType === 'WEDDING');
const template = templates[0];
const googleMark = fs.readFileSync(path.join(root, 'THIEP_CUOI_ONL/fe/web/public/media/lovea/account/google-g.png'));
const users = {
  a: { id: '11111111-1111-4111-8111-111111111111', fullName: 'Nguyễn Minh QA', email: 'qa-a@lovea.invalid', role: 'USER', planTier: 'BASIC', googleLinked: true, avatarUrl: 'https://lh3.googleusercontent.com/a/qa-avatar', phoneNumber: null },
  b: { id: '22222222-2222-4222-8222-222222222222', fullName: 'Khách QA B', email: 'qa-b@lovea.invalid', role: 'USER', planTier: 'FREE', googleLinked: false, avatarUrl: 'https://lh3.googleusercontent.com/a/qa-avatar-b', phoneNumber: null },
};
const settings = title => ({
  pageName: title, customSlug: title.includes('Bình') ? 'qa-an-binh' : 'qa-device', status: 'draft',
  audioKey: 'qa', audioTitle: 'QA', audioUrl: '', autoScroll: false, showBottomToolbar: true, openingEffect: 'envelope', snowflakeEffect: 'none',
  qrBankAccounts: [], guestGreetingPlaceholder: 'Quý khách',
  sharedData: { groomName: 'An QA', brideName: 'Bình QA', weddingDate: '2030-12-28', ceremonyTime: '10:00', receptionTime: '11:00', venueName: 'Khu vườn QA', venueAddress: 'Địa điểm kiểm thử', mapUrl: '', syncDateEverywhere: true, syncCountdown: true, syncAddToCalendar: true, activeEventId: 'ceremony', events: [] },
});
const invitationId = index => `33333333-3333-4333-8333-${String(index).padStart(12, '0')}`;
function invitation(index, label = 'a') {
  const title = label === 'b' ? 'Thiệp riêng tài khoản B' : index === 1 ? 'Thiệp An & Bình QA' : `Thiệp Hạ & Nam QA ${index}`;
  const value = settings(title);
  return {
    id: invitationId(index), templateId: '44444444-4444-4444-8444-444444444444', slug: `qa-invitation-${index}`, groomName: value.sharedData.groomName, brideName: value.sharedData.brideName,
    weddingDate: '2030-12-28T03:00:00Z', venueName: value.sharedData.venueName, venueAddress: value.sharedData.venueAddress,
    invitationMessage: title, primaryColor: '#790c24', secondaryColor: '#fff8ef', isPublished: index === 1, allowSearchIndex: false, viewCount: index * 7,
    editorData: JSON.stringify({ engine: 'CINELOVE_CANVAS_V1', sourceTemplateId: template.id, templateCode: template.code, pageId: `qa-account-${index}`, revision: 3, settings: value, designState: {} }),
    updatedAt: '2026-12-04T01:00:00Z',
  };
}
const makeLocal = (pageId, title, backendId) => ({
  pageId, backendId, sourceTemplateId: template.id, templateCode: template.code, templateName: template.name, demoUrl: template.demoUrl, thumbnailUrl: template.thumbnailUrl,
  localRevision: 4, syncedRevision: 3, publishedRevision: null, designState: {}, publishedDesignState: null, settings: settings(title), publishedSettings: null,
  createdAt: '2026-12-01T00:00:00Z', updatedAt: '2026-12-04T02:00:00Z', lastSavedAt: '2026-12-04T02:00:00Z', lastBackupAt: null,
});
const localPages = [makeLocal('qa-linked', 'Thiệp An & Bình QA', invitationId(1)), makeLocal('qa-device', 'Bản nháp riêng trên thiết bị QA')];
const responses = id => [{ id: `qa-response-${id}`, invitationId: id, guestId: null, respondentName: 'Khách mời QA', attendanceStatus: 'ATTENDING', attendeeCount: 2, needsShuttle: true, dietaryNote: 'Ghi chú kiểm thử', wishMessage: 'Chúc hai bạn trăm năm hạnh phúc — QA', songRequest: 'Bài hát QA', createdAt: '2026-12-04T02:00:00Z' }];
module.exports = { users, templates, template, googleMark, invitation, invitationId, localPages, responses };
