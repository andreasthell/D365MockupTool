import type { ElementType, MockElement, Project } from './types';
import { newId } from './project';
import { REGISTRY } from '../d365/registry';

export const GRID = 4;
export const snap = (v: number) => Math.round(v / GRID) * GRID;

export const createElement = (p: Project, type: ElementType, x: number, y: number): MockElement => {
  const def = REGISTRY[type];
  return {
    id: newId(),
    type,
    x: Math.max(0, snap(x)),
    y: Math.max(0, snap(y)),
    w: snap(def.size.w * p.scale),
    h: Math.max(GRID, snap(def.size.h * p.scale)),
    props: { ...def.defaults },
  };
};

export const addElement = (p: Project, e: MockElement): Project => ({ ...p, elements: [...p.elements, e] });

export const updateElement = (p: Project, id: string, patch: Partial<MockElement>): Project => ({
  ...p,
  elements: p.elements.map((e) => (e.id === id ? { ...e, ...patch } : e)),
});

export const setElementProp = (p: Project, id: string, key: string, value: unknown): Project => ({
  ...p,
  elements: p.elements.map((e) => (e.id === id ? { ...e, props: { ...e.props, [key]: value } } : e)),
});

export const removeElement = (p: Project, id: string): Project => ({ ...p, elements: p.elements.filter((e) => e.id !== id) });

export const duplicateElement = (p: Project, id: string): [Project, MockElement | null] => {
  const src = p.elements.find((e) => e.id === id);
  if (!src) return [p, null];
  const copy: MockElement = { ...src, id: newId(), x: src.x + GRID * 4, y: src.y + GRID * 4, props: { ...src.props } };
  return [addElement(p, copy), copy];
};

/** Flytta element först (överst) eller sist (underst) i ritordningen. */
export const reorderElement = (p: Project, id: string, where: 'front' | 'back'): Project => {
  const e = p.elements.find((x) => x.id === id);
  if (!e) return p;
  const rest = p.elements.filter((x) => x.id !== id);
  return { ...p, elements: where === 'front' ? [...rest, e] : [e, ...rest] };
};

/** Flytta element ett steg framåt (+1) eller bakåt (−1) i ritordningen. */
export const moveElement = (p: Project, id: string, dir: 1 | -1): Project => {
  const i = p.elements.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= p.elements.length) return p;
  const els = [...p.elements];
  [els[i], els[j]] = [els[j], els[i]];
  return { ...p, elements: els };
};

/** Ändra flera element i ett steg (gruppflytt). */
export const updateElements = (p: Project, patches: Record<string, Partial<MockElement>>): Project => ({
  ...p,
  elements: p.elements.map((e) => (patches[e.id] ? { ...e, ...patches[e.id] } : e)),
});

export const removeElements = (p: Project, ids: string[]): Project => ({ ...p, elements: p.elements.filter((e) => !ids.includes(e.id)) });

/** Duplicera flera element; kopiorna hamnar överst och förskjuts 16 px. */
export const duplicateElements = (p: Project, ids: string[]): [Project, string[]] => {
  const copies = p.elements
    .filter((e) => ids.includes(e.id))
    .map((src) => ({ ...src, id: newId(), x: src.x + GRID * 4, y: src.y + GRID * 4, props: { ...src.props } }));
  return [{ ...p, elements: [...p.elements, ...copies] }, copies.map((c) => c.id)];
};

export type Align = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom' | 'hdist' | 'vdist';

/** Justera eller fördela flera element mot deras gemensamma omslutande ruta. */
export const alignElements = (p: Project, ids: string[], how: Align): Project => {
  const els = p.elements.filter((e) => ids.includes(e.id));
  if (els.length < 2) return p;
  const x0 = Math.min(...els.map((e) => e.x));
  const y0 = Math.min(...els.map((e) => e.y));
  const x1 = Math.max(...els.map((e) => e.x + e.w));
  const y1 = Math.max(...els.map((e) => e.y + e.h));
  const patches: Record<string, Partial<MockElement>> = {};
  const r = Math.round;
  if (how === 'hdist' || how === 'vdist') {
    // Lika stora mellanrum mellan elementen, ytterpositionerna står kvar
    const horiz = how === 'hdist';
    const sorted = [...els].sort((a, b) => (horiz ? a.x - b.x : a.y - b.y));
    const total = sorted.reduce((s, e) => s + (horiz ? e.w : e.h), 0);
    const gap = ((horiz ? x1 - x0 : y1 - y0) - total) / (sorted.length - 1);
    let pos = horiz ? x0 : y0;
    for (const e of sorted) {
      patches[e.id] = horiz ? { x: r(pos) } : { y: r(pos) };
      pos += (horiz ? e.w : e.h) + gap;
    }
  } else {
    for (const e of els) {
      patches[e.id] =
        how === 'left' ? { x: x0 }
        : how === 'right' ? { x: x1 - e.w }
        : how === 'hcenter' ? { x: r((x0 + x1) / 2 - e.w / 2) }
        : how === 'top' ? { y: y0 }
        : how === 'bottom' ? { y: y1 - e.h }
        : { y: r((y0 + y1) / 2 - e.h / 2) };
    }
  }
  return updateElements(p, patches);
};
