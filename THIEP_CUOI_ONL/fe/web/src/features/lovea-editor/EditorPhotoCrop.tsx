import { useId, useRef, useState } from 'react';
import { cropToBackgroundStyle } from './loveaCanvasBridge';
import type { LoveaPhotoCrop } from './loveaTypes';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

interface Props {
  src: string;
  width: number;
  height: number;
  crop?: LoveaPhotoCrop;
  backgroundPosition?: string;
  backgroundSize?: string;
  startOpen?: boolean;
  onApply: (crop: LoveaPhotoCrop) => void;
  onCancel: () => void;
}

export function EditorPhotoCrop({ src, width, height, crop, backgroundPosition, backgroundSize, startOpen, onApply, onCancel }: Props) {
  const titleId = useId();
  const hintId = useId();
  const frameAspect = Math.max(1, width) / Math.max(1, height);
  const [imageAspect, setImageAspect] = useState(0);
  const [failed, setFailed] = useState(false);
  const [editing, setEditing] = useState(Boolean(startOpen));
  const [draft, setDraft] = useState<LoveaPhotoCrop>(() => {
    const position = backgroundPosition?.match(/^([\d.]+)%\s+([\d.]+)%$/);
    return crop ?? { x: position ? clamp(Number(position[1]) / 100) : .5, y: position ? clamp(Number(position[2]) / 100) : .5, zoom: 1 };
  });
  const drag = useRef<{ id: number; x: number; y: number; crop: LoveaPhotoCrop } | null>(null);
  const [dragging, setDragging] = useState(false);

  const effective = { ...draft, imageAspect, frameAspect };
  const preview = editing ? cropToBackgroundStyle(effective) : crop
    ? cropToBackgroundStyle({ ...crop, imageAspect: crop.imageAspect || imageAspect, frameAspect: crop.frameAspect || frameAspect })
    : { bgPosition: backgroundPosition || '50% 50%', bgSize: backgroundSize || 'cover' };

  const begin = () => {
    const legacyScale = backgroundSize?.match(/^([\d.]+)%$/);
    const base = Math.max(1, imageAspect / frameAspect);
    setDraft(crop ? { ...crop, fit: 'cover' } : {
      ...draft,
      fit: 'cover',
      zoom: legacyScale ? Math.max(1, Math.min(2.5, Number(legacyScale[1]) / 100 / base)) : 1,
    });
    setEditing(true);
  };

  return (
    <section className="editor-photo-crop" aria-labelledby={titleId}>
      <h3 id={titleId}>Cắt ảnh</h3>
      <img hidden src={src} alt="" onLoad={event => {
        const { naturalWidth, naturalHeight } = event.currentTarget;
        if (naturalWidth && naturalHeight) setImageAspect(naturalWidth / naturalHeight);
      }} onError={() => setFailed(true)} />
      {failed ? <p role="status">Không mở được ảnh. Hãy chọn ảnh khác.</p> : (
        <div
          className="editor-crop-frame"
          data-editing={editing}
          data-dragging={dragging}
          style={{
            aspectRatio: frameAspect,
            width: `min(100%, ${245 * frameAspect}px)`,
            backgroundImage: `url(${JSON.stringify(src)})`,
            backgroundSize: preview.bgSize,
            backgroundPosition: preview.bgPosition,
          }}
          role="group"
          aria-label="Vùng ảnh hiển thị"
          aria-describedby={editing ? hintId : undefined}
          tabIndex={editing && imageAspect ? 0 : undefined}
          onPointerDown={event => {
            if (!editing || !imageAspect || !event.isPrimary || event.button !== 0) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, crop: draft };
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
          }}
          onPointerMove={event => {
            const start = drag.current;
            if (!start || start.id !== event.pointerId) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            const excessX = rect.width * (Math.max(1, imageAspect / frameAspect) * start.crop.zoom - 1);
            const excessY = rect.height * (Math.max(1, frameAspect / imageAspect) * start.crop.zoom - 1);
            if (start.crop.fit === 'contain' && start.crop.zoom <= 1.02) return;
            setDraft({
              ...start.crop,
              x: excessX > 1 ? clamp(start.crop.x - dx / excessX) : start.crop.x,
              y: excessY > 1 ? clamp(start.crop.y - dy / excessY) : start.crop.y,
            });
          }}
          onLostPointerCapture={() => { drag.current = null; setDragging(false); }}
          onKeyDown={event => {
            const delta = ({ ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, number[]>)[event.key];
            if (!delta || !editing) return;
            event.preventDefault();
            setDraft(current => ({ ...current, x: clamp(current.x + delta[0] * .05), y: clamp(current.y + delta[1] * .05) }));
          }}
        />
      )}
      {editing ? <>
        <p id={hintId}>Kéo ảnh hoặc dùng phím mũi tên để chọn vùng hiển thị.</p>
        <label className="editor-crop-zoom">
          <span>Phóng to <output>{Math.round(draft.zoom * 100)}%</output></span>
          <input type="range" min={1} max={2.5} step={.01} value={draft.zoom} disabled={!imageAspect || failed}
            onChange={event => setDraft(current => ({ ...current, fit: 'cover', zoom: Number(event.target.value) }))} />
        </label>
        <div className="editor-crop-actions">
          <button type="button" onClick={() => { setEditing(false); onCancel(); }}>Hủy</button>
          <button type="button" disabled={!imageAspect || failed} onClick={() => {
            onApply(effective);
            setEditing(false);
          }}>Áp dụng</button>
        </div>
      </> : (
        <button type="button" className="editor-crop-open" disabled={!imageAspect || failed} onClick={begin}>Cắt ảnh</button>
      )}
    </section>
  );
}
