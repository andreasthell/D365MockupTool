import { isImageUrl, MAX_IMAGE_PX } from '../model/imageUrl';
import type { ImageBackground } from '../model/types';
import { loadLastScale, screenScale, toScale, type ScaleSource } from '../model/scalePref';

/**
 * Läser PNG:ens pHYs-chunk och gissar Windows-skalning (96 DPI = 100 %).
 * Skärmdumpar från Snipping Tool har ofta 120 DPI vid 125 % osv.
 */
export const detectScaleFromPng = (buf: ArrayBuffer): number | null => {
  const v = new DataView(buf);
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  if (buf.byteLength < 16 || sig.some((b, i) => v.getUint8(i) !== b)) return null;
  let o = 8;
  while (o + 8 <= buf.byteLength) {
    const len = v.getUint32(o);
    const type = String.fromCharCode(v.getUint8(o + 4), v.getUint8(o + 5), v.getUint8(o + 6), v.getUint8(o + 7));
    if (type === 'pHYs' && len >= 9) {
      const ppuX = v.getUint32(o + 8);
      const unit = v.getUint8(o + 16);
      if (unit !== 1) return null; // 1 = pixlar per meter
      const dpi = ppuX * 0.0254;
      const scale = Math.round((dpi / 96) * 4) / 4;
      return [1, 1.25, 1.5, 1.75, 2].includes(scale) ? scale : null;
    }
    if (type === 'IDAT' || type === 'IEND') return null;
    o += 12 + len;
  }
  return null;
};

const readAsDataUrl = (blob: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result as string);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });

export const loadImageElement = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('image load failed'));
    img.src = src;
  });


/** D365:s mörka topprad är 48 px hög vid 100 %. */
const D365_TOPBAR = 48;

/**
 * Mät höjden på D365:s mörka topprad (om skärmdumpen börjar med den) och räkna ut skalningen.
 * Tittar på många kolumner och tar den vanligaste höjden, så att text och ikoner i raden inte stör.
 */
export const detectScaleFromTopBar = (img: HTMLImageElement): number | null => {
  const w = img.naturalWidth;
  const h = Math.min(img.naturalHeight, 140);
  if (w < 200 || h < 40) return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  const lum = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  };
  const counts = new Map<number, number>();
  let samples = 0;
  for (let x = 4; x < w; x += 7) {
    if (lum(x, 4) > 70) continue; // ingen mörk rad här
    samples++;
    for (let y = 5; y < h; y++) {
      if (lum(x, y) > 200) {
        // ljust direkt under: kolla att det inte bara är en ikon (kräver ljust även 4 px ned)
        if (y + 4 < h && lum(x, y + 4) > 200) counts.set(y, (counts.get(y) ?? 0) + 1);
        break;
      }
    }
  }
  if (samples < 20) return null;
  const [height, n] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
  if (n < samples * 0.5) return null;
  return toScale(height / D365_TOPBAR);
};

/** D365:s inmatningsrutor och FastTabbars chevronknappar är 30 px höga (inkl. ram) vid 100 %. */
const D365_BOX = 30;

/**
 * Hitta D365-rutor i bilden (inmatningsfält i redigeringsläge, FastTabbars chevronknappar) och räkna ut
 * skalningen ur deras höjd. Letar efter rektanglar: en vågrät linje, en likadan linje 20–75 px längre ned
 * och lodräta kanter emellan. Linjer hittas som pixlar mörkare än pixlarna 2 px ovanför/nedanför, så att
 * metoden tål olika ramfärger och lätt suddiga bilder. Kräver minst två rutor och klar majoritet.
 */
export const detectScaleFromBoxes = (img: HTMLImageElement): number | null => {
  const w = img.naturalWidth;
  const h = Math.min(img.naturalHeight, 4000);
  if (w < 60 || h < 40) return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, w, h, 0, 0, w, h);
  const d = ctx.getImageData(0, 0, w, h).data;
  const L = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8;
  const D = 22;
  const hline = (x: number, y: number) => {
    const v = L[y * w + x];
    return v + D <= L[(y - 2) * w + x] && v + D <= L[(y + 2) * w + x];
  };
  const vline = (x: number, y: number) => {
    if (x < 2 || x >= w - 2) return false;
    const v = L[y * w + x];
    return v + D <= L[y * w + x - 2] && v + D <= L[y * w + x + 2];
  };
  // Vågräta linjestycken (minst 14 px) per rad
  const runs: [number, number][][] = new Array(h);
  for (let y = 2; y < h - 2; y++) {
    let row: [number, number][] | undefined;
    for (let x = 0; x < w; ) {
      if (!hline(x, y)) {
        x++;
        continue;
      }
      const x0 = x;
      while (x < w && hline(x, y)) x++;
      if (x - x0 >= 14) (row ??= []).push([x0, x - x0]);
    }
    if (row) runs[y] = row;
  }
  const side = (x0: number, x1: number, yTop: number, dy: number) => {
    let n = 0;
    for (let y = yTop + 3; y < yTop + dy - 2; y++) {
      for (let x = x0; x <= x1; x++) {
        if (vline(x, y)) {
          n++;
          break;
        }
      }
    }
    return n >= (dy - 5) * 0.8;
  };
  const votes = new Map<number, number>();
  let total = 0;
  for (let y = 2; y < h - 2; y++) {
    const row = runs[y];
    if (!row) continue;
    for (const [x0, len] of row) {
      search: for (let dy = 20; dy < 75 && y + dy < h - 2; dy++) {
        const below = runs[y + dy];
        if (!below) continue;
        for (const [x1, len1] of below) {
          if (Math.abs(x1 - x0) > 2 || Math.abs(len1 - len) > 4) continue;
          if (!side(x0 - 4, x0 + 1, y, dy) || !side(x0 + len - 2, x0 + len + 3, y, dy)) continue;
          const ratio = (dy + 1) / D365_BOX; // rutans höjd inkl. ramar
          const s = toScale(ratio);
          if (s && Math.abs(ratio - s) <= 0.045) {
            votes.set(s, (votes.get(s) ?? 0) + 1);
            total++;
          }
          break search;
        }
      }
    }
  }
  const [best, n] = [...votes.entries()].sort((a, b) => b[1] - a[1])[0] ?? [0, 0];
  return n >= 2 && n >= total * 0.7 ? best : null;
};

