const key = 'lovea-selected-template';
/** Only an internal template identity is stored; never accept an arbitrary return URL. */
export function rememberTemplate(id: string) {
  if (/^[a-zA-Z0-9_-]{1,160}$/.test(id)) try { sessionStorage.removeItem('lovea-selected-plan'); sessionStorage.setItem(key, id); } catch { /* Restricted storage; route remains usable after login. */ }
}
export function selectedTemplatePath() {
  try {
    const id = sessionStorage.getItem(key);
    return id && /^[a-zA-Z0-9_-]{1,160}$/.test(id) ? `/editor-template/${encodeURIComponent(id)}` : null;
  } catch { return null; }
}
export function clearSelectedTemplate() { try { sessionStorage.removeItem(key); } catch { /* Restricted storage. */ } }
