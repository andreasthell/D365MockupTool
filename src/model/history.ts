import { useCallback, useRef, useState } from 'react';

const MERGE_MS = 1000;
const LIMIT = 100;

type Hist<T> = { past: T[]; present: T; future: T[] };

/**
 * Ångra/gör om. Ändringar med samma `key` som kommer tätt (en dragning, tecken i samma fält)
 * slås ihop till ett steg. Ändringar utan key blir alltid ett eget steg.
 */
export function useHistory<T>(init: () => T) {
  const [h, setH] = useState<Hist<T>>(() => ({ past: [], present: init(), future: [] }));
  const last = useRef(0);
  const lastKey = useRef<string | undefined>(undefined);

  const set = useCallback((u: T | ((p: T) => T), key?: string) => {
    // Beräknas utanför updatern så att den förblir ren (StrictMode kör den två gånger)
    const now = Date.now();
    const merge = !!key && key === lastKey.current && now - last.current < MERGE_MS;
    last.current = now;
    lastKey.current = key;
    setH((cur) => {
      const next = typeof u === 'function' ? (u as (p: T) => T)(cur.present) : u;
      if (next === cur.present) return cur;
      return {
        past: merge && cur.past.length > 0 ? cur.past : [...cur.past, cur.present].slice(-LIMIT),
        present: next,
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    lastKey.current = undefined;
    setH((cur) =>
      cur.past.length
        ? { past: cur.past.slice(0, -1), present: cur.past[cur.past.length - 1], future: [cur.present, ...cur.future] }
        : cur,
    );
  }, []);

  const redo = useCallback(() => {
    lastKey.current = undefined;
    setH((cur) =>
      cur.future.length ? { past: [...cur.past, cur.present], present: cur.future[0], future: cur.future.slice(1) } : cur,
    );
  }, []);

  return { state: h.present, set, undo, redo, canUndo: h.past.length > 0, canRedo: h.future.length > 0 };
}
