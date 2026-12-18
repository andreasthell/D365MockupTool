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
