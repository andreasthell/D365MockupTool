import { autosaved, downloadOf, elements, expect, label, openProject, project, test } from './helpers';

test('språk: engelska som standard, byte till svenska sparas', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Export PNG' })).toBeVisible();
  await page.getByTestId('lang').click();
  await page.getByTestId('lang-sv').click();
  await expect(page.getByRole('button', { name: 'Exportera PNG' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Exportera PNG' })).toBeVisible();
});

for (const locale of ['sv-SE', 'en-US']) {
  test.describe(`verktygsfältet på ${locale}`, () => {
    test.use({ locale });
    test('ryms på en rad från 1280 px', async ({ page }) => {
      await openProject(page, project());
      await expect(page.getByTestId('stage')).toBeVisible();
      for (const width of [1280, 1339, 1340, 1366, 1399, 1400, 1440, 1519, 1520, 1600, 1679, 1680, 1920]) {
        await page.setViewportSize({ width, height: 800 });
        const bar = await page.locator('.toolbar').evaluate((e) => ({
          overflow: e.scrollWidth - e.clientWidth,
          tallest: Math.max(...[...e.children].map((c) => (c as HTMLElement).offsetHeight)),
        }));
        expect(bar, `${width} px`).toEqual({ overflow: 0, tallest: expect.any(Number) });
        expect(bar.tallest, `${width} px`).toBeLessThanOrEqual(44);
      }
    });
  });
}

test('sidan har en CSP som blockerar externa anrop', async ({ page }) => {
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(csp).toContain("script-src 'self';");
  expect(csp).toContain("connect-src 'self' data: blob:;");
});

test('licenstexterna följer med sidan', async ({ page }) => {
  const res = await page.request.get('./licenses.txt');
  expect(res.ok()).toBe(true);
  const text = await res.text();
  for (const s of ['MIT License', 'SIL OPEN FONT LICENSE', 'html-to-image', 'react-dom']) expect(text).toContain(s);
});

test('demosidan spelar upp filmen', async ({ page }) => {
  await page.goto('./demo/');
  await expect(page.locator('a.try')).toHaveText('Try it yourself');
  await expect.poll(() => page.locator('video').evaluate((v: HTMLVideoElement) => v.readyState >= 2 && !v.paused)).toBe(true);
});

test.describe('felsida', () => {
  test.use({ allowErrors: true });

  // Framkalla ett fel i renderingen: textrutor (menyernas egenskaper) går inte att skapa
  test.beforeEach(async ({ page }) => {
    await openProject(page, project({ elements: [label(50)] }));
    await expect(elements(page)).toHaveCount(1);
    await page.evaluate(() => {
      const create = document.createElement.bind(document);
      document.createElement = ((tag: string, o?: ElementCreationOptions) => {
        if (tag === 'textarea') throw new Error('test');
        return create(tag, o);
      }) as typeof document.createElement;
    });
    // Ändring precis före kraschen: hinner inte autosparas av sig själv
    await page.getByTestId('pal-checkbox').click();
    await page.getByTestId('pal-navPane').click();
    await expect(page.getByTestId('error-page')).toBeVisible();
  });

  test('sparar projektfilen med det som fungerade före felet', async ({ page }) => {
    const { name, data } = await downloadOf(page, () => page.getByTestId('error-save').click());
    expect(name).toMatch(/\.d365mock\.json$/);
    expect(JSON.parse(data.toString()).elements).toHaveLength(2);
  });

  test('laddar om till senast fungerande mockup', async ({ page }) => {
    await page.getByTestId('error-reload').click();
    await expect(elements(page)).toHaveCount(2);
  });

  test('börjar om från tom startskärm', async ({ page }) => {
    await page.getByTestId('error-restart').click();
    await expect(page.getByTestId('blank-open')).toBeVisible();
    expect((await autosaved(page))?.background ?? null).toBeNull();
  });
});
