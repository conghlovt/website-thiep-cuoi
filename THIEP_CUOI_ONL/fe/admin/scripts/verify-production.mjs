import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
async function javascriptFiles(directory) {
  const files = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(files.map(entry => entry.isDirectory()
    ? javascriptFiles(path.join(directory, entry.name))
    : entry.name.endsWith('.js') ? [path.join(directory, entry.name)] : []));
  return nested.flat();
}

const files = await javascriptFiles(dist);
assert.ok(files.length > 0, 'Build production before running this check.');
const code = (await Promise.all(files.map(file => readFile(file, 'utf8')))).join('\n');
for (const forbidden of [
  'lovea_admin_store_v1',
  'cdcl_admin_store_v1',
  'Đã xác nhận thanh toán và ghi nhận vào sổ tài chính',
  'Đã xử lý hoàn tiền và cập nhật sổ tài chính',
  'CD-NEW-',
  'Xem bản thiết kế',
  'Về quản trị thật',
]) {
  assert.equal(code.includes(forbidden), false, `Demo business data/code shipped: ${forbidden}`);
}
assert.equal(files.some(file => /DemoApp|seedData/.test(path.basename(file))), false,
  'A demo chunk shipped in production.');
assert.ok(code.includes('/api/v1/admin-auth/session') && code.includes('/api/v1/admin-auth/login'),
  'Production must include real Owner authentication.');
assert.ok(code.includes('Đăng nhập quản trị'), 'Production must expose the real login screen.');
assert.ok(code.includes('/api/v1/admin/workspace'), 'Production must use the real business workspace API.');
for (const label of ['Menu quản trị chính', 'Thiệp của khách', 'Gói & giá', 'Tài chính']) {
  assert.ok(code.includes(label), `The original Admin navigation must remain available: ${label}`);
}
assert.equal(code.includes('tc_auth_token'), false, 'Admin must not reuse customer browser JWT storage.');
console.log(`PASS: ${files.length} production JavaScript file(s); real Owner authentication, original navigation and no demo store/records/payment operations.`);
