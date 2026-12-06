import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ADMIN_STORAGE_KEY, ADMIN_THEME_KEY, DEFAULT_PUBLIC_ORIGIN,
  migrateAdminBrand, loadAdminBrandState, loadAdminBrandTheme, publicInvitationUrl,
} from '../../fe/admin/src/utils/adminBrand.ts'

function fixture() {
  return {
    templates: [{ id: 'stable-id', source: 'CINELOVE', code: 'CL-01', name: 'Wedding' }],
    orders: [{ id: 'order', transferContent: 'CDCL-PAID', amountVnd: 199000 }],
    invitations: [{ id: 'invitation', brideName: 'Private name', slug: 'existing-slug' }],
    ledger: [{ id: 'ledger', amountVnd: 199000 }], customers: [], plans: [], expenses: [], funding: [],
    settings: {
      general: { brandName: 'Chung Đôi × CineLove', freeWatermarkText: 'Tạo bởi Chung Đôi × CineLove',
        publicDomain: 'thiep.chungdoi-cinelove.vn', supportEmail: 'hotro@chungdoi-cinelove.vn',
        zaloOaUrl: 'https://zalo.me/chungdoicinelove', tagline: 'Custom tagline', maintenanceMode: true },
      payments: { webhookUrl: 'https://api.chungdoi-cinelove.vn/api/v1/webhooks/sepay', sepayEnabled: true,
        transferPrefix: 'CDCL', accountNumber: 'private-account', accountHolder: 'Existing owner' },
      security: { ownerEmail: 'admin@chungdoi-cinelove.vn', sessions: [{ id: 'session' }],
        auditLogs: [{ id: 'log', actor: 'original@example.invalid', action: 'Historical action' }] },
    },
  }
}
function storage(values) { return { getItem: key => values[key] ?? null } }

