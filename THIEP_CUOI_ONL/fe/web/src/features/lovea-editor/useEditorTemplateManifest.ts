import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { LoveaPageRecord } from './loveaTypes';
import type { EditorTemplateManifest } from './editorManifest';
import { upsertLoveaPage } from './loveaAutosave';

export function useEditorTemplateManifest(page: LoveaPageRecord | null, setPage: Dispatch<SetStateAction<LoveaPageRecord | null>>) {
  const source = page?.sourceTemplateId;
  const [loaded, setLoaded] = useState<{ source: string; manifest?: EditorTemplateManifest; error?: string }>();
  useEffect(() => {
    if (!source) return;
    const controller = new AbortController();
    fetch(`/editor-manifests/${encodeURIComponent(source)}.json`, { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Chưa tải được cấu trúc mẫu. Bạn vẫn có thể chỉnh sửa và lưu nháp.');
      const manifest = await response.json() as EditorTemplateManifest;
      if (manifest.templateId !== source || manifest.schemaVersion !== 2 || !manifest.nodes?.length || !manifest.version) throw new Error('Cấu trúc mẫu chưa hợp lệ.');
      if (controller.signal.aborted) return;
      setLoaded({ source, manifest });
      setPage(current => {
        if (!current || current.sourceTemplateId !== source || current.manifestVersion === manifest.version) return current;
        const next = { ...current, manifestVersion: manifest.version };
        return upsertLoveaPage(next);
      });
    }).catch(error => { if (!controller.signal.aborted) setLoaded({ source, error: error instanceof Error ? error.message : 'Chưa tải được cấu trúc mẫu.' }); });
    return () => controller.abort();
  }, [source, setPage]);
  return loaded?.source === source ? loaded : undefined;
}
