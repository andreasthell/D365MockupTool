import type { Project } from './types';
import { emptyProject } from './project-defaults';

const KEY = 'd365mock.project.v1';

/** Läs autosparat projekt. Allt sker lokalt i webbläsaren. */
export const loadAutosave = (): Project => {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProject();
    const p = JSON.parse(raw) as Project;
    if (p?.version !== 1) return emptyProject();
    // Äldre glapp utan fill
    p.splits = (p.splits ?? []).map((s) => ({ ...s, fill: s.fill ?? { mode: 'row' } }));
    if (p.theme?.accent === '#0f6cbd') p.theme = { ...p.theme, accent: '#2266e3' }; // gammal standard
    p.elements = p.elements ?? [];
    return p;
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
