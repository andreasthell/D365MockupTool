import { toBlob } from 'html-to-image';

/**
 * Rendera canvasen (bakgrund, glapp, komponenter, markeringar) till PNG i full upplösning
 * – en bildpixel blir en pixel, oavsett zoom. Markering, handtag och hjälplinjer döljs.
 * Allt sker i webbläsaren; inget skickas någonstans.
 */
export async function renderPng(stage: HTMLElement, width: number, height: number): Promise<Blob> {
  stage.classList.add('exporting');
  try {
    const blob = await toBlob(stage, {
      width,
      height,
      pixelRatio: 1,
      cacheBust: false,
      style: { transform: 'none', boxShadow: 'none' },
      filter: (n) => !(n instanceof HTMLElement && (n.classList.contains('handle') || n.classList.contains('split-guide') || n.classList.contains('split-handle'))),
    });
    if (!blob) throw new Error('Exporten gav ingen bild');
    return blob;
  } finally {
    stage.classList.remove('exporting');
  }
}

export const download = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** Kopiera PNG till urklipp (för att klistra in direkt i Word/FDD). */
export async function copyPng(blob: Blob) {
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
}

const pad = (n: number) => String(n).padStart(2, '0');
export const stamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
};
