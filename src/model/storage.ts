import type { Project } from './types';
import { emptyProject } from './project-defaults';
import { clampCanvas, PAGE_BG } from './project';

const KEY = 'd365mock.project.v1';

/** Filen är inte ett D365 Mockup-projekt (meddelandet översätts i App). */
export class NotProjectError extends Error {}

/** Kontrollera och komplettera ett inläst projekt. Kastar fel om det inte är ett D365 Mockup-projekt. */
export const normalizeProject = (raw: unknown): Project => {
  const p = raw as Project;
  if (!p || typeof p !== 'object' || p.version !== 1 || !Array.isArray(p.splits) || !Array.isArray(p.elements ?? [])) {
    throw new NotProjectError();
  }
  p.splits = p.splits.map((s) => ({ ...s, fill: s.fill ?? { mode: 'row' } }));
  if (p.theme?.accent === '#0f6cbd') p.theme = { ...p.theme, accent: '#2266e3' }; // gammal standard
  p.theme = p.theme ?? { accent: '#2266e3' };
  p.elements = p.elements ?? [];
  p.scale = p.scale || 1;
  const bg = p.background as Record<string, unknown> | null;
  if (bg && bg.kind === 'blank') {
    if (typeof bg.color !== 'string') bg.color = PAGE_BG;
    bg.width = clampCanvas(Number(bg.width));
    bg.height = clampCanvas(Number(bg.height));
  } else if (bg && typeof bg.dataUrl !== 'string') {
    p.background = null;
  }
  return p;
};

/** Läs autosparat projekt. Allt sker lokalt i webbläsaren. */
export const loadAutosave = (): Project => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProject();
    return normalizeProject(JSON.parse(raw));
  } catch {
    return emptyProject();
  }
};

/** Returnerar false om det inte gick (t.ex. för stor bild för localStorage). */
export const saveAutosave = (p: Project): boolean => {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch {
    return false;
  }
};
