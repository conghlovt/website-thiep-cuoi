import { useEffect, useId, useRef } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { compareWeddingPhotos, isQuickWeddingPhoto } from './weddingPhotoRoles';
import type { LoveaNodeMeta, LoveaNodeOverride } from './loveaTypes';
import { resolveEditorImageUrl } from './editorMedia';

interface EditorPhotoTrayProps {
  nodes: LoveaNodeMeta[];
  designState: Record<string, LoveaNodeOverride>;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

function positionPhotoTray(card: HTMLElement) {
  const workspace = card.closest('.editor-canvas-workspace');
  const trigger = workspace?.querySelector('.editor-portrait-trigger');
  if (!workspace || !trigger) return;
  const bounds = workspace.getBoundingClientRect();
  const anchor = trigger.getBoundingClientRect();
  const left = Math.max(8, bounds.left + 8);
  const right = Math.min(window.innerWidth - 8, bounds.right - 8);
  const width = Math.min(320, Math.max(0, right - left));
  Object.assign(card.style, {
    boxSizing: 'border-box',
    width: `${width}px`,
    left: `${left + (right - left - width) / 2}px`,
    right: 'auto',
    bottom: `${Math.max(8, window.innerHeight - anchor.top + 6)}px`,
  });
}

export function EditorPhotoTray({ nodes, designState, selectedNodeId, onSelectNode }: EditorPhotoTrayProps) {
  const titleId = useId();
  const popoverId = useId();
  const popover = useRef<HTMLElement>(null);
  useEffect(() => {
    const update = () => { if (popover.current?.matches(':popover-open')) positionPhotoTray(popover.current); };
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => { window.removeEventListener('resize', update); window.removeEventListener('scroll', update, true); };
  }, []);
  const photos = nodes.filter(isQuickWeddingPhoto).sort(compareWeddingPhotos);
  if (!photos.length) return null;

  return (
    <>
    <button type="button" className="editor-portrait-trigger" popoverTarget={popoverId}>
      <ImageIcon size={17} aria-hidden="true" /> Ảnh cưới
    </button>
    <section id={popoverId} ref={popover} popover="auto" className="editor-portrait-card" aria-labelledby={titleId}
      onToggle={event => {
        if (event.newState !== 'open') return;
        positionPhotoTray(event.currentTarget);
      }}>
      <h3 id={titleId}>Ảnh cô dâu &amp; chú rể</h3>
      <ul className="editor-portrait-slots" aria-label="Danh sách ảnh cưới" tabIndex={0}>
        {photos.map(node => {
          const src = designState[node.nodeId]?.imageUrl || node.defaultImageUrl;
          return (
            <li key={node.nodeId}>
              <button
                type="button"
                aria-label={`Chỉnh ảnh: ${node.label}`}
                aria-pressed={selectedNodeId === node.nodeId}
                onClick={() => { popover.current?.hidePopover(); onSelectNode(node.nodeId); }}
              >
                <span className="editor-portrait-thumbnail">
                  {src ? <img src={resolveEditorImageUrl(src)} alt="" /> : <ImageIcon size={18} aria-hidden="true" />}
                </span>
                <span>{node.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
    </>
  );
}
