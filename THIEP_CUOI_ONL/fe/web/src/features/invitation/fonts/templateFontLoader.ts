import { findTemplateFont, type TemplateFontFaceDefinition } from './templateFontRegistry';
import { getSourceTemplate } from '../sourceTemplateRuntime';

export type TemplateFontState = 'loading' | 'ready' | 'failed';

interface TemplateFontSession {
  state: TemplateFontState;
  failures: string[];
  promise: Promise<void>;
}

const sessions = new WeakMap<Document, TemplateFontSession>();
const systemFamilies = new Set([
  'arial', 'helvetica', 'times new roman', 'courier new', 'georgia', 'verdana',
  'tahoma', 'trebuchet ms', 'system-ui', 'sans-serif', 'serif', 'monospace',
  'cursive', 'fantasy', 'inherit', 'initial',
  'microsoft yahei', '微软雅黑',
]);

export function getTemplateFontState(doc: Document): TemplateFontState {
  return sessions.get(doc)?.state ?? 'loading';
}

export function getTemplateFontFailures(doc: Document): readonly string[] {
  return sessions.get(doc)?.failures ?? [];
}

function requiredFamilies(doc: Document): string[] {
  const families = new Set<string>();
  doc.querySelectorAll<HTMLElement>('[style]').forEach((element) => {
    const configured = element.style.fontFamily;
    const resolved = configured.startsWith('var(') ? doc.defaultView?.getComputedStyle(element).fontFamily || '' : configured;
    const family = resolved.split(',')[0]?.trim().replace(/^['"]|['"]$/g, '');
    // These scoped cover aliases intentionally have a generic serif fallback.
    if (configured.startsWith('var(') && family?.startsWith('OpeningEnvelope')) return;
    if (family && !systemFamilies.has(family.toLowerCase())) families.add(family);
  });
  return Array.from(families);
}

function loadFace(doc: Document, definition: TemplateFontFaceDefinition): Promise<void> {
  const win = doc.defaultView;
  if (!win?.FontFace || !doc.fonts) return Promise.reject(new Error('FontFace API unavailable'));
  const registered = Array.from(doc.fonts).find((face) =>
    face.family.replace(/['"]/g, '').toLowerCase() === definition.family.toLowerCase() &&
    face.weight === definition.weight && face.style === definition.style
  );
  const face = registered || new win.FontFace(definition.family, `url("${definition.url}")`, {
    weight: definition.weight,
    style: definition.style,
    display: 'swap',
  });
  // Register synchronously so fonts.ready cannot report an empty font set as ready.
  doc.fonts.add(face);
  let timer: number | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = win.setTimeout(() => reject(new Error('Font load exceeded 8 seconds')), 8000);
  });
  return Promise.race([face.load(), timeout]).then(() => {}).finally(() => {
    win.clearTimeout(timer);
  });
}

/** Resolve after all required known faces settle, retaining a terminal failure state. */
export function ensureTemplateFonts(doc: Document): Promise<void> {
  const existing = sessions.get(doc);
  if (existing) return existing.promise;

  const session: TemplateFontSession = { state: 'loading', failures: [], promise: Promise.resolve() };
  sessions.set(doc, session);
  const loads: Promise<void>[] = [];
  for (const family of requiredFamilies(doc)) {
    const definition = getSourceTemplate(doc)?.fonts?.find(font => font.family.toLowerCase() === family.toLowerCase())
      || findTemplateFont(family);
    if (!definition) {
      session.failures.push(`${family}: no verified local font face`);
      continue;
    }
    try {
      loads.push(loadFace(doc, definition).catch((error: unknown) => {
        session.failures.push(`${family}: ${error instanceof Error ? error.message : String(error)}`);
      }));
    } catch (error) {
      session.failures.push(`${family}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  session.promise = Promise.all(loads).then(() => {
    session.state = session.failures.length ? 'failed' : 'ready';
  });
  return session.promise;
}
