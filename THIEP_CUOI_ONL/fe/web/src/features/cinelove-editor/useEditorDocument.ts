import { useMemo, useState, useSyncExternalStore, type SetStateAction } from 'react';
import { editorHistoryReducer, initialEditorHistory } from './editorHistory';
import type { CineLovePageRecord } from './cineLoveTypes';

/** Synchronous transactions execute callbacks once, outside React's render/reducer replay. */
export function createEditorDocumentStore() {
  let state = initialEditorHistory;
  const listeners = new Set<() => void>();
  const dispatch = (action: Parameters<typeof editorHistoryReducer>[1]) => {
    const next = editorHistoryReducer(state, action);
    if (next === state) return;
    state = next; listeners.forEach(listener => listener());
  };
  return {
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    getSnapshot: () => state,
    setPage: (action: SetStateAction<CineLovePageRecord | null>) => {
      const next = typeof action === 'function' ? action(state.page) : action;
      dispatch({ type: 'set', next, timestamp: Date.now() });
    },
    undo: () => dispatch({ type: 'undo', timestamp: Date.now() }),
    redo: () => dispatch({ type: 'redo', timestamp: Date.now() }),
  };
}

export function useEditorDocument() {
  const [store] = useState(createEditorDocumentStore);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const protectedMediaUrls = useMemo(() => new Set([...state.past, ...state.future, ...(state.page ? [state.page] : [])]
    .flatMap(snapshot => [...Object.values(snapshot.designState).flatMap(node => node.imageUrl || []), snapshot.settings.audioUrl, ...snapshot.settings.qrBankAccounts.map(account => account.qrImageUrl || '')]).filter(Boolean)), [state.past, state.future, state.page]);
  return { page: state.page, setPage: store.setPage, undo: store.undo, redo: store.redo, protectedMediaUrls, canUndo: state.past.length > 0, canRedo: state.future.length > 0 };
}
