import { useState } from 'react';
import { isQuickWeddingPhoto } from './weddingPhotoRoles';
import { ChevronDown, Image as ImageIcon } from 'lucide-react';
import type { LoveaNodeMeta, LoveaNodeOverride } from './loveaTypes';
import { resolveEditorImageUrl } from './editorMedia';

interface EditorPhotoTrayProps {
  nodes: LoveaNodeMeta[];
  designState: Record<string, LoveaNodeOverride>;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}

export function EditorPhotoTray({ nodes, designState, selectedNodeId, onSelectNode }: EditorPhotoTrayProps) {
  const [hoveredSlotNodeId, setHoveredSlotNodeId] = useState<string | null>(null);
  const photos = nodes.filter(isQuickWeddingPhoto);
  if (photos.length === 0) return null;

  return (
    <details className="editor-photo-tray">
      <summary>Vị trí ảnh <span>{photos.length}</span><ChevronDown size={15} aria-hidden="true" /></summary>
      <div className="editor-photo-slots z-10 mb-2 flex max-w-[500px] w-full items-center gap-2 overflow-x-auto rounded-2xl border border-black/10 bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur-md" role="group" aria-label="Chọn vị trí ảnh trên thiệp">
        <span className="shrink-0 text-[10px] font-extrabold uppercase tracking-wider text-gray-500">
          Vị trí ảnh:
        </span>
        <div className="flex items-center gap-1.5">
          {photos
            .map((photoNode, idx) => {
              const slotNum = photoNode.photoSlotIndex || idx + 1;
              const isCover = photoNode.photoRole === 'cover-couple';
              const slotTitle = isCover ? 'Ảnh bìa' : photoNode.label || `Ảnh ${String(slotNum).padStart(2, '0')}`;
              const isSelected = selectedNodeId === photoNode.nodeId;
              const isHovered = hoveredSlotNodeId === photoNode.nodeId;
              const overrideImg = designState[photoNode.nodeId]?.imageUrl;
              const displayImg = overrideImg || photoNode.defaultImageUrl;

              return (
                <button
                  key={photoNode.nodeId}
                  type="button"
                  aria-pressed={isSelected}
                  aria-label={`Chỉnh ${slotTitle.toLowerCase()}: ${photoNode.label}`}
                  onMouseEnter={() => setHoveredSlotNodeId(photoNode.nodeId)}
                  onMouseLeave={() => setHoveredSlotNodeId(null)}
                  onClick={() => {
                    onSelectNode(photoNode.nodeId);
                  }}
                  className={`group relative flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border p-1 transition ${
                    isSelected
                      ? 'border-[#e11d48] bg-rose-50 ring-2 ring-rose-200'
                      : isHovered
                      ? 'border-rose-300 bg-gray-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                  title={`${slotTitle}: ${photoNode.label} (${photoNode.width}×${photoNode.height}px) - Bấm để căn cúp`}
                >
                  <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {displayImg ? (
                      <img
                        src={resolveEditorImageUrl(displayImg)}
                        alt={slotTitle}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-gray-400">
                        <ImageIcon className="h-3.5 w-3.5" />
                      </div>
                    )}
                    {overrideImg && (
                      <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                    )}
                  </div>
                  <div className="pr-1 text-left">
                    <p className="text-[10px] font-bold text-gray-800 leading-tight">
                      {slotTitle}
                    </p>
                    <span className="text-[9px] text-gray-500">
                      {overrideImg ? 'Đã đổi' : 'Mẫu'}
                    </span>
                  </div>
                </button>
              );
            })}
        </div>
      </div>
    </details>
  );
}
