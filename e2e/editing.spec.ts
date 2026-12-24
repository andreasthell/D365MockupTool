import { readFileSync } from 'node:fs';
import { autosaved, css, elements, expect, insertGap, label, openImage, openProject, project, SCREENSHOT, SCREENSHOT_SIZE, stage, SVG, test } from './helpers';

test('klistra in skärmdump: bakgrund och skalning', async ({ page }) => {
  await page.evaluate((b64) => {
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    const dt = new DataTransfer();
    dt.items.add(new File([bytes], 'x.png', { type: 'image/png' }));
    document.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
  }, readFileSync(SCREENSHOT).toString('base64'));
  await expect(page.locator('.bg-segment img')).toHaveCount(1);
  expect(await css(page, '#stage', 'width')).toBe(SCREENSHOT_SIZE.w);
  await expect(page.getByTestId('tb-scale')).toHaveValue('1.25');
  await expect(page.getByTestId('scale-notice')).toHaveCount(0);
});

test('glapp i skärmdump flyttar ned element, går att ångra och göra om', async ({ page }) => {
  await openImage(page);
  await page.getByTestId('pal-field').click();
  const before = await css(page, '.el', 'top');
  await page.keyboard.press('Escape');
  await insertGap(page, 60);
  await expect(page.getByTestId('split-gap')).toHaveCount(1);
  expect(await css(page, '.el', 'top')).toBe(before + 120);
  expect(await css(page, '#stage', 'height')).toBe(SCREENSHOT_SIZE.h + 120);
  await page.keyboard.press('Control+z');
  await expect(page.getByTestId('split-gap')).toHaveCount(0);
  expect(await css(page, '.el', 'top')).toBe(before);
  await page.keyboard.press('Control+y');
  await expect(page.getByTestId('split-gap')).toHaveCount(1);
});

test('dra in komponent från paletten: fäster mot andra, flyttas och tas bort', async ({ page }) => {
  await openProject(page, project({ elements: [label(200, { x: 203, w: 200, h: 40 })] }));
  await expect(elements(page)).toHaveCount(1);
  const zoom = await stage(page).evaluate((e) => e.getBoundingClientRect().width / (e as HTMLElement).offsetWidth);
  const box = (await stage(page).boundingBox())!;
  const from = (await page.getByTestId('pal-field').boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 300 * zoom, box.y + 400 * zoom, { steps: 8 });
  const preview = page.getByTestId('drop-preview');
  await expect(preview).toBeVisible();
  // Lägg vänsterkanten 2 px från den befintliga komponentens (x = 203) → ska fästa mot den
  const left = (await preview.boundingBox())!.x;
  await page.mouse.move(box.x + 300 * zoom + (box.x + 205 * zoom - left), box.y + 400 * zoom, { steps: 4 });
  await page.mouse.up();
  await expect(elements(page)).toHaveCount(2);
  const field = page.getByTestId('el-field');
  expect(await field.evaluate((e) => parseFloat((e as HTMLElement).style.left))).toBe(203);

  const top = await css(page, '[data-testid=el-field]', 'top');
  await page.keyboard.press('ArrowDown');
  expect(await css(page, '[data-testid=el-field]', 'top')).toBe(top + 4);
  const b = (await field.boundingBox())!;
  await page.mouse.move(b.x + 10, b.y + 8);
  await page.mouse.down();
  await page.mouse.move(b.x + 10, b.y + 108, { steps: 6 });
  await page.mouse.up();
  expect(await css(page, '[data-testid=el-field]', 'top')).toBeGreaterThan(top + 50);
  await page.keyboard.press('Delete');
  await expect(elements(page)).toHaveCount(1);
});

test('alla komponenter i paletten går att lägga till och överlever omladdning', async ({ page }) => {
  await openProject(page, project());
  await expect(stage(page)).toBeVisible();
  const ids = await page.locator('.palette [data-testid^="pal-"]:not([data-testid^="pal-icon"], [aria-expanded])').evaluateAll((n) => n.map((e) => (e as HTMLElement).dataset.testid!));
  expect(ids.length).toBeGreaterThan(10);
  for (const id of [...ids, 'pal-icon-filter']) await page.getByTestId(id).click();
  await expect(elements(page)).toHaveCount(ids.length + 1);
  await expect.poll(async () => (await autosaved(page))?.elements.length).toBe(ids.length + 1);
  await page.reload();
  await expect(elements(page)).toHaveCount(ids.length + 1);
});

test('menytext: känd ikon visas, okänd visas som text', async ({ page }) => {
  await openProject(page, project({ elements: [{ ...label(10), type: 'navPane', w: 220, h: 200, props: {} }] }));
  await elements(page).click();
  await page.locator('.properties textarea').first().fill('[constructor] Aaa\n[home] Bbb');
  await expect(elements(page)).toContainText('[constructor] Aaa');
  await expect(elements(page)).toContainText('Bbb');
  await expect(elements(page)).not.toContainText('[home]');
});

test('ritverktyg: penna och rektangel', async ({ page }) => {
  await openProject(page, project());
  await page.getByTestId('toggle-draw').click();
  const box = (await stage(page).boundingBox())!;
  for (const tool of ['draw-pen', 'draw-rect']) {
    await page.getByTestId(tool).click();
    const y = box.y + (tool === 'draw-pen' ? 250 : 400);
    await page.mouse.move(box.x + 100, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 160, y + 40, { steps: 5 });
    await page.mouse.move(box.x + 220, y + 10, { steps: 5 });
    await page.mouse.up();
  }
  await expect(page.getByTestId('el-drawShape')).toHaveCount(2);
  await expect.poll(async () => (await autosaved(page))?.elements.length).toBe(2);
  const pen = (await autosaved(page))!.elements.find((e) => e.props.kind === 'pen')!;
  expect((pen.props.points as number[]).length).toBeGreaterThan(4);
});

test('skalningens källa följer med vid ångra', async ({ page }) => {
  const notice = page.getByTestId('scale-notice');
  const scale = page.getByTestId('tb-scale');
  await openImage(page); // avläst ur bilden
  await expect(notice).toHaveCount(0);
  // En bild som inte avslöjar sin skalning → gissning som ska bekräftas
  await page.getByTestId('file-input').setInputFiles({ name: 'plain.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(SVG) });
  await expect(notice).toHaveCount(1);
  await page.keyboard.press('Control+z');
  await expect(notice).toHaveCount(0);
  await page.keyboard.press('Control+y');
  await expect(notice).toHaveCount(1);
  await scale.selectOption('1.5');
  await expect(notice).toHaveCount(0);
  await scale.blur();
  await page.keyboard.press('Control+z');
  await expect(scale).toHaveValue('1.25');
  await expect(notice).toHaveCount(1);
  await page.getByTestId('scale-ok').click();
  await expect(notice).toHaveCount(0);
});
