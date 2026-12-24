import type { Project } from './types';
import { emptyProject } from './project-defaults';
import { sanitizeProject } from './validate';

const KEY = 'd365mock.project.v1';

export { NotProjectError } from './validate';

/** Kontrollera ett inläst projekt (fil eller autosparning). Kastar NotProjectError om det inte är ett D365 Mockup-projekt. */
export const normalizeProject = (raw: unknown): Project => sanitizeProject(raw);

/**
 * Läs autosparat projekt. Allt sker lokalt i webbläsaren.
 * `rejected` = autosparningen finns men gick inte att läsa; den får inte skrivas över av ett tomt projekt.
 */
export const loadAutosave = (): { project: Project; rejected: string | null } => {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    return { project: raw ? normalizeProject(JSON.parse(raw)) : emptyProject(), rejected: null };
  } catch {
    return { project: emptyProject(), rejected: raw };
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
