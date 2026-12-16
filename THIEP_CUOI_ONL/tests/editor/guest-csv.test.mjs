import assert from 'node:assert/strict';
import test from 'node:test';
import { parseGuestCsv, csvCell, createGuestCsv, guestCsvTemplate } from '../../fe/web/src/features/lovea-editor/guestCsv.ts';

test('Excel UTF-8 BOM and quoted Vietnamese round-trip', () => {
  const rows = parseGuestCsv(guestCsvTemplate());
  assert.deepEqual(rows[0], { guestName: 'Nguyễn Văn An', salutation: 'Anh', groupName: '' });
  assert.equal(rows.length, 2);
});

test('comma/semicolon/tab dialects, optional columns and quoted multiline/double quotes', () => {
  assert.deepEqual(parseGuestCsv('Tên khách mời;Xưng hô\r\n"An, ""Bình""";Anh\r\n'), [{ guestName: 'An, "Bình"', salutation: 'Anh', groupName: '' }]);
  assert.equal(parseGuestCsv('guestName\tsalutation\n"An\nBình"\tGia đình')[0].guestName, 'An\nBình');
  assert.deepEqual(parseGuestCsv('guestName\nMai'), [{ guestName: 'Mai', salutation: 'Bạn', groupName: '' }]);
});

test('structural failure never produces a partial import', () => {
  for (const value of ['', 'guestName', 'name,salutation\nAn,Anh,Extra', 'guestName\n"An', 'unknown\nAn', 'guestName,name\nAn,Bình', 'guestName\nAn\uFFFD']) {
    assert.throws(() => parseGuestCsv(value), value);
  }
});

test('enforces batch size but does not reject actual same-name guests locally', () => {
  assert.equal(parseGuestCsv('guestName\n' + Array(500).fill('An').join('\n')).length, 500);
  assert.throws(() => parseGuestCsv('guestName\n' + Array(501).fill('An').join('\n')), /500/);
  assert.equal(parseGuestCsv('guestName,salutation\nAn,Anh\nAn,Anh').length, 2);
});

test('exports quote all cells, preserve accents and neutralize spreadsheet formulas', () => {
  assert.equal(csvCell('An "Bình", Mai'), '"An ""Bình"", Mai"');
  for (const value of ['=HYPERLINK("https://example.invalid")', '+1', '-2', '@SUM(1)', '  =1', '\t=1']) {
    assert.ok(csvCell(value).startsWith('"\''), value);
  }
  const exported = createGuestCsv(['guestName', 'link'], [['Nguyễn An', 'https://lovea.invalid/thiep/test?g=token']]);
  assert.ok(exported.startsWith('\uFEFF'));
  assert.ok(exported.includes('\r\n'));
  assert.ok(exported.includes('https://lovea.invalid/thiep/test?g=token'));
});

test('retired guest grouping cannot be silently imported', () => {
  assert.throws(() => parseGuestCsv('guestName,groupName\nAn,Bạn bè'), /Phân nhóm/);
});
