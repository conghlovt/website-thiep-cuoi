import { useEffect, useId, useRef, useState } from 'react';
import { isQuickWeddingPhoto, isReplaceablePhoto } from './weddingPhotoRoles';
import { detectPhotoCrop } from './faceCrop';
import { Images, Upload, X } from 'lucide-react';
import { getStoredToken } from '../../services/apiClient';
import { resolveEditorImageUrl, uploadEditorMedia } from './editorMedia';
import { QUICK_PHOTO_LIMIT, validateQuickPhotoFiles, type QuickPhotoReplacement, type QuickPhotoScope } from './quickPhotoReplacement';
import type { LoveaNodeMeta, LoveaNodeOverride } from './loveaTypes';
import './editor-quick-photos.css';

interface PhotoChoice { file: File; preview: string; nodeId: string }
interface Props {
  scope: QuickPhotoScope;
  nodes: LoveaNodeMeta[];
  designState: Record<string, LoveaNodeOverride>;
  disabled?: boolean;
  onCommit: (scope: QuickPhotoScope, replacements: QuickPhotoReplacement[]) => void;
  onSelect: (nodeId: string) => void;
}

export function EditorQuickPhotos({ scope, nodes, designState, disabled, onCommit, onSelect }: Props) {
  const inputId = useId();
  const photos = nodes.filter(isReplaceablePhoto).sort((a, b) =>
    Number(isQuickWeddingPhoto(b)) - Number(isQuickWeddingPhoto(a)));
  const [choices, setChoices] = useState<PhotoChoice[]>([]);
  const [busy, setBusy] = useState(false), [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null), [message, setMessage] = useState<string | null>(null);
  const job = useRef<AbortController | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const choicesRef = useRef<PhotoChoice[]>([]);
  const replaceChoices = (next: PhotoChoice[]) => {
    const retained = new Set(next.map(choice => choice.preview));
    for (const choice of choicesRef.current) if (!retained.has(choice.preview)) URL.revokeObjectURL(choice.preview);
    choicesRef.current = next; setChoices(next);
  };
  useEffect(() => () => {
    job.current?.abort(); job.current = null;
    for (const choice of choicesRef.current) URL.revokeObjectURL(choice.preview);
  }, []);
  const source = (node: LoveaNodeMeta) => designState[node.nodeId]?.imageUrl || node.defaultImageUrl;
  const title = (node: LoveaNodeMeta) => `${node.sectionLabel ? `${node.sectionLabel} · ` : ''}${node.label}`;
  if (!photos.length) return <section className="editor-quick-photos"><h3>Thay ảnh nhanh</h3><p>Mẫu này chưa có vị trí ảnh để thay.</p></section>;

  const apply = async () => {
    if (job.current || disabled || !choices.length) return;
    if (choices.some(choice => !choice.nodeId)) { setError('Chọn vị trí cho từng ảnh trước khi áp dụng.'); return; }
    const token = getStoredToken();
    if (!token) { setError('Đăng nhập để tải và lưu ảnh của bạn. Ảnh hiện tại được giữ nguyên.'); return; }
    if (new Set(choices.map(choice => choice.nodeId)).size !== choices.length) { setError('Mỗi ảnh cần một vị trí khác nhau. Kiểm tra các lựa chọn bên dưới.'); return; }
    if (choices.some(choice => !photos.some(node => node.nodeId === choice.nodeId))) { setError('Một vị trí ảnh không còn tồn tại. Chọn lại vị trí trước khi áp dụng.'); return; }
    const sourceScope = { ...scope };
    const pending = choices.map(choice => ({ ...choice, expectedImageUrl: source(photos.find(node => node.nodeId === choice.nodeId)!) }));
    const controller = new AbortController(); job.current = controller;
    setBusy(true); setError(null); setMessage(null); setProgress(0);
    try {
      const replacements: QuickPhotoReplacement[] = [];
      let centered = 0;
      for (const choice of pending) {
        if (controller.signal.aborted || token !== getStoredToken()) throw new Error('Phiên làm việc đã thay đổi. Chưa áp dụng ảnh.');
        const framing = await detectPhotoCrop(choice.file, photos.find(node => node.nodeId === choice.nodeId)!, controller.signal);
        if (!framing.faceCount) centered++;
        const asset = await uploadEditorMedia(choice.file, controller.signal);
        if (!asset.contentType.startsWith('image/')) throw new Error('Tệp đã tải không phải ảnh.');
        replacements.push({ nodeId: choice.nodeId, expectedImageUrl: choice.expectedImageUrl, imageUrl: asset.url, crop: framing.crop });
        if (controller.signal.aborted) return;
        setProgress(replacements.length);
      }
      if (controller.signal.aborted) return;
      if (token !== getStoredToken()) throw new Error('Tài khoản đã đổi. Chưa áp dụng ảnh.');
      onCommit(sourceScope, replacements);
      replaceChoices([]);
      setMessage(`Đã thay ${replacements.length} ảnh. ${centered ? `${centered} ảnh được căn giữa; có thể chỉnh lại vùng cắt.` : 'Có thể hoàn tác cả lượt.'}`);
      requestAnimationFrame(() => fileInput.current?.focus());
    } catch (failure) {
      if (!controller.signal.aborted) setError(`${failure instanceof Error ? failure.message : 'Chưa tải được ảnh.'} Chưa thay ảnh trong thiệp. Các tệp đã tải thành công vẫn nằm trong thư viện để dùng lại.`);
    } finally {
      if (job.current === controller) { job.current = null; setBusy(false); }
    }
  };
  return <section className="editor-quick-photos" aria-labelledby={`${inputId}-heading`} aria-busy={busy}>
    <h3 id={`${inputId}-heading`}><Images size={18} aria-hidden="true" />Thay ảnh nhanh</h3>
    <p>Chọn nhiều ảnh cùng lúc hoặc thêm từng ảnh (tối đa {Math.min(QUICK_PHOTO_LIMIT, photos.length)} ảnh). Kiểm tra vị trí trước khi áp dụng.</p>
    <label className="editor-quick-photo-upload" htmlFor={inputId} aria-disabled={busy || disabled}>
      <Upload size={16} aria-hidden="true" />{choices.length ? 'Thêm ảnh' : 'Chọn ảnh để thay'}
      <input ref={fileInput} id={inputId} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={busy || disabled} onChange={event => {
        const files = Array.from(event.target.files || []); event.target.value = '';
        if (!files.length) return;
        const existing = choicesRef.current;
        const invalid = validateQuickPhotoFiles([...existing.map(choice => choice.file), ...files], photos.length);
        if (invalid) { setError(invalid); return; }
        setError(null); setMessage(null);
        const available = photos.filter(photo => isQuickWeddingPhoto(photo) && !existing.some(choice => choice.nodeId === photo.nodeId));
        replaceChoices([...existing, ...files.map((file, index) => ({ file, preview: URL.createObjectURL(file), nodeId: available[index]?.nodeId || '' }))]);
      }} />
    </label>
    {choices.length > 0 && <>
      <p className="editor-quick-photo-instruction">Chọn vị trí cho từng ảnh, rồi kiểm tra ảnh cũ trước khi áp dụng.</p>
      <ol className="editor-quick-photo-mapping">{choices.map((choice, index) => {
        const node = photos.find(photo => photo.nodeId === choice.nodeId);
        const current = node && source(node);
        return <li key={`${choice.preview}-${index}`}>
          <div className="editor-quick-photo-comparison"><span>{current ? <img src={resolveEditorImageUrl(current)} alt="Ảnh hiện tại" loading="lazy" /> : <Images size={20} aria-label="Chưa có ảnh" />}</span><span aria-hidden="true">→</span><img src={choice.preview} alt={`Ảnh mới: ${choice.file.name}`} /></div>
          <p title={choice.file.name}>{choice.file.name}</p>
          <label>Thay vào vị trí<select disabled={busy} value={choice.nodeId} onChange={event => {
            const target = event.target.value;
            replaceChoices(choicesRef.current.map((item, i) => i === index ? { ...item, nodeId: target } : item.nodeId === target ? { ...item, nodeId: choicesRef.current[index].nodeId } : item));
          }}>
            <option value="">Chọn vị trí ảnh…</option>
            {photos.map(photo => <option key={photo.nodeId} value={photo.nodeId}>{title(photo)}</option>)}
          </select></label>
          <button type="button" className="editor-quick-photo-locate" onClick={() => onSelect(choice.nodeId)} disabled={busy || !choice.nodeId}>Xem vị trí trên thiệp</button>
          <button type="button" className="editor-quick-photo-remove" aria-label={`Bỏ ảnh ${choice.file.name}`} onClick={() => replaceChoices(choicesRef.current.filter(item => item.preview !== choice.preview))} disabled={busy}><X size={16} aria-hidden="true" />Bỏ ảnh này</button>
        </li>;
      })}</ol>
      <div className="editor-quick-photo-actions"><button type="button" className="editor-quick-photo-apply" disabled={busy || disabled || choices.some(choice => !choice.nodeId)} onClick={() => { void apply(); }}>Áp dụng {choices.length} ảnh</button><button type="button" onClick={() => {
        job.current?.abort(); job.current = null; setBusy(false); setError(null); setProgress(0);
        if (busy) setMessage('Đã hủy lượt thay. Ảnh trên thiệp được giữ nguyên; tệp tải xong có thể còn trong thư viện.');
        replaceChoices([]);
        requestAnimationFrame(() => fileInput.current?.focus());
      }}><X size={16} aria-hidden="true" />{busy ? 'Hủy tải' : 'Bỏ lựa chọn'}</button></div>
    </>}
    {busy && <p role="status">Đang tải {progress}/{choices.length} ảnh… Chưa thay ảnh trong thiệp.</p>}
    {error && <p className="editor-quick-photo-error" role="alert">{error}</p>}
    {message && <p className="editor-quick-photo-message" role="status">{message}</p>}
  </section>;
}
