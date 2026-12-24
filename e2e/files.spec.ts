import { AUTOSAVE, autosaved, css, downloadOf, elements, expect, label, openImage, openProject, project, readPng, SCREENSHOT_SIZE, stage, SVG, SVG_URL, test } from './helpers';

test('export: full upplösning, bakgrund, komponent och markering', async ({ page }) => {
  await openProject(
    page,
    project({
      background: { kind: 'blank', width: 900, height: 700, color: '#ff8000' },
      elements: [
        { id: 'r', type: 'drawShape', x: 100, y: 100, w: 200, h: 100, props: { kind: 'rect', color: '#0000ff', width: 20, fill: 'none' } },
        { ...label(400), highlight: true },
      ],
    }),
  );
  await expect(elements(page)).toHaveCount(2);
  const { name, data } = await downloadOf(page, () => page.getByRole('button', { name: 'Export PNG' }).click());
  expect(name).toMatch(/^mockup_.*\.png$/);
  const png = await readPng(page, data, [[10, 10], [200, 108], [200, 150]]);
  expect([png.w, png.h]).toEqual([900, 700]);
  expect(png.colors).toEqual([[255, 128, 0], [0, 0, 255], [255, 128, 0]]);
  // Markeringens röda ram runt etiketten
  const frame = await readPng(page, data, Array.from({ length: 24 }, (_, i) => [90, 388 + i] as [number, number]));
  expect(frame.colors.some(([r, g, b]) => r > 180 && g < 80 && b < 80)).toBe(true);
});

test('export av skärmdump: bilden ligger kvar pixel för pixel', async ({ page }) => {
  await openImage(page);
  const points: [number, number][] = [[5, 5], [40, 300], [700, 900], [1400, 1700]];
  const src = await page.locator('.bg-segment img').first().getAttribute('src');
  const original = await readPng(page, Buffer.from(src!.split(',')[1], 'base64'), points);
  const { data } = await downloadOf(page, () => page.getByRole('button', { name: 'Export PNG' }).click());
  const png = await readPng(page, data, points);
  expect([png.w, png.h]).toEqual([SCREENSHOT_SIZE.w, SCREENSHOT_SIZE.h]);
  expect(png.colors).toEqual(original.colors);
});

test('kopiera bild till urklipp', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openProject(page, project({ elements: [label(50)] }));
  await page.getByRole('button', { name: 'Copy image' }).click();
  await expect(page.locator('.toast.ok')).toBeVisible();
  expect(await page.evaluate(async () => (await navigator.clipboard.read()).flatMap((i) => i.types))).toEqual(['image/png']);
});

test('spara, börja om och öppna projekt', async ({ page }) => {
  await openImage(page);
  await page.getByTestId('pal-grid').click();
  await page.getByTestId('pal-fastTab').click();
  const { name, data } = await downloadOf(page, () => page.getByRole('button', { name: 'Save project' }).click());
  expect(name).toMatch(/\.d365mock\.json$/);
  await page.getByRole('button', { name: 'New', exact: true }).click();
  await expect(page.getByTestId('blank-open')).toBeVisible();
  await openProject(page, data.toString());
  await expect(elements(page)).toHaveCount(2);
  await expect(page.locator('.bg-segment img')).toHaveCount(1);
  await expect(page.getByTestId('tb-scale')).toHaveValue('1.25');
});

test('SVG-bild görs om till PNG och överlever omladdning', async ({ page }) => {
  await openImage(page, { name: 'x.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(SVG) });
  await expect.poll(async () => String((await autosaved(page))?.background?.dataUrl).slice(0, 15)).toBe('data:image/png;');
  await page.reload();
  await expect(page.locator('.bg-segment img')).toHaveCount(1);
});

const oldSvg = project({ background: { dataUrl: SVG_URL, width: 800, height: 600 }, elements: [label(50)] });

test('äldre projektfil med SVG-bakgrund går att öppna', async ({ page }) => {
  await openProject(page, oldSvg);
  await expect(elements(page)).toHaveCount(1);
  expect(await css(page, '#stage', 'width')).toBe(800);
});

test('äldre autosparning med SVG-bakgrund räddas', async ({ page }) => {
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [AUTOSAVE, JSON.stringify(oldSvg)]);
  await page.reload();
  await expect(elements(page)).toHaveCount(1);
  await expect.poll(async () => String((await autosaved(page))?.background?.dataUrl).slice(0, 15)).toBe('data:image/png;');
});

test('oläsbar autosparning skrivs inte över förrän en ny mockup börjar', async ({ page }) => {
  const raw = '{"version":1,"splits":[],"background":{"dataUrl":"javascript:alert(1)","width":1,"height":1}}';
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [AUTOSAVE, raw]);
  await page.reload();
  await expect(page.locator('.toast')).toBeVisible();
  await page.waitForTimeout(900); // längre än autosparningens fördröjning
  expect(await page.evaluate((k) => localStorage.getItem(k), AUTOSAVE)).toBe(raw);
  await page.getByTestId('blank-open').click();
  await page.getByTestId('blank-create').click();
  await expect.poll(async () => (await autosaved(page))?.background?.kind).toBe('blank');
});

for (const [name, file] of [
  ['javascript-bakgrund', project({ background: { dataUrl: 'javascript:alert(1)', width: 10, height: 10 } })],
  ['extern bakgrund', project({ background: { dataUrl: 'https://example.org/x.png', width: 10, height: 10 } })],
  ['fel version', project({ version: 2 })],
  ['trasig JSON', '<script>alert(1)</script>'],
] as const) {
  test(`avvisar projektfil: ${name}`, async ({ page }) => {
    await openProject(page, project({ elements: [label(50)] }));
    await expect(elements(page)).toHaveCount(1);
    await openProject(page, file);
    await expect(page.locator('.toast')).toBeVisible();
    await expect(elements(page)).toHaveCount(1); // nuvarande mockup står kvar
  });
}

test('manipulerad projektfil rensas och körs aldrig som kod', async ({ page }) => {
  const evil = project({
    scale: 7,
    theme: { accent: 'red;background:url(https://example.org/x)' },
    elements: [
      { ...label(10), type: 'script' },
      { ...label(20), x: 'x' },
      label(30, { props: { text: '<img src=x onerror=alert(1)>', nested: { a: 1 } } }),
      label(30),
      { ...label(60), type: 'icon', props: { icon: 'constructor' } },
      { ...label(90), type: 'actionButton', props: { icon: 'constructor' } },
      { ...label(120), type: 'tile', props: { icon: 'constructor' } },
    ],
  });
  await openProject(page, JSON.stringify(evil).replace('"nested"', '"__proto__":{"polluted":1},"nested"'));
  await expect(elements(page)).toHaveCount(4);
  await expect(page.getByTestId('el-label')).toHaveText('<img src=x onerror=alert(1)>');
  await expect(page.getByTestId('tb-scale')).toHaveValue('1');
  expect(await stage(page).evaluate((e) => e.style.getPropertyValue('--d365-accent'))).toBe('#2266e3');
  expect(await page.evaluate(() => 'polluted' in {})).toBe(false);
});
