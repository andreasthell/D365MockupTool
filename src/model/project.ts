import type { Project, Split, SplitFill } from './types';

export const newId = () => Math.random().toString(36).slice(2, 10);

export const sortedSplits = (p: Project) => [...p.splits].sort((a, b) => a.y - b.y);

/** Total canvas-höjd = bildhöjd + summan av alla glapp. */
export const canvasHeight = (p: Project) =>
  (p.background?.height ?? 0) + p.splits.reduce((s, x) => s + x.height, 0);

/** Var glappet börjar i canvas-koordinater. */
export const splitCanvasY = (p: Project, split: Split) =>
  split.y + p.splits.filter((s) => s.y < split.y || (s.y === split.y && s.id < split.id)).reduce((a, s) => a + s.height, 0);

/** Bild-y → canvas-y (för en pixelrad i bilden). */
export const imageToCanvasY = (p: Project, imageY: number) =>
  imageY + p.splits.filter((s) => s.y <= imageY).reduce((a, s) => a + s.height, 0);

/**
 * Canvas-y → bild-y. Returnerar null om punkten ligger i ett glapp.
 */
export const canvasToImageY = (p: Project, canvasY: number): number | null => {
  let offset = 0;
  for (const s of sortedSplits(p)) {
    const gapTop = s.y + offset;
    if (canvasY < gapTop) break;
    if (canvasY < gapTop + s.height) return null;
    offset += s.height;
  }
  const y = canvasY - offset;
  return p.background && y >= 0 && y <= p.background.height ? y : null;
};

/** Bildsegment mellan glappen, för rendering. */
export const segments = (p: Project) => {
  if (!p.background) return [];
  const out: { srcY: number; height: number; canvasY: number }[] = [];
  let srcY = 0;
  let offset = 0;
  for (const s of sortedSplits(p)) {
    if (s.y > srcY) out.push({ srcY, height: s.y - srcY, canvasY: srcY + offset });
    srcY = Math.max(srcY, s.y);
    offset += s.height;
  }
  if (p.background.height > srcY) out.push({ srcY, height: p.background.height - srcY, canvasY: srcY + offset });
  return out;
};

/** Flytta element vars överkant ligger på eller under `fromCanvasY` med `delta`. */
const shiftElements = (p: Project, fromCanvasY: number, delta: number): Project['elements'] =>
  p.elements.map((e) => (e.y >= fromCanvasY ? { ...e, y: Math.max(0, e.y + delta) } : e));

export const insertSplit = (p: Project, imageY: number, height: number, fill: SplitFill): [Project, Split] => {
  const split: Split = { id: newId(), y: Math.round(imageY), height: Math.round(height), fill };
  const at = imageToCanvasY(p, split.y);
  // Element som ligger på/under snittet flyttas ned
  const next = { ...p, elements: shiftElements(p, at, split.height), splits: [...p.splits, split] };
  return [next, split];
};

export const resizeSplit = (p: Project, id: string, height: number): Project => {
  const s = p.splits.find((x) => x.id === id);
  if (!s) return p;
  const h = Math.max(4, Math.round(height));
  const delta = h - s.height;
  if (!delta) return p;
  const below = splitCanvasY(p, s) + s.height;
  return {
    ...p,
    elements: shiftElements(p, below, delta),
    splits: p.splits.map((x) => (x.id === id ? { ...x, height: h } : x)),
  };
};

export const setSplitFill = (p: Project, id: string, fill: SplitFill): Project => ({
  ...p,
  splits: p.splits.map((x) => (x.id === id ? { ...x, fill } : x)),
});

export const removeSplit = (p: Project, id: string): Project => {
  const s = p.splits.find((x) => x.id === id);
  if (!s) return p;
  const top = splitCanvasY(p, s);
  // Element som låg i glappet lyfts upp till snittet, element under flyttas upp
  const elements = p.elements.map((e) => {
    if (e.y >= top + s.height) return { ...e, y: e.y - s.height };
    if (e.y >= top) return { ...e, y: top };
    return e;
  });
  return { ...p, elements, splits: p.splits.filter((x) => x.id !== id) };
};
