/** Senast använda/bekräftade skalning – bästa gissningen när bilden inte avslöjar den. Allt lokalt. */
const KEY = 'd365mock.scale';
export const SCALES = [1, 1.25, 1.5, 1.75, 2];

/** Närmaste giltiga skalning (kvartssteg), eller null om värdet inte är en Windows-skalning. */
export const toScale = (v: number) => {
  const s = Math.round(v * 4) / 4;
  return SCALES.includes(s) ? s : null;
};

export const loadLastScale = (): number | null => {
  try {
    const v = Number(localStorage.getItem(KEY));
    return SCALES.includes(v) ? v : null;
  } catch {
    return null;
  }
};

export const saveLastScale = (s: number) => {
  try {
    if (SCALES.includes(s)) localStorage.setItem(KEY, String(s));
  } catch {
    /* ignorera */
  }
};

/** Skärmens skalning enligt webbläsaren (= Windows-skalning × webbläsarzoom). */
export const screenScale = () => toScale(window.devicePixelRatio || 1) ?? 1;

/** Varifrån skalningen kommer. 'last' och 'screen' är gissningar som användaren bör bekräfta. */
export type ScaleSource = 'dpi' | 'topbar' | 'elements' | 'last' | 'screen' | 'manual';
export const isGuess = (s: ScaleSource | null) => s === 'last' || s === 'screen';
