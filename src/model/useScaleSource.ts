import { useCallback, useRef, useState } from 'react';
import { isBlankBg } from './project';
import type { ScaleSource } from './scalePref';
import type { Background, Project } from './types';

/**
 * Varifrån projektets skalning kommer. Sparas per bild och skalning (inte som ett löst värde),
 * så att uppgiften stämmer även efter ångra/gör om. En bekräftelse gäller i hela historiken.
 * null = okänt, t.ex. ett öppnat projekt.
 */
export function useScaleSource(project: Project) {
  const known = useRef(new WeakMap<Background, Map<number, ScaleSource>>());
  const [, bump] = useState(0);
  const markScale = useCallback((bg: Background, scale: number, source: ScaleSource) => {
    const m = known.current.get(bg) ?? new Map<number, ScaleSource>();
    known.current.set(bg, m.set(scale, source));
    bump((n) => n + 1);
  }, []);
  const bg = project.background;
  // Tom canvas: skalningen är alltid vald av användaren
  const scaleSource: ScaleSource | null = !bg ? null : isBlankBg(bg) ? 'manual' : (known.current.get(bg)?.get(project.scale) ?? null);
  return { scaleSource, markScale };
}
