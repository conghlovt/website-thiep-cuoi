const fs = require('node:fs');

(async () => {
  const base = 'http://localhost:5183';
  const metadata = await fetch(base + '/api/v1/auth/oauth/providers');
  const { data: providers } = await metadata.json();
  const result = {
    providersGoogleOnly: metadata.ok && providers.length === 1 && providers[0].id === 'google' && providers[0].enabled === true
  };
  const google = await fetch(base + '/oauth2/authorization/google', { redirect: 'manual' });
  const googleTarget = new URL(google.headers.get('location'));
  result.googleRedirect = google.status === 302 && googleTarget.hostname === 'accounts.google.com'
    && googleTarget.searchParams.get('redirect_uri') === base + '/login/oauth2/code/google';
  result.noSecretInRedirect = !googleTarget.searchParams.has('client_secret') && !googleTarget.searchParams.has('access_token') && !googleTarget.searchParams.has('id_token');

  for (const [name, path] of [['facebookStartRemoved', '/oauth2/authorization/facebook'], ['facebookCallbackRemoved', '/login/oauth2/code/facebook']]) {
    const response = await fetch(base + path, { redirect: 'manual' });
    const target = new URL(response.headers.get('location'), base);
    result[name] = response.status === 302 && target.origin === base && target.pathname === '/dang-nhap' && target.searchParams.get('reason') === 'provider_unavailable';
  }
  const email = await fetch(base + '/api/v1/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  result.emailValidationEndpointAvailable = email.status === 400;
  result.allPassed = Object.values(result).every(Boolean);
  fs.writeFileSync(__dirname + '/api-results.json', JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
  if (!result.allPassed) process.exitCode = 1;
})().catch(error => { console.error(error.message); process.exitCode = 1; });
