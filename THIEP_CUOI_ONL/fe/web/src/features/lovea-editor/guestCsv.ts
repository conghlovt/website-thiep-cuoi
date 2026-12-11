import type { GuestInput } from '../../services/guestService';

export const MAX_GUEST_IMPORT_ROWS = 500;
export const MAX_GUEST_FILE_BYTES = 2 * 1024 * 1024;

function headerKey(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    .toLowerCase().replace(/[^a-z0-9]/g, '');
}

/** CSV cells, including embedded quotes/newlines. Never evaluate spreadsheet expressions. */
function csvRecords(text: string, delimiter: string): string[][] {
  const records: string[][] = [];
  let record: string[] = [], cell = '', quoted = false, closed = false;
  const finishCell = () => { record.push(cell); cell = ''; closed = false; };
  const finishRecord = () => {
    finishCell();
    if (record.some(value => value.trim())) records.push(record);
    record = [];
    if (records.length > MAX_GUEST_IMPORT_ROWS + 1) throw new Error('Mỗi tệp được nhập tối đa 500 khách mời. Hãy chia thành nhiều tệp.');
  };
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char === '"') {
        if (text[index + 1] === '"') { cell += '"'; index++; }
        else { quoted = false; closed = true; }
      } else cell += char;
    } else if (char === delimiter) finishCell();
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[index + 1] === '\n') index++;
      finishRecord();
    } else if (char === '"') {
      if (cell || closed) throw new Error('Tệp CSV có dấu nháy không hợp lệ. Hãy lưu lại bằng CSV UTF-8 trong Excel.');
      quoted = true;
    } else if (closed) {
      if (char !== ' ' && char !== '\t') throw new Error('Có nội dung không hợp lệ sau dấu nháy đóng trong CSV.');
    } else cell += char;
  }
  if (quoted) throw new Error('Tệp CSV thiếu dấu nháy đóng. Hãy kiểm tra tệp và thử lại.');
  if (cell || record.length || closed) finishRecord();
  return records;
}

export function parseGuestCsv(source: string): GuestInput[] {
  const text = source.replace(/^\uFEFF/, '');
  if (!text.trim()) throw new Error('Tệp CSV đang trống. Tải tệp mẫu rồi thêm khách mời.');
  if (text.includes('\uFFFD') || text.includes('\0')) throw new Error('Không đọc được CSV UTF-8. Trong Excel, chọn Save As → CSV UTF-8 rồi thử lại.');
  const candidates = [',', ';', '\t'].map(delimiter => {
    try { return { delimiter, records: csvRecords(text, delimiter) }; }
    catch (error) { return { delimiter, records: [] as string[][], error }; }
  });
  const nameHeaders = new Set(['guestname', 'tenkhachmoi', 'tenkhach', 'hoten', 'name']);
  const salutationHeaders = new Set(['salutation', 'xungho']);
  const groupHeaders = new Set(['groupname', 'nhomkhach', 'nhom', 'group']);
  const chosen = candidates.find(candidate => candidate.records[0]?.some(cell => nameHeaders.has(headerKey(cell))))
    || candidates.find(candidate => candidate.records.length > 0);
  if (!chosen) throw candidates[0].error || new Error('Không đọc được tệp CSV.');
  const [header, ...records] = chosen.records;
  const keys = header.map(headerKey);
  const name = keys.findIndex(key => nameHeaders.has(key));
  if (name < 0) throw new Error('Thiếu cột guestName (Tên khách mời). Dùng tệp mẫu để giữ đúng tên cột.');
  const salutation = keys.findIndex(key => salutationHeaders.has(key));
  const group = keys.findIndex(key => groupHeaders.has(key));
  for (const headers of [nameHeaders, salutationHeaders, groupHeaders]) {
    if (keys.filter(key => headers.has(key)).length > 1) throw new Error('Tên cột khách mời bị lặp trong CSV. Mỗi cột chỉ xuất hiện một lần.');
  }
  if (!records.length) throw new Error('Tệp chỉ có tiêu đề, chưa có khách mời.');
  return records.map((cells, index) => {
    if (cells.length !== header.length) throw new Error(`Dòng dữ liệu ${index + 1}: số cột không khớp tiêu đề. Nếu tên có dấu phẩy, hãy đặt trong dấu nháy kép.`);
    if(group>=0&&cells[group].trim())throw new Error('Phân nhóm khách mời không còn được hỗ trợ. Hãy bỏ cột nhóm trước khi nhập.');
    return { guestName: cells[name].trim().normalize('NFC'), salutation: salutation < 0 ? 'Bạn' : cells[salutation].trim().normalize('NFC'), groupName: '' };
  });
}

/** Quote all cells and neutralize leading spreadsheet formulas, including hidden whitespace. */
export function csvCell(value: string | number | boolean) {
  const text = String(value);
  const safe = /^[\s\uFEFF]*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function createGuestCsv(headers: readonly string[], rows: readonly (readonly (string | number | boolean)[])[]) {
  return '\uFEFF' + [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export function guestCsvTemplate() {
  return createGuestCsv(['guestName', 'salutation'], [['Nguyễn Văn An', 'Anh'], ['Trần Thị Mai', 'Chị']]);
}
