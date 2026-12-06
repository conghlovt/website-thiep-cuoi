import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Keep a real device-sized iframe viewport and scale its surrounding stage only. */
export function EditorPreviewViewport({ width, children, overlay }: { width: number; children: ReactNode; overlay?: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 400, height: 600 });
  useEffect(() => {
    const parent = frame.current?.parentElement;
    if (!parent) return;
    const observer = new ResizeObserver(([entry]) => {
      const next = { width: Math.max(1, entry.contentRect.width), height: Math.max(1, entry.contentRect.height) };
      setSize(current => current.width === next.width && current.height === next.height ? current : next);
    });
    observer.observe(parent); return () => observer.disconnect();
  }, []);
  const scale = Math.min(1, Math.max(.1, (size.width - 2) / width));
  return <div ref={frame} className="editor-preview-frame editor-preview-device" style={{ width: width * scale + 2, height: size.height }}>
    <div className="editor-preview-device-content" style={{ width, height: Math.max(1, size.height - 2) / scale, transform: `scale(${scale})` }}>{children}</div>
    {overlay}
  </div>;
}
