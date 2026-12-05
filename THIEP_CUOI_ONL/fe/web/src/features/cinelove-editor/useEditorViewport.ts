import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

const query = '(max-width: 1199px)';
const subscribe = (notify: () => void) => { const media = window.matchMedia(query); media.addEventListener('change', notify); return () => media.removeEventListener('change', notify); };
const snapshot = () => window.matchMedia(query).matches;

export function useEditorViewport(readyKey?: string) {
  const compact = useSyncExternalStore(subscribe, snapshot, () => false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 500, height: 700 });
  useEffect(() => {
    const viewport = viewportRef.current, toolbar = toolbarRef.current;
    if (!viewport || !toolbar) return;
    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        if (entry.target === toolbar) rootRef.current?.style.setProperty('--editor-toolbar-height', `${entry.borderBoxSize[0]?.blockSize ?? toolbar.getBoundingClientRect().height}px`);
        if (entry.target === viewport) {
          const { width, height } = entry.contentRect;
          setSize(old => old.width === width && old.height === height ? old : { width, height });
        }
      }
    });
    observer.observe(viewport); observer.observe(toolbar);
    return () => observer.disconnect();
  }, [readyKey]);
  return { compact, rootRef, toolbarRef, viewportRef, size };
}