test('migrates exact old defaults and all template brands without mutating input', () => {
  const old = fixture(), before = structuredClone(old), next = migrateAdminBrand(old)
  assert.deepEqual(old, before)
  assert.equal(next.templates[0].source, 'LOVEA')
  assert.equal(next.settings.general.brandName, 'Lovea')
  assert.equal(next.settings.general.freeWatermarkText, 'Tạo bởi Lovea')
  assert.equal(next.settings.general.publicDomain, DEFAULT_PUBLIC_ORIGIN)
  assert.equal(next.settings.general.supportEmail, '')
  assert.equal(next.settings.general.zaloOaUrl, '')
  assert.equal(next.settings.security.ownerEmail, '')
  assert.equal(next.settings.payments.webhookUrl, '')
  assert.equal(next.settings.payments.sepayEnabled, false)
})
test('preserves configured contacts, endpoint, bank settings and custom branding', () => {
  const old = fixture()
  Object.assign(old.settings.general, { brandName: 'Configured studio', publicDomain: 'weddings.example.invalid', supportEmail: 'owner@example.invalid', zaloOaUrl: 'https://example.invalid/support' })
  Object.assign(old.settings.payments, { webhookUrl: 'https://example.invalid/webhook', transferPrefix: 'CUSTOM' })
  old.settings.security.ownerEmail = 'owner@example.invalid'
  const next = migrateAdminBrand(old)
  assert.deepEqual(next.settings.general, { ...old.settings.general, freeWatermarkText: 'Tạo bởi Lovea' })
  assert.deepEqual(next.settings.payments, old.settings.payments)
  assert.deepEqual(next.settings.security, old.settings.security)
})
test('keeps identities, wedding records, transactions and audit history unchanged', () => {
  const old = fixture(), next = migrateAdminBrand(old)
  for (const key of ['orders', 'invitations', 'ledger', 'customers', 'plans', 'expenses', 'funding']) assert.deepEqual(next[key], old[key])
  assert.equal(next.templates[0].id, old.templates[0].id)
  assert.equal(next.templates[0].code, old.templates[0].code)
  assert.deepEqual(next.settings.security.auditLogs, old.settings.security.auditLogs)
})
test('migration is idempotent', () => {
  const once = migrateAdminBrand(fixture())
  assert.deepEqual(migrateAdminBrand(once), once)
})
test('reads old storage without deleting or rewriting the retained backup', () => {
  const raw = JSON.stringify(fixture()), values = { cdcl_admin_store_v1: raw }
  const next = loadAdminBrandState(storage(values), fixture())
  assert.equal(next.settings.general.brandName, 'Lovea')
  assert.deepEqual(values, { cdcl_admin_store_v1: raw })
})
test('canonical storage takes priority over old storage', () => {
  const canonical = fixture(); canonical.orders[0].id = 'canonical'
  const next = loadAdminBrandState(storage({ [ADMIN_STORAGE_KEY]: JSON.stringify(canonical), cdcl_admin_store_v1: JSON.stringify(fixture()) }), fixture())
  assert.equal(next.orders[0].id, 'canonical')
})
test('corrupt canonical storage falls back to valid legacy data', () => {
  const old = fixture(); old.orders[0].id = 'recovered'
  const next = loadAdminBrandState(storage({ [ADMIN_STORAGE_KEY]: '{invalid', cdcl_admin_store_v1: JSON.stringify(old) }), fixture())
  assert.equal(next.orders[0].id, 'recovered')
})
test('malformed stored shape falls back to usable seed data', () => {
  const next = loadAdminBrandState(storage({ [ADMIN_STORAGE_KEY]: '{"templates":null}' }), fixture())
  assert.equal(next.templates.length, 1)
  assert.equal(next.settings.general.brandName, 'Lovea')
})
test('unavailable storage still returns a usable Lovea seed', () => {
  const next = loadAdminBrandState({ getItem() { throw Error('Storage blocked') } }, fixture())
  assert.equal(next.settings.general.brandName, 'Lovea')
})
test('partial stored settings merge without losing required settings groups', () => {
  const old = fixture(); old.settings = { general: { supportEmail: 'custom@example.invalid' } }
  const next = loadAdminBrandState(storage({ [ADMIN_STORAGE_KEY]: JSON.stringify(old) }), fixture())
  assert.equal(next.settings.general.supportEmail, 'custom@example.invalid')
  assert.equal(next.settings.general.tagline, 'Custom tagline')
  assert.equal(next.settings.payments.accountNumber, 'private-account')
})
test('legacy dark theme is retained', () => assert.equal(loadAdminBrandTheme(storage({ cdcl_admin_theme_v1: 'dark' })), 'dark'))
test('canonical theme wins; invalid canonical theme falls back', () => {
  assert.equal(loadAdminBrandTheme(storage({ [ADMIN_THEME_KEY]: 'light', cdcl_admin_theme_v1: 'dark' })), 'light')
  assert.equal(loadAdminBrandTheme(storage({ [ADMIN_THEME_KEY]: 'invalid', cdcl_admin_theme_v1: 'dark' })), 'dark')
})
test('hostname-only configured domain uses HTTPS and the real invitation route', () => {
  assert.equal(publicInvitationUrl('weddings.example.invalid', 'a b'), 'https://weddings.example.invalid/thiep/a%20b')
})
test('local domain keeps HTTP and explicit port', () => {
  assert.equal(publicInvitationUrl('localhost:5183', 'test'), 'http://localhost:5183/thiep/test')
})
test('explicit configured origin is preserved', () => {
  assert.equal(publicInvitationUrl('http://127.0.0.1:5183', 'test'), 'http://127.0.0.1:5183/thiep/test')
})
test('blank domain uses actual configured public origin', () => {
  assert.equal(new URL(publicInvitationUrl('', 'test')).origin, new URL(DEFAULT_PUBLIC_ORIGIN).origin)
})
test('invalid domain safely falls back', () => {
  assert.equal(publicInvitationUrl('http://[invalid', 'test'), publicInvitationUrl('', 'test'))
})
