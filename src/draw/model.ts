import type { MockElement } from '../model/types';
import { newId } from '../model/project';

export type DrawTool = 'pen' | 'line' | 'arrow' | 'rect' | 'ellipse' | 'text';
export type ShapeKind = Exclude<DrawTool, 'text'>;
export type DrawFill = 'none' | 'tint' | 'solid';
export type DrawStyle = { color: string; width: number; fill: DrawFill };
export type Pt = { x: number; y: number };

export const DRAW_COLORS = ['#d13438', '#2266e3', '#107c10', '#ffb900', '#201f1e', '#ffffff'];
export const DRAW_WIDTHS = [2, 4, 6];
export const DEFAULT_STYLE: DrawStyle = { color: '#d13438', width: 4, fill: 'none' };

/** Spetsens längd för en pil med given linjebredd */
export const arrowHead = (w: number) => Math.max(10, w * 3.5);

/** Shift: linjer i 45°-steg, rektangel/ellips kvadratisk. */
export function constrain(kind: ShapeKind, a: Pt, b: Pt): Pt {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (kind === 'line' || kind === 'arrow') {
    const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4);
    const len = Math.hypot(dx, dy);
    return { x: a.x + Math.cos(ang) * len, y: a.y + Math.sin(ang) * len };
  }
  if (kind === 'rect' || kind === 'ellipse') {
    const s = Math.max(Math.abs(dx), Math.abs(dy));
    return { x: a.x + Math.sign(dx || 1) * s, y: a.y + Math.sign(dy || 1) * s };
  }
  return b;
}

/**
 * Skapa ett ritat element av punkter i canvas-koordinater.
 * Rektangel/ellips fyller sin ruta; linjer och frihand får en marginal för linjebredd och pilspets,
 * och punkterna lagras normaliserade (0–1) i rutan så att de följer med när elementet ändrar storlek.
 */
export function shapeElement(kind: ShapeKind, pts: Pt[], style: DrawStyle): MockElement | null {
  if (pts.length < 2) return null;
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  let x0 = Math.min(...xs);
  let y0 = Math.min(...ys);
  let x1 = Math.max(...xs);
  let y1 = Math.max(...ys);
  if (Math.hypot(x1 - x0, y1 - y0) < 3) return null; // bara ett klick
  const box = kind === 'rect' || kind === 'ellipse';
  const pad = box ? 0 : style.width / 2 + (kind === 'arrow' ? arrowHead(style.width) / 2 : 1);
  x0 -= pad;
  y0 -= pad;
  x1 += pad;
  y1 += pad;
  const w = Math.max(4, x1 - x0);
  const h = Math.max(4, y1 - y0);
  const props: Record<string, unknown> = { kind, color: style.color, width: style.width, fill: style.fill };
  if (!box) {
    const flat: number[] = [];
    for (const p of pts) flat.push(round3((p.x - x0) / w), round3((p.y - y0) / h));
    props.points = flat;
  }
  return { id: newId(), type: 'drawShape', x: Math.round(x0), y: Math.round(y0), w: Math.round(w), h: Math.round(h), props };
}

export function textElement(at: Pt, style: DrawStyle, scale: number): MockElement {
  const size = Math.round(16 * scale);
  return {
    id: newId(),
    type: 'drawText',
    x: Math.round(at.x),
    y: Math.round(at.y - size * 0.7),
    w: Math.round(220 * scale),
    h: Math.round(size * 1.4 + 8),
    props: { text: '', color: style.color === '#ffffff' ? '#201f1e' : style.color, size, bold: false, bg: 'none' },
  };
}

const round3 = (v: number) => Math.round(v * 1000) / 1000;

/** Förenkla frihandslinje: hoppa över punkter närmare än `min` px */
export const thin = (pts: Pt[], min = 2): Pt[] =>
  pts.filter((p, i) => i === 0 || i === pts.length - 1 || Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) >= min);
