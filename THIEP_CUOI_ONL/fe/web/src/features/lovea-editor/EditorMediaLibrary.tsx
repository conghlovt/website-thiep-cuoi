import { useEffect, useId, useRef, useState } from 'react';
import { Music, Search, Trash2, Upload } from 'lucide-react';
import { getStoredToken, requestApi } from '../../services/apiClient';
import { listEditorMedia, uploadEditorMedia, type EditorMediaAsset } from './editorMedia';

export function EditorMediaLibrary({ onUse, protectedUrls, kind = 'image' }: { onUse: (asset: EditorMediaAsset) => void; protectedUrls: Set<string>; kind?: 'image' | 'audio' }) {
  const uploadId = useId();
  const [query, setQuery] = useState(''), [order, setOrder] = useState('recent');
  const [assets, setAssets] = useState<EditorMediaAsset[]>([]), [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false), [revision, refresh] = useState(0);
  const [loading, setLoading] = useState(false), [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null), [removing, setRemoving] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const uploadBusy = useRef(false), dragDepth = useRef(0), mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const loggedIn = !!getStoredToken();
  useEffect(() => {
    if (!loggedIn) return;
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true); setMessage(null);
      listEditorMedia(query, order, page, controller.signal, kind).then(result => {
        if (controller.signal.aborted) return;
        const matching = result.items.filter(asset => asset.contentType.startsWith(kind + '/'));
        setAssets(previous => page === 0 ? matching : [...previous, ...matching]); setHasNext(result.hasNext);
      }).catch(error => { if (!controller.signal.aborted) setMessage(error instanceof Error ? error.message : 'Chưa tải được thư viện.'); })
        .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    }, 250);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [query, order, page, revision, loggedIn, kind]);
  const noun = kind === 'image' ? 'ảnh' : 'nhạc';
  const upload = async (files: File[]) => {
    const token = getStoredToken();
    if (!files.length || uploadBusy.current || !token) return;
    uploadBusy.current = true; setUploading(true); setMessage(null);
    try {
      for (const file of files) {
        if (!mounted.current || token !== getStoredToken()) return;
        if (!file.type.startsWith(`${kind}/`)) throw new Error(`Chọn đúng tệp ${noun} cho thư viện này.`);
        await uploadEditorMedia(file);
      }
      if (mounted.current && token === getStoredToken()) { setPage(0); refresh(value => value + 1); }
    } catch (error) { if (mounted.current && token === getStoredToken()) setMessage(error instanceof Error ? error.message : `Chưa tải được ${noun}.`); }
    finally { uploadBusy.current = false; if (mounted.current && token === getStoredToken()) setUploading(false); }
  };
  return <section className="editor-media-library" aria-label={`Thư viện ${noun} của bạn`} aria-busy={uploading} data-drop-active={dragging || undefined}
    onDragEnter={event => { if (!event.dataTransfer.types.includes('Files')) return; event.preventDefault(); dragDepth.current++; setDragging(true); }}
    onDragOver={event => { if (event.dataTransfer.types.includes('Files')) { event.preventDefault(); event.dataTransfer.dropEffect = loggedIn && !uploading ? 'copy' : 'none'; } }}
    onDragLeave={() => { dragDepth.current = Math.max(0, dragDepth.current - 1); if (!dragDepth.current) setDragging(false); }}
    onDrop={event => { event.preventDefault(); dragDepth.current = 0; setDragging(false); if (!loggedIn) setMessage(`Đăng nhập trước khi tải ${noun}.`); else void upload(Array.from(event.dataTransfer.files)); }}>
    <div className="editor-media-heading"><h3>{kind === 'image' ? 'Ảnh của bạn' : 'Nhạc của bạn'}</h3><label htmlFor={uploadId} className="editor-media-upload" aria-disabled={uploading || !loggedIn}><Upload size={16} />{uploading ? 'Đang tải…' : `Tải ${noun}`}<input id={uploadId} type="file" accept={kind === 'image' ? 'image/jpeg,image/png,image/webp,image/gif' : 'audio/mpeg,audio/mp3'} multiple disabled={uploading || !loggedIn} onChange={event => { const files = Array.from(event.target.files || []); event.target.value = ''; void upload(files); }} /></label></div>
    {loggedIn && <p className="editor-media-hint">{dragging ? `Thả tệp ${noun} vào đây để tải lên.` : `Kéo tệp ${noun} vào thư viện, hoặc bấm Tải ${noun}.`}</p>}
    {!loggedIn ? <p>Đăng nhập để lưu {noun} vào thư viện riêng và dùng lại trên các thiệp.</p> : <>
      <div className="editor-media-filters"><label><Search size={15} /><input type="search" aria-label={`Tìm ${noun} trong thư viện`} placeholder={`Tìm tên ${noun}`} value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} /></label><select aria-label={`Sắp xếp ${noun}`} value={order} onChange={event => { setOrder(event.target.value); setPage(0); }}><option value="recent">Mới nhất</option><option value="name">Tên {noun}</option><option value="size">Dung lượng</option></select></div>
      <p className="editor-media-hint">{kind === 'image' ? 'Chọn vị trí ảnh trên thiệp, sau đó chọn ảnh trong thư viện.' : 'Chọn tệp MP3 để dùng làm nhạc nền. Nhạc chỉ phát sau thao tác mở thiệp.'}</p>
      {message && <p role="alert" className="editor-media-error">{message}<button type="button" onClick={() => refresh(value => value + 1)}>Tải lại thư viện</button></p>}
      {loading && <p role="status">Đang tải thư viện…</p>}
      {!loading && !assets.length && !message && <p>{query ? `Không tìm thấy ${noun} phù hợp.` : kind === 'image' ? 'Chưa có ảnh. Tải ảnh cưới của hai bạn để bắt đầu.' : 'Chưa có nhạc. Tải tệp MP3 của bạn để bắt đầu.'}</p>}
      <div className="editor-media-grid">{assets.map(asset => {
        const inUse = asset.usageCount > 0 || protectedUrls.has(asset.url);
        return <div key={asset.id} className="editor-media-item"><button type="button" onClick={() => onUse(asset)} aria-label={`Dùng ${noun} ${asset.fileName}`}>{kind === 'image' ? <img src={asset.thumbnailUrl} alt={asset.fileName} loading="lazy" decoding="async" width={160} height={120} /> : <span className="editor-audio-file"><Music size={28} aria-hidden="true" />MP3</span>}<span>{asset.fileName}</span></button><div><span>{asset.usageCount ? `${asset.usageCount} thiệp` : protectedUrls.has(asset.url) ? 'Đang dùng' : 'Chưa dùng'}</span><button type="button" disabled={inUse || removing === asset.id} title={inUse ? 'Tệp còn trong thiệp hoặc lịch sử chỉnh sửa' : 'Xóa khỏi thư viện'} aria-label={`Xóa ${noun} ${asset.fileName}`} onClick={async () => {
          setRemoving(asset.id); setMessage(null);
          try { await requestApi(`/api/v1/media/${asset.id}`, { method: 'DELETE' }); setAssets(previous => previous.filter(item => item.id !== asset.id)); }
          catch (error) { setMessage(error instanceof Error ? error.message : `Chưa xóa được ${noun}.`); }
          finally { setRemoving(null); }
        }}><Trash2 size={15} /></button></div></div>;
      })}</div>
      {hasNext && <button type="button" className="editor-media-more" disabled={loading} onClick={() => setPage(value => value + 1)}>Xem thêm {noun}</button>}
    </>}
  </section>;
}
