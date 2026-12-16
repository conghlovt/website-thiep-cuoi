import excelUrl from 'exceljs/dist/exceljs.min.js?url';
import type { GuestInput } from '../../services/guestService';
import { createGuestCsv, parseGuestCsv, MAX_GUEST_FILE_BYTES, MAX_GUEST_IMPORT_ROWS } from './guestCsv';

type ExcelLibrary = typeof import('exceljs');
let excel: Promise<ExcelLibrary> | undefined;

// ExcelJS ships a standalone browser distribution. Load it only for XLSX operations.
function loadExcel() {
  if (!excel) {
    excel = new Promise<ExcelLibrary>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = excelUrl;
      script.onload = () => {
        const lib = (window as Window & { ExcelJS?: ExcelLibrary }).ExcelJS;
        if (lib?.Workbook) resolve(lib);
        else reject(new Error('Không khởi tạo được thư viện Excel.'));
      };
      script.onerror = () => reject(new Error('Không tải được thư viện Excel. Vui lòng thử lại.'));
      document.head.append(script);
    }).catch(error => {
      excel = undefined;
      throw error;
    });
  }
  return excel;
}

/** Lazy, data-only spreadsheet I/O. Formulas and external hyperlinks are never evaluated. */
export async function readGuestFile(file: File): Promise<GuestInput[]> {
  if(file.size>MAX_GUEST_FILE_BYTES)throw new Error('Tệp tối đa 2 MB; mỗi lần nhập tối đa 500 khách mời.');
  if(/\.csv$/i.test(file.name))return parseGuestCsv(await file.text());
  if(!/\.xlsx$/i.test(file.name))throw new Error('Chọn tệp Excel .xlsx hoặc CSV UTF-8.');
  const ExcelJS = await loadExcel();
  const book=new ExcelJS.Workbook();await book.xlsx.load(await file.arrayBuffer());
  const sheet=book.worksheets[0];if(!sheet)throw new Error('Tệp Excel không có trang dữ liệu.');
  if(sheet.rowCount>MAX_GUEST_IMPORT_ROWS+1||sheet.columnCount>20)throw new Error('Mỗi lần nhập tối đa 500 khách mời và 20 cột.');
  const rows:string[][]=[];
  sheet.eachRow({includeEmpty:false},row=>{
    const cells:string[]=[];
    for(let col=1;col<=sheet.columnCount;col++) {
      const value=row.getCell(col).value;
      if(value&&typeof value==='object'&&('formula' in value||'sharedFormula' in value||'hyperlink' in value))throw new Error('Tệp có công thức hoặc liên kết. Hãy dán dữ liệu dạng giá trị trước khi nhập.');
      const text=value==null?'':typeof value==='object'&&'richText' in value?value.richText.map(p=>p.text).join(''):String(value);
      if(text.length>500)throw new Error('Một ô dữ liệu vượt quá độ dài cho phép.');cells.push(text);
    }
    rows.push(cells);
  });
  if(!rows.length)throw new Error('Danh sách đang trống.');
  const csv=createGuestCsv(rows[0],rows.slice(1));return parseGuestCsv(csv);
}
export async function downloadGuestWorkbook(headers: string[],rows: (string|number|boolean|null)[][],name:string) {
  const ExcelJS = await loadExcel();const book=new ExcelJS.Workbook();
  const sheet=book.addWorksheet('Khách mời');sheet.addRow(headers);
  for(const row of rows)sheet.addRow(row.map(cell=>cell??''));
  sheet.getRow(1).font={bold:true};sheet.views=[{state:'frozen',ySplit:1}];
  sheet.columns=headers.map(()=>({width:25}));
  const data=await book.xlsx.writeBuffer();const bytes=new Uint8Array(data).slice();
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
