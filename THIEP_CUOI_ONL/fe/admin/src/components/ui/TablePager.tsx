import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Download } from 'lucide-react';

export function exportRecordRows(items: object[]): unknown[][] {
  const records = items as Record<string, unknown>[];
  const keys = Array.from(new Set(records.flatMap(Object.keys))).filter(key => records.some(item => item[key] !== undefined && typeof item[key] !== 'object'));
  return [keys, ...records.map(item => keys.map(key => typeof item[key] === 'object' ? '' : item[key] ?? ''))];
}

export function useTablePage<T>(items: T[], filterKey = '') {
  const [page, setPage] = useState(1), [size, setSize] = useState(20);
  const pages = Math.max(1, Math.ceil(items.length / size)), current = Math.min(page, pages);
  useEffect(() => setPage(1), [filterKey, size]);
  return { items: items.slice((current - 1) * size, current * size), current, pages, size, setSize, setPage, total: items.length };
}
export function TablePager({ page, exportRows, fileName }: { page: ReturnType<typeof useTablePage>; exportRows: unknown[][]; fileName: string }) {
  const download = () => {
    const escape = (value: unknown) => {
      let text = value === null || value === undefined ? '' : String(value), start = 0;
      while (start < text.length && (text.charCodeAt(start) <= 32 || /\s/.test(text[start]))) start++;
      if (/^[=+\-@]/.test(text.slice(start)) || /^[\t\r\n]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const data = '\uFEFF' + exportRows.map(row => row.map(escape).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([data], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = fileName + '.csv'; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return <div className="flex flex-wrap items-center justify-between gap-3 py-4"><button type="button" className="glass-btn-secondary inline-flex gap-2 items-center px-3 py-2 text-xs" onClick={download}><Download size={15} />Xuất CSV ({page.total})</button><div className="flex flex-wrap items-center gap-3 text-xs"><label>Số dòng<select aria-label="Số dòng mỗi trang" value={page.size} onChange={event => page.setSize(Number(event.target.value))} className="glass-input ml-2 px-2 py-1.5">{[20, 50, 100].map(size => <option key={size}>{size}</option>)}</select></label><span className="tabular-nums">Trang {page.current}/{page.pages} · {page.total} bản ghi</span><button type="button" aria-label="Trang trước" disabled={page.current <= 1} className="glass-btn-secondary p-2" onClick={() => page.setPage(page.current - 1)}><ChevronLeft size={16} /></button><button type="button" aria-label="Trang sau" disabled={page.current >= page.pages} className="glass-btn-secondary p-2" onClick={() => page.setPage(page.current + 1)}><ChevronRight size={16} /></button></div></div>;
}
