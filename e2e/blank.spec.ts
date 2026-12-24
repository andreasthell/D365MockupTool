import { autosaved, css, expect, insertGap, label, openProject, project, stage, test } from './helpers';

for (const [typed, width] of [[null, 1366], ['1250', 1250], ['50', 100]] as const) {
  test(`tom canvas med egen bredd ${typed ?? '(förslaget)'}`, async ({ page }) => {
    await page.getByTestId('blank-open').click();
    await page.getByTestId('blank-preset').selectOption('custom');
    if (typed) await page.getByTestId('blank-w').fill(typed);
    await page.getByTestId('blank-create').click();
    await expect(stage(page)).toBeVisible();
    expect(await css(page, '#stage', 'width')).toBe(width);
  });
}

test('bredd och höjd går att skriva in tecken för tecken', async ({ page }) => {
  await openProject(page, project());
  const w = page.getByTestId('canvas-w');
  const h = page.getByTestId('canvas-h');
  await w.selectText();
  await w.pressSequentially('1366');
  await h.selectText();
  await h.pressSequentially('1000');
  await h.press('Enter');
  await expect(w).toHaveValue('1366');
  await expect(h).toHaveValue('1000');
  await w.fill('50'); // för litet: justeras när fältet lämnas
  await expect(w).toHaveValue('50');
  await w.blur();
  await expect(w).toHaveValue('100');
  await w.fill('');
  await w.blur();
  await expect(w).toHaveValue('100');
});

for (const c of [
  { name: 'vanligt', height: 800, y: 700, newHeight: 920, newY: 820, full: false },
  { name: 'nära maxhöjd', height: 7950, y: 7900, newHeight: 8000, newY: 7950, full: false },
  { name: 'vid maxhöjd', height: 8000, y: 7900, newHeight: 8000, newY: 7900, full: true },
]) {
  test(`glapp i tom canvas, ${c.name}`, async ({ page }) => {
    await openProject(page, project({ background: { kind: 'blank', width: 600, height: c.height, color: '#ffffff' }, elements: [label(c.y)] }));
    await expect(stage(page)).toBeVisible();
    await insertGap(page, 60);
    await expect(page.locator('.toast')).toHaveCount(c.full ? 1 : 0);
    await expect.poll(async () => (await autosaved(page))?.background?.height).toBe(c.newHeight);
    expect((await autosaved(page))!.elements[0].y).toBe(c.newY);
  });
}
