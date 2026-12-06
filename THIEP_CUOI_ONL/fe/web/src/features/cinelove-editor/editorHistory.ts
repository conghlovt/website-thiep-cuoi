import type { CineLovePageRecord } from './cineLoveTypes';

export type EditorDocumentSnapshot = Pick<CineLovePageRecord,
  'sourceTemplateId' | 'templateCode' | 'templateName' | 'demoUrl' | 'thumbnailUrl' | 'designState' | 'settings' | 'schemaVersion' | 'manifestVersion'>;
export interface EditorHistoryState {
  page: CineLovePageRecord | null;
  past: EditorDocumentSnapshot[];
  future: EditorDocumentSnapshot[];
  group: string;
  timestamp: number;
}
export const initialEditorHistory: EditorHistoryState = { page: null, past: [], future: [], group: '', timestamp: 0 };
export type EditorHistoryAction =
  | { type: 'set'; next: CineLovePageRecord | null | ((page: CineLovePageRecord | null) => CineLovePageRecord | null); timestamp: number }
  | { type: 'undo' | 'redo'; timestamp: number };

function snapshot(page: CineLovePageRecord): EditorDocumentSnapshot {
  return { sourceTemplateId: page.sourceTemplateId, templateCode: page.templateCode, templateName: page.templateName,
    demoUrl: page.demoUrl, thumbnailUrl: page.thumbnailUrl, designState: page.designState, settings: page.settings, schemaVersion: page.schemaVersion, manifestVersion: page.manifestVersion };
}

function transactionKey(before: CineLovePageRecord, after: CineLovePageRecord): string {
  if (before.sourceTemplateId !== after.sourceTemplateId) return 'template:' + after.sourceTemplateId;
  const nodes = [...new Set([...Object.keys(before.designState), ...Object.keys(after.designState)])]
    .filter(key => before.designState[key] !== after.designState[key]);
  const shared = [...new Set([...Object.keys(before.settings.sharedData || {}), ...Object.keys(after.settings.sharedData || {})])]
    .filter(key => before.settings.sharedData?.[key as keyof NonNullable<typeof before.settings.sharedData>] !== after.settings.sharedData?.[key as keyof NonNullable<typeof after.settings.sharedData>]);
  const settings = (Object.keys(after.settings) as (keyof typeof after.settings)[]).filter(key => key !== 'sharedData' && before.settings[key] !== after.settings[key]);
  return JSON.stringify([nodes, shared.filter(key => key !== 'personalizedFields'), settings]);
}

/** Immutable snapshots share media URLs/strings. Bound both entries and serialized memory. */
function bounded(entries: EditorDocumentSnapshot[]): EditorDocumentSnapshot[] {
  const result: EditorDocumentSnapshot[] = [];
  let budget = 0;
  for (const entry of entries.slice(-50).reverse()) {
    const bytes = JSON.stringify(entry).length * 2;
    if (budget + bytes > 20 * 1024 * 1024) break;
    budget += bytes; result.unshift(entry);
  }
  return result;
}

export function editorHistoryReducer(state: EditorHistoryState, action: EditorHistoryAction): EditorHistoryState {
  const current = state.page;
  if (action.type === 'set') {
    const next = typeof action.next === 'function' ? action.next(current) : action.next;
    if (next === current) return state;
    if (!next || !current || current.pageId !== next.pageId) return { ...initialEditorHistory, page: next };
    // Loading/extraction/save acknowledgements do not become undoable edits.
    if (next.localRevision <= current.localRevision) return { ...state, page: next };
    const group = transactionKey(current, next);
    const merged = group === state.group && action.timestamp - state.timestamp < 650;
    return { page: next, past: merged ? state.past : bounded([...state.past, snapshot(current)]), future: [], group, timestamp: action.timestamp };
  }
  if (!current) return state;
  const source = action.type === 'undo' ? state.past : state.future;
  const target = source.at(-1);
  if (!target) return state;
  const page: CineLovePageRecord = { ...current, ...target,
    // Publication and server acknowledgements are lifecycle state, not editable history.
    settings: { ...target.settings, status: current.settings.status,
      customSlug: current.serverPublishedRevision != null ? current.settings.customSlug : target.settings.customSlug },
    localRevision: current.localRevision + 1, updatedAt: new Date(action.timestamp).toISOString(),
  };
  return { page,
    past: action.type === 'undo' ? state.past.slice(0, -1) : bounded([...state.past, snapshot(current)]),
    future: action.type === 'redo' ? state.future.slice(0, -1) : bounded([...state.future, snapshot(current)]),
    group: '', timestamp: action.timestamp,
  };
}
