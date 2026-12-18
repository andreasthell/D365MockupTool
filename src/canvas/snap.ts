import { snap as snapGrid } from '../model/elements';

export type Box = { x: number; y: number; w: number; h: number };
/** Hjälplinjer som visas när något fäster mot en annan komponent (canvas-koordinater). */
export type Guides = { x: number[]; y: number[] };
export const NO_GUIDES: Guides = { x: [], y: [] };

/** Fästavstånd i skärmpixlar – omräknas med zoom så att det känns lika oavsett zoomnivå. */
export const SNAP_PX = 6;

/** Kandidatlinjer från andra komponenter: vänster/mitt/höger och topp/mitt/botten. */
export function snapLines(others: Box[]): { xs: number[]; ys: number[] } {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const o of others) {
    xs.push(o.x, o.x + o.w / 2, o.x + o.w);
    ys.push(o.y, o.y + o.h / 2, o.y + o.h);
  }
  return { xs, ys };
}

/** Närmaste linje till något av värdena, inom `th`. Returnerar förskjutningen och linjen. */
function nearest(values: number[], lines: number[], th: number): { d: number; line: number } | null {
  let best: { d: number; line: number } | null = null;
  for (const v of values) {
    for (const l of lines) {
      const d = l - v;
      if (Math.abs(d) <= th && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, line: l };
    }
  }
  return best;
}

/**
 * Flytt: fäst rutans vänster/mitt/höger (resp. topp/mitt/botten) mot andra komponenters linjer;
 * annars 4 px-rutnätet. `free` (Alt) stänger av all fästning.
 */
export function snapMove(box: Box, lines: { xs: number[]; ys: number[] }, th: number, free: boolean): { x: number; y: number; guides: Guides } {
  if (free) return { x: Math.round(box.x), y: Math.round(box.y), guides: NO_GUIDES };
  const sx = nearest([box.x, box.x + box.w / 2, box.x + box.w], lines.xs, th);
  const sy = nearest([box.y, box.y + box.h / 2, box.y + box.h], lines.ys, th);
  return {
    x: sx ? Math.round(box.x + sx.d) : snapGrid(box.x),
    y: sy ? Math.round(box.y + sy.d) : snapGrid(box.y),
    guides: { x: sx ? [sx.line] : [], y: sy ? [sy.line] : [] },
  };
}

/** Storleksändring: fäst en enskild kant (eller mitt) mot linjerna, annars rutnätet. */
export function snapEdge(v: number, lines: number[], th: number, free: boolean): { v: number; guide: number | null } {
  if (free) return { v: Math.round(v), guide: null };
  const s = nearest([v], lines, th);
  return s ? { v: Math.round(s.line), guide: s.line } : { v: snapGrid(v), guide: null };
}

/** Omslutande ruta för flera element. */
export const bounds = (boxes: Box[]): Box => {
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
};

export const intersects = (a: Box, b: Box) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
