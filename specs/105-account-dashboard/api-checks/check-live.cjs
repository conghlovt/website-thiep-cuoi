const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

const base = 'http://localhost:5183';
const marker = 'qa-avatar105-' + crypto.randomUUID().replaceAll('-', '');
const emails = [marker + '-owner@lovea.invalid', marker + '-other@lovea.invalid'];
const uuid = value => typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
const quote = value => "'" + String(value).replaceAll("'", "''") + "'";
const report = { schema: {}, checks: {}, cleanup: {}, contract: {} };
let owner;
let invitationId;

function sql(statement) {
  const sqlProcess = spawnSync('docker', ['exec', '-i', 'thiepcuoi_postgres', 'sh', '-c', 'exec psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 -At'], { input:statement, encoding:'utf8', windowsHide:true, timeout:20000 });
  if (sqlProcess.status !== 0) throw new Error('Local QA database operation failed');
  return sqlProcess.stdout.trim();
}

async function api(endpoint, { token, method = 'GET', body } = {}) {
  const response = await fetch(base + endpoint, { method, headers:{ 'Content-Type':'application/json', ...(token ? { Authorization:'Bearer ' + token } : {}) }, ...(body === undefined ? {} : { body:JSON.stringify(body) }) });
  let envelope;
  try { envelope = await response.json(); } catch { envelope = null; }
  return { status:response.status, data:envelope?.data };
}

async function register(email, fullName) {
  const password = crypto.randomBytes(18).toString('base64url');
  const response = await api('/api/v1/auth/register', { method:'POST', body:{ email, password, fullName } });
  if (response.status !== 201 || !uuid(response.data?.user?.id) || typeof response.data?.token !== 'string') throw new Error('Synthetic QA registration failed');
  return { ...response.data, password };
}

