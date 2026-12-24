import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test as base, type Page } from '@playwright/test';

export const AUTOSAVE = 'd365mock.project.v1';
export const SCREENSHOT = fileURLToPath(new URL('../docs/reference/procurement-params_rfq-fields_125.png', import.meta.url));
export const SCREENSHOT_SIZE = { w: 1426, h: 1737 };
export const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="#eee"/></svg>';
export const SVG_URL = 'data:image/svg+xml;base64,' + Buffer.from(SVG).toString('base64');

/**
 * Varje test faller också på: ohanterade fel, fel i konsolen (dit räknas CSP-blockeringar) och anrop till
 * andra värdar. Ett test som väntar sig fel sätter `allowErrors`.
 */
export const test = base.extend<{ allowErrors: boolean }>({
  allowErrors: [false, { option: true }],
  page: async ({ page, allowErrors, baseURL }, use) => {
    const problems: string[] = [];
    const host = new URL(baseURL!).host;
    page.on('pageerror', (e) => problems.push('pageerror: ' + e.message));
    page.on('console', (m) => m.type() === 'error' && problems.push('console: ' + m.text()));
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (!['data:', 'blob:'].includes(u.protocol) && u.host !== host) problems.push('external: ' + r.url());
    });
    page.on('dialog', (d) => void d.accept());
    await page.goto('./');
    await use(page);
    if (!allowErrors) expect(problems).toEqual([]);
  },
});
export { expect };

type Obj = Record<string, unknown>;
export const project = (o: Obj = {}) => ({
  version: 1,
  scale: 1,
  theme: { accent: '#2266e3' },
  splits: [],
  elements: [] as Obj[],
  background: { kind: 'blank', width: 1200, height: 800, color: '#ffffff' } as Obj,
  ...o,
});
export const label = (y: number, o: Obj = {}) => ({ id: 'l' + y, type: 'label', x: 40, y, w: 100, h: 20, props: { text: 'Text ' + y }, ...o });

export const openProject = (page: Page, p: unknown) =>
  page.getByTestId('project-input').setInputFiles({
    name: 'test.d365mock.json',
    mimeType: 'application/json',
    buffer: Buffer.from(typeof p === 'string' ? p : JSON.stringify(p)),
  });

export const openImage = async (page: Page, file: string | { name: string; mimeType: string; buffer: Buffer } = SCREENSHOT) => {
  await page.getByTestId('file-input').setInputFiles(file);
  await expect(page.locator('.bg-segment img').first()).toBeVisible();
};

export const stage = (page: Page) => page.getByTestId('stage');
export const elements = (page: Page) => stage(page).locator('.el');
export const css = (page: Page, sel: string, prop: 'top' | 'left' | 'height' | 'width') =>
  page.locator(sel).first().evaluate((e, k) => parseFloat((e as HTMLElement).style[k]), prop);

type Saved = { scale: number; background: Obj | null; elements: (Obj & { x: number; y: number; props: Obj })[]; splits: Obj[] };
export const autosaved = (page: Page): Promise<Saved | null> =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), AUTOSAVE);

/** Infoga ett glapp med tangenten G och ett klick i canvasen. */
export const insertGap = async (page: Page, y: number) => {
  const button = page.getByRole('button', { name: 'Insert gap' });
  // Kortkommandot kopplas in strax efter att projektet visats – försök tills verktyget är valt
  await expect(async () => {
    await page.keyboard.press('g');
    await expect(button).toHaveClass('active', { timeout: 300 });
  }).toPass();
  await stage(page).click({ position: { x: 200, y } });
  await expect(button).not.toHaveClass('active');
};

/** Ladda ned via `click` och returnera filens innehåll. */
export const downloadOf = async (page: Page, click: () => Promise<void>) => {
  const [d] = await Promise.all([page.waitForEvent('download'), click()]);
  return { name: d.suggestedFilename(), data: readFileSync(await d.path()) };
};

/** Storlek och färg i valda punkter i en PNG. */
export const readPng = (page: Page, png: Buffer, points: [number, number][]) =>
  page.evaluate(
    async ({ url, points }) => {
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      return { w: c.width, h: c.height, colors: points.map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data].slice(0, 3)) };
    },
    { url: 'data:image/png;base64,' + png.toString('base64'), points },
  );
