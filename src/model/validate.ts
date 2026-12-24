import type { Background, MockElement, Project, Split, SplitFill } from './types';
import { REGISTRY } from '../d365/registry';
import { isIconName } from '../d365/icons';
import { isImageUrl, MAX_IMAGE_PX } from './imageUrl';
import { clampCanvas, PAGE_BG } from './project';
import { SCALES } from './scalePref';

/**
 * Strikt kontroll av projekt som läses in (öppnad fil eller autosparning).
 * Bygger ett nytt projekt av bara kända fält med rätt typer, så att en manipulerad fil
 * inte kan smuggla in något oväntat. Kastar NotProjectError om grundstrukturen är fel;
 * enskilda ogiltiga glapp och element hoppas över.
 */
export class NotProjectError extends Error {}

const DEFAULT_ACCENT = '#2266e3';
const HEX = /^#[0-9a-f]{6}$/i;
const MAX_STR = 200_000;
const MAX_POINTS = 200_000;
const MAX_ITEMS = 10_000;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const coord = (v: unknown) => (num(v) ? Math.max(-100_000, Math.min(100_000, v)) : null);
const hex = (v: unknown, fallback: string) => (typeof v === 'string' && HEX.test(v) ? v : fallback);
const shortStr = (v: unknown, max: number) => (typeof v === 'string' && v.length <= max ? v : undefined);

const background = (v: unknown): Background | null => {
  if (v === null || v === undefined) return null;
  if (!isObj(v)) throw new NotProjectError();
  if (v.kind === 'blank') {
    return { kind: 'blank', width: clampCanvas(Number(v.width)), height: clampCanvas(Number(v.height)), color: hex(v.color, PAGE_BG) };
  }
  if (v.kind !== undefined && v.kind !== 'image') throw new NotProjectError();
  const { dataUrl, width, height } = v;
  const size = (n: unknown) => num(n) && Number.isInteger(n) && n > 0 && n <= MAX_IMAGE_PX;
  if (!isImageUrl(dataUrl) || !size(width) || !size(height)) throw new NotProjectError();
  return { dataUrl, width: width as number, height: height as number };
};

const fill = (v: unknown): SplitFill => {
  if (isObj(v) && v.mode === 'color') return { mode: 'color', color: hex(v.color, PAGE_BG) };
  return isObj(v) && num(v.srcY) ? { mode: 'row', srcY: Math.max(0, Math.round(v.srcY)) } : { mode: 'row' };
};

const split = (v: unknown): Split | null => {
  if (!isObj(v) || !num(v.y) || !num(v.height) || v.y < 0 || v.height < 0) return null;
  const id = shortStr(v.id, 64);
  return id ? { id, y: Math.round(v.y), height: Math.round(Math.min(v.height, MAX_IMAGE_PX)), fill: fill(v.fill) } : null;
};

/** Komponentens egenskaper: bara text, tal, sant/falskt och tallistor (ritade linjers punkter). */
const props = (v: unknown): Obj => {
  const out: Obj = {};
  if (!isObj(v)) return out;
  for (const [k, x] of Object.entries(v)) {
    if (k.length > 64 || k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    if (k === 'icon' && !isIconName(x)) continue; // okänd ikon → komponentens standardikon
    if (typeof x === 'boolean' || num(x)) out[k] = x;
    else if (typeof x === 'string' && x.length <= MAX_STR) out[k] = x;
    else if (Array.isArray(x) && x.length <= MAX_POINTS && x.every(num)) out[k] = x;
  }
  return out;
};

const element = (v: unknown): MockElement | null => {
  if (!isObj(v)) return null;
  const id = shortStr(v.id, 64);
  const type = v.type;
  if (!id || typeof type !== 'string' || !Object.hasOwn(REGISTRY, type)) return null;
  const [x, y, w, h] = [coord(v.x), coord(v.y), coord(v.w), coord(v.h)];
  if (x === null || y === null || w === null || h === null || w <= 0 || h <= 0) return null;
  const el: MockElement = { id, type: type as MockElement['type'], x, y, w, h, props: props(v.props) };
  if (v.highlight === true) el.highlight = true;
  if (num(v.callout) && Number.isInteger(v.callout) && v.callout > 0 && v.callout < 1000) el.callout = v.callout;
  const name = shortStr(v.name, 200);
  if (name) el.name = name;
  if (v.hidden === true) el.hidden = true;
  return el;
};

export const sanitizeProject = (raw: unknown): Project => {
  if (!isObj(raw) || raw.version !== 1 || !Array.isArray(raw.splits)) throw new NotProjectError();
  const elementsRaw = raw.elements ?? [];
  if (!Array.isArray(elementsRaw) || raw.splits.length > MAX_ITEMS || elementsRaw.length > MAX_ITEMS) throw new NotProjectError();
  const theme = isObj(raw.theme) ? raw.theme : {};
  let accent = hex(theme.accent, DEFAULT_ACCENT);
  if (accent.toLowerCase() === '#0f6cbd') accent = DEFAULT_ACCENT; // gammal standard
  const bg = background(raw.background);
  // Glapp hör bara till skärmdumpar; dubbla id:n tas bort
  const uniqueIds = () => {
    const seen = new Set<string>();
    return <T extends { id: string }>(x: T | null): x is T => !!x && !seen.has(x.id) && !!seen.add(x.id);
  };
  const project: Project = {
    version: 1,
    background: bg,
    scale: num(raw.scale) && SCALES.includes(raw.scale) ? raw.scale : 1,
    theme: { accent },
    splits: bg && bg.kind !== 'blank' ? raw.splits.map(split).filter(uniqueIds()) : [],
    elements: elementsRaw.map(element).filter(uniqueIds()),
  };
  if (raw.showMarks === false) project.showMarks = false;
  return project;
};