(async () => {
  try {
    report.schema = JSON.parse(sql("SELECT json_build_object('v11Applied',EXISTS(SELECT 1 FROM flyway_schema_history WHERE version='11' AND success),'avatarColumn',EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='users' AND column_name='avatar_url' AND character_maximum_length=2048));"));
    if (!report.schema.v11Applied || !report.schema.avatarColumn) throw new Error('Avatar schema is not ready');

    owner = await register(emails[0], 'QA Avatar Owner');
    const other = await register(emails[1], 'QA Avatar Other');
    report.checks.registerAvatarNullable = Object.hasOwn(owner.user, 'avatarUrl') && owner.user.avatarUrl === null && other.user.avatarUrl === null;
    const login = await api('/api/v1/auth/login', { method:'POST', body:{ email:emails[0], password:owner.password } });
    report.checks.loginAvatarNullable = login.status === 200 && typeof login.data?.token === 'string' && Object.hasOwn(login.data?.user || {}, 'avatarUrl') && login.data.user.avatarUrl === null;
    const me = await api('/api/v1/auth/me', { token:owner.token });
    report.checks.meAvatarNullable = me.status === 200 && me.data?.id === owner.user.id && Object.hasOwn(me.data || {}, 'avatarUrl') && me.data.avatarUrl === null;
    report.checks.emailAccountGoogleLinkedFalse = owner.user.googleLinked === false && login.data?.user?.googleLinked === false && me.data?.googleLinked === false;
    report.contract.userFields = Object.keys(me.data || {}).sort();

    const templates = await api('/api/v1/templates?eventType=WEDDING&size=1&page=0');
    const templateId = templates.data?.items?.[0]?.id;
    if (templates.status !== 200 || !uuid(templateId)) throw new Error('Public template metadata unavailable');
    const created = await api('/api/v1/invitations', { method:'POST', token:owner.token, body:{ templateId, slug:marker, groomName:'QA Chú rể', brideName:'QA Cô dâu', weddingDate:'2027-01-02T04:00:00Z', venueName:'QA Venue', venueAddress:'QA Address', invitationMessage:'Thiệp kiểm thử tổng hợp', primaryColor:'#790c24', secondaryColor:'#fff8ef' } });
    if (created.status !== 201 || !uuid(created.data?.id)) throw new Error('Synthetic QA invitation creation failed');
    invitationId = created.data.id;
    report.contract.invitationFields = Object.keys(created.data).sort();
    const mine = await api('/api/v1/invitations/my-invitations', { token:owner.token });
    report.checks.ownInvitationListed = mine.status === 200 && Array.isArray(mine.data) && mine.data.some(item => item.id === invitationId);

    const attending = await api('/api/v1/guest-responses', { method:'POST', body:{ invitationId, respondentName:'QA Attending', attendanceStatus:'ATTENDING', attendeeCount:3, needsShuttle:true, dietaryNote:'QA private dietary', songRequest:'QA private song', wishMessage:'QA public greeting one' } });
    const declined = await api('/api/v1/invitations/' + invitationId + '/rsvp', { method:'POST', body:{ invitationId, respondentName:'QA Declined', attendanceStatus:'DECLINED', attendeeCount:2, needsShuttle:false, wishMessage:'QA public greeting two' } });
    report.checks.publicSubmissionsPreserved = attending.status === 201 && declined.status === 201;

    const privateRows = await api('/api/v1/invitations/' + invitationId + '/rsvp', { token:owner.token });
    report.checks.ownerPrivateRead200 = privateRows.status === 200 && Array.isArray(privateRows.data) && privateRows.data.length === 2 && privateRows.data.some(item => item.dietaryNote === 'QA private dietary' && item.needsShuttle === true);
    report.checks.attendingCountExcludesDeclined = privateRows.status === 200 && privateRows.data.filter(item => item.attendanceStatus === 'ATTENDING').reduce((sum, item) => sum + item.attendeeCount, 0) === 3;
    const wrongOwner = await api('/api/v1/invitations/' + invitationId + '/rsvp', { token:other.token });
    report.checks.otherOwnerDenied404 = wrongOwner.status === 404 && wrongOwner.data == null;
    const anonymous = await api('/api/v1/invitations/' + invitationId + '/rsvp');
    report.checks.anonymousPrivateReadDenied = [401, 403].includes(anonymous.status);
    const wishes = await api('/api/v1/invitations/' + invitationId + '/rsvp/public');
    const safeFields = ['createdAt', 'id', 'respondentName', 'wishMessage'];
    report.checks.publicWishesSafeFieldsOnly = wishes.status === 200 && Array.isArray(wishes.data) && wishes.data.length === 2 && wishes.data.every(item => JSON.stringify(Object.keys(item).sort()) === JSON.stringify(safeFields));
  } catch (error) {
    report.setupFailed = true;
    console.error(error.message === 'fetch failed' ? 'Local API unavailable' : error.message);
  } finally {
    try {
      if (invitationId && owner) {
        const removed = await api('/api/v1/invitations/' + invitationId, { method:'DELETE', token:owner.token });
        report.cleanup.invitationDeletedByOwnerApi = removed.status === 200;
      }
      const emailPredicate = emails.map(quote).join(',');
      const candidates = JSON.parse(sql(`SELECT COALESCE(json_agg(json_build_object('id',id,'email',email)),'[]'::json) FROM users WHERE email IN (${emailPredicate}) AND email LIKE 'qa-avatar105-%@lovea.invalid';`));
      if (!Array.isArray(candidates) || candidates.some(item => !uuid(item.id) || !emails.includes(item.email))) throw new Error('QA cleanup identity validation failed');
      if (candidates.length) {
        const exactPairs = candidates.map(item => `(id=${quote(item.id)}::uuid AND email=${quote(item.email)})`).join(' OR ');
        const deleted = sql(`BEGIN; WITH removed AS (DELETE FROM users WHERE (${exactPairs}) AND email LIKE 'qa-avatar105-%@lovea.invalid' RETURNING id) SELECT count(*) FROM removed; COMMIT;`);
        report.cleanup.usersDeleted = Number(deleted.split(/\r?\n/).find(line => /^\d+$/.test(line)) || -1);
      } else report.cleanup.usersDeleted = 0;
      const ids = candidates.map(item => quote(item.id) + '::uuid').join(',');
      const invitationPredicate = invitationId ? `invitation_id=${quote(invitationId)}::uuid` : 'false';
      const invitationRowPredicate = invitationId ? `id=${quote(invitationId)}::uuid` : 'false';
      const counts = JSON.parse(sql(`SELECT json_build_object('usersRemaining',(SELECT count(*) FROM users WHERE email IN (${emailPredicate})),'invitationsRemaining',(SELECT count(*) FROM wedding_invitations WHERE ${invitationRowPredicate}${ids ? ` OR user_id IN (${ids})` : ''}),'responsesRemaining',(SELECT count(*) FROM guest_responses WHERE ${invitationPredicate}));`));
      Object.assign(report.cleanup, counts);
      report.cleanup.allRemoved = counts.usersRemaining === 0 && counts.invitationsRemaining === 0 && counts.responsesRemaining === 0;
    } catch {
      report.cleanup.failed = true;
    }
    report.allPassed = !report.setupFailed && Object.values(report.schema).every(Boolean) && Object.values(report.checks).every(Boolean) && report.cleanup.allRemoved === true;
    fs.mkdirSync(__dirname, { recursive:true });
    fs.writeFileSync(path.join(__dirname, 'results.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify(report));
    if (!report.allPassed) process.exitCode = 1;
  }
})().catch(() => { console.error('QA harness failed'); process.exitCode = 1; });
