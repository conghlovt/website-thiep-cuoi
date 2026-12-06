const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const checks = [];
const check = (name, passed) => { checks.push({ name, passed: !!passed }); if (!passed) console.log('FAIL', name); };
async function api(route, token, method = 'GET', body) {
  const response = await fetch('http://127.0.0.1:8095/api/v1' + route, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  if (!response.ok) throw Error('API ' + response.status);
  return result.data;
}
(async () => {
  try {
    const query = "SELECT json_build_object('email',u.email,'invitation',w.id) FROM editor_v2_qa_d9cddc8e2e0e.users u JOIN editor_v2_qa_d9cddc8e2e0e.wedding_invitations w ON w.user_id=u.id WHERE u.email LIKE 'matrix-%@example.invalid' AND w.groom_name='Lovea Migration QA' ORDER BY u.created_at LIMIT 1";
    const fixture = JSON.parse(execFileSync('docker', ['exec','thiepcuoi_postgres','psql','-U','postgres','-d','wedding_invitation','-Atc',query], { encoding: 'utf8' }).trim());
    if (!/^matrix-\d+@example\.invalid$/.test(fixture.email)) throw Error('Not an isolated QA fixture');
    const auth = await api('/auth/login', null, 'POST', { email: fixture.email, password: 'Qa-Only-Editor-2026' });
    const base = '/invitations/' + fixture.invitation;
    const before = await api(base, auth.token);
    const revisions = await api(base + '/revisions', auth.token);
    let oldRevision, oldDocument;
    for (const revision of revisions) {
      const document = await api(base + '/revisions/' + revision.id, auth.token);
      if (document.editorData && JSON.parse(document.editorData).engine === 'CINELOVE_CANVAS_V1') {
        oldRevision = revision; oldDocument = document; break;
      }
    }
    check('An actual old-engine revision remains readable', !!oldRevision);
    if (!oldRevision) throw Error('No retained old-engine revision');
    const restored = await api(base + '/revisions/' + oldRevision.id + '/restore', auth.token, 'POST', { expectedRevision: before.draftRevision });
    check('Restore returns a newer acknowledged draft revision', restored.draftRevision > before.draftRevision);
    check('Restore keeps exact old document and template identity', restored.editorData === oldDocument.editorData && restored.templateId === oldDocument.templateId);
    check('Restore preserves published snapshot, slug and revision', restored.publishedSnapshot === before.publishedSnapshot && restored.publishedRevision === before.publishedRevision && restored.slug === before.slug);
    const reread = await api(base + '/revisions/' + oldRevision.id, auth.token);
    check('Historical revision bytes remain immutable after restore', JSON.stringify(reread) === JSON.stringify(oldDocument));
    const publicView = await api('/invitations/public/' + restored.slug);
    check('Guests continue reading canonical Lovea public document', JSON.parse(publicView.editorData).engine === 'LOVEA_CANVAS_V1');
    const unauthenticated = await fetch('http://127.0.0.1:8095/api/v1' + base + '/revisions/' + oldRevision.id);
    check('Legacy aliases do not expose private history anonymously', [401,403].includes(unauthenticated.status));
  } catch (error) { checks.push({ name: 'Scenario completes', passed: false, error: error.message }); }
  fs.writeFileSync(path.join(__dirname, 'legacy-history-api.json'), JSON.stringify({ passed: checks.filter(check => check.passed).length, total: checks.length, checks }, null, 2));
  console.log(JSON.stringify({ passed: checks.filter(check => check.passed).length, total: checks.length }));
  if (checks.some(check => !check.passed)) process.exitCode = 1;
})();