/** Bakgrund i ett format som går att spara och öppna igen. Andra format (SVG, AVIF …) görs om till PNG. */
const toBackground = (url: string, img: HTMLImageElement): ImageBackground => {
  const { naturalWidth: width, naturalHeight: height } = img;
  if (!width || !height || width > MAX_IMAGE_PX || height > MAX_IMAGE_PX) throw new Error('image size');
  if (isImageUrl(url)) return { dataUrl: url, width, height };
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  c.getContext('2d')?.drawImage(img, 0, 0);
  const dataUrl = c.toDataURL('image/png');
  if (!isImageUrl(dataUrl)) throw new Error('image encoding'); // för stor för webbläsarens canvas
  return { dataUrl, width, height };
};

/**
 * Äldre projekt kan ha en bakgrund i ett format som inte längre godtas. Gör om den till PNG före
 * kontrollen i validate.ts. Allt annat lämnas orört, så att kontrollen avgör.
 */
export const convertOldBackground = async (raw: unknown): Promise<unknown> => {
  const bg = (raw as { background?: { dataUrl?: unknown } } | null)?.background;
  const url = bg?.dataUrl;
  if (typeof url !== 'string' || !url.startsWith('data:image/') || isImageUrl(url)) return raw;
  try {
    return { ...(raw as object), background: toBackground(url, await loadImageElement(url)) };
  } catch {
    return raw;
  }
};

/**
 * Läs en bildfil/klippbordsbild till bakgrund + skalning:
 * bildens DPI → D365-topprad → D365-rutor i bilden → senast använda skalning → skärmens skalning.
 */
export const readImageBlob = async (
  blob: Blob,
): Promise<{ background: ImageBackground; scale: number; source: ScaleSource }> => {
  const [url, buf] = await Promise.all([readAsDataUrl(blob), blob.arrayBuffer()]);
  const img = await loadImageElement(url);
  const background = toBackground(url, img);
  const dpi = detectScaleFromPng(buf);
  if (dpi) return { background, scale: dpi, source: 'dpi' };
  const bar = detectScaleFromTopBar(img);
  if (bar) return { background, scale: bar, source: 'topbar' };
  const boxes = detectScaleFromBoxes(img);
  if (boxes) return { background, scale: boxes, source: 'elements' };
  const last = loadLastScale();
  if (last) return { background, scale: last, source: 'last' };
  // Skärmdump tagen på samma skärm: webbläsarens pixelkvot = Windows-skalning (vid 100 % webbläsarzoom)
  return { background, scale: screenScale(), source: 'screen' };
};

/** Vanligaste färgen i en bildrad – standardfärg för enfärgade glapp. */
export const sampleRowColor = (img: HTMLImageElement, y: number): string => {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = 1;
  const ctx = c.getContext('2d');
  if (!ctx) return '#faf9f8';
  ctx.drawImage(img, 0, Math.max(0, y - 1), img.naturalWidth, 1, 0, 0, img.naturalWidth, 1);
  const d = ctx.getImageData(0, 0, c.width, 1).data;
  const counts = new Map<string, number>();
  for (let i = 0; i < d.length; i += 4) {
    const hex = '#' + [d[i], d[i + 1], d[i + 2]].map((n) => n.toString(16).padStart(2, '0')).join('');
    counts.set(hex, (counts.get(hex) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '#faf9f8';
};

/**
 * Hitta närmaste "lugna" bildrad runt snittet (få skarpa färgövergångar = ingen text),
 * så att ett utsträckt glapp inte blir randigt när snittet går genom text.
 */
export const findQuietRow = (img: HTMLImageElement, y: number, range = 60): number => {
  const w = img.naturalWidth;
  const top = Math.max(0, y - range);
  const bottom = Math.min(img.naturalHeight - 1, y + range);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = bottom - top + 1;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return Math.max(0, y - 1);
  ctx.drawImage(img, 0, top, w, c.height, 0, 0, w, c.height);
  const d = ctx.getImageData(0, 0, w, c.height).data;
  const busy = (row: number) => {
    let n = 0;
    const o = (row - top) * w * 4;
    for (let x = 1; x < w; x++) {
      const i = o + x * 4;
      if (Math.abs(d[i] - d[i - 4]) + Math.abs(d[i + 1] - d[i - 3]) + Math.abs(d[i + 2] - d[i - 2]) > 48) n++;
    }
    return n;
  };
  // Kandidater i ordning efter avstånd från snittet: y-1, y, y-2, y+1, ...
  const cands: number[] = [];
  for (let k = 0; k <= range; k++) {
    if (y - 1 - k >= top) cands.push(y - 1 - k);
    if (y + k <= bottom && k > 0) cands.push(y + k);
  }
  const scores = cands.map((r) => [r, busy(r)] as const);
  const min = Math.min(...scores.map((s) => s[1]));
  return scores.find((s) => s[1] <= min + 2)![0];
};
