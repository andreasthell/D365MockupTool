import type { Project } from './types';
import { emptyProject } from './project-defaults';
import { sanitizeProject } from './validate';

const KEY = 'd365mock.project.v1';

export { NotProjectError } from './validate';

/** Kontrollera ett inläst projekt (fil eller autosparning). Kastar NotProjectError om det inte är ett D365 Mockup-projekt. */
export const normalizeProject = (raw: unknown): Project => sanitizeProject(raw);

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
