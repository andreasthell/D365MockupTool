/*
 * Spelar in demo-animationen: glapp → ny FastTab → grid med egna värden → markering.
 *
 *   npm run build
 *   node scripts/demo/record.cjs
 *
 * Kräver Playwright (require('playwright')) och ffmpeg. Startar själv `vite preview`
 * och skriver docs/demo.gif (README), public/demo.mp4 (startskärmen och demo/-sidan)
 * och public/demo-poster.png (stillbild för länkförhandsvisning).
 * Bakgrunden är ett utsnitt av en USMF-referensbild – använd aldrig kunddata här.
 */
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const PORT = 4179;
const URL = `http://localhost:${PORT}/D365MockupTool/`;
const W = 1440;
const H = 810;
const BG = path.join(__dirname, 'background.png');
const OUT_GIF = path.join(ROOT, 'docs/demo.gif');
const OUT_MP4 = path.join(ROOT, 'public/demo.mp4');
const OUT_POSTER = path.join(ROOT, 'public/demo-poster.png');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Synlig muspekare (Playwright ritar ingen) med klick-puls. */
const CURSOR = () => {
  const install = () => {
    const c = document.createElement('div');
    c.id = '__demo_cursor';
    c.innerHTML =
      '<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 2 L2 21 L7 16.5 L10.5 24 L13.5 22.6 L10 15.4 L16.5 15.4 Z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    Object.assign(c.style, { position: 'fixed', left: '0', top: '0', zIndex: 2147483647, pointerEvents: 'none', transform: 'translate(-2px,-2px)', transition: 'none' });
    const ring = document.createElement('div');
    Object.assign(ring.style, { position: 'fixed', width: '26px', height: '26px', margin: '-13px 0 0 -13px', borderRadius: '50%', background: 'rgba(15,108,189,.35)', zIndex: 2147483646, pointerEvents: 'none', opacity: '0', transition: 'opacity .25s, transform .25s' });
    document.body.append(ring, c);
    const pos = (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; };
    window.addEventListener('pointermove', pos, true);
    window.addEventListener('pointerdown', (e) => { pos(e); ring.style.opacity = '1'; ring.style.transform = 'scale(1)'; }, true);
    window.addEventListener('pointerup', () => { ring.style.opacity = '0'; ring.style.transform = 'scale(1.6)'; }, true);
  };
  if (document.body) install();
  else document.addEventListener('DOMContentLoaded', install);
};

async function main() {
  const vite = path.join(ROOT, 'node_modules/vite/bin/vite.js');
  const server = spawn(process.execPath, [vite, 'preview', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore' });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'd365demo-'));
  try {
    for (let i = 0; i < 50; i++) {
      try { if ((await fetch(URL)).ok) break; } catch { /* väntar */ }
      await sleep(200);
    }
    const browser = await chromium.launch();
    const ctx = await browser.newContext({
      viewport: { width: W, height: H },
      locale: 'en-US',
      recordVideo: { dir: tmp, size: { width: W, height: H } },
    });
    await ctx.addInitScript(() => {
      try { localStorage.setItem('d365mock.lang', 'en'); } catch { /* ignorera */ }
    });
    await ctx.addInitScript(CURSOR);
    const p = await ctx.newPage();
    const t0 = Date.now();
    await p.goto(URL);
    await p.evaluate(() => { localStorage.clear(); localStorage.setItem('d365mock.lang', 'en'); });
    await p.reload();
    // Startskärmens egen demo ska inte synas i inspelningen
    await p.addStyleTag({ content: '.placeholder video { display: none !important; }' });

    const mouse = p.mouse;
    let cur = { x: W / 2, y: H / 2 };
    const move = async (x, y, ms = 600) => {
      const steps = Math.max(8, Math.round(ms / 16));
      await mouse.move(x, y, { steps });
      cur = { x, y };
    };
    const center = async (loc) => {
      const b = await loc.boundingBox();
      return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };
    const click = async (loc, ms) => {
      const c = await center(loc);
      await move(c.x, c.y, ms);
      await sleep(120);
      await mouse.down(); await sleep(80); await mouse.up();
    };
    const drag = async (from, to, ms = 900) => {
      await move(from.x, from.y);
      await sleep(150);
      await mouse.down();
      await move(to.x, to.y, ms);
      await sleep(250);
      await mouse.up();
    };
    const type = async (loc, text) => {
      await click(loc, 450);
      await loc.selectText().catch(() => {});
      await p.keyboard.press('Control+a');
      await p.keyboard.type(text, { delay: 18 });
    };

    // 1. Skärmdump in (motsvarar Ctrl+V); bilden är tagen vid 125 % skalning
    await p.locator('[data-testid=file-input]').setInputFiles(BG);
    await p.waitForSelector('[data-testid=stage]');
    await p.locator('.properties select').first().selectOption('1.25');
    await p.getByRole('button', { name: 'Fit' }).click();
    await move(W / 2, H / 2, 10);
    await sleep(300);
    const tStart = Date.now() - t0;
    await sleep(1000);

    const stage = p.locator('[data-testid=stage]');
    const zoom = async () => {
      const b = await stage.boundingBox();
      const w = await stage.evaluate((e) => e.offsetWidth);
      return { b, k: b.width / w };
    };
    const at = async (ix, iy) => {
      const { b, k } = await zoom();
      return { x: b.x + ix * k, y: b.y + iy * k };
    };

    // 2. Infoga utrymme mellan Purchase och Promote
    await click(p.getByRole('button', { name: /Insert gap/ }));
    await sleep(300);
    const gapAt = await at(700, 76);
    await move(gapAt.x, gapAt.y, 700);
    await sleep(400);
    await mouse.down(); await sleep(80); await mouse.up();
    await sleep(700);
    await p.keyboard.press('Escape');
    // Dra glappet större
    const handle = p.locator('[data-testid=split-handle]');
    const h0 = await center(handle);
    const target = await at(700, 76 + 290);
    await drag(h0, { x: h0.x, y: target.y }, 900);
    await sleep(600);

    // 3. Ny FastTab
    const ft = await center(p.getByTestId('pal-fastTab'));
    await drag(ft, await at(31 + 376, 84 + 28), 1100);
    await sleep(400);
    const ftEl = p.locator('[data-testid=el-fastTab]');
    // Bredda till kortets bredd
    const e = await center(ftEl.locator('.handle.h-e'));
    const right = await at(1268, 0);
    await drag(e, { x: right.x, y: e.y }, 700);
    await type(p.locator('[data-prop=title]'), 'Compliance');
    await type(p.locator('[data-prop=summary]'), 'RoHS | REACH');
    await click(p.locator('[data-prop=expanded]'), 450);
    await sleep(300);
    // Expanderad FastTab: dra ned underkanten så att den rymmer innehållet
    const s0 = await center(ftEl.locator('.handle.h-s'));
    const bottom = await at(0, 76 + 282);
    await drag(s0, { x: s0.x, y: bottom.y }, 700);
    await sleep(300);

    // 4. Grid i FastTaben
    const gr = await center(p.getByTestId('pal-grid'));
    const ftBox = await ftEl.boundingBox();
    const { k } = await zoom();
    await drag(gr, { x: ftBox.x + 16 * k + 376 * k, y: ftBox.y + 64 * k + 88 * k }, 1100);
    await sleep(300);
    const grEl = p.locator('[data-testid=el-grid]');
    const ge = await center(grEl.locator('.handle.h-e'));
    const gRight = await at(1268 - 16, 0);
    await drag(ge, { x: gRight.x, y: ge.y }, 600);
    await type(p.locator('[data-prop=columns]'), 'Regulation\nStatus\nValid from\nCertificate');
    await type(p.locator('[data-prop=rows]'), 'RoHS | Compliant | 1/1/2026 | C-0042\nREACH | Compliant | 3/1/2026 | C-0057\nWEEE | Pending | 7/1/2026 | ');
    await sleep(400);

    // 5. Markera det nya (röd ram + callout)
    await click(p.locator('[data-testid=mark-highlight]'), 500);
    await click(p.locator('[data-testid=mark-next]'), 400);
    await sleep(300);
    // Avmarkera och visa resultatet
    const empty = await at(1200, 20);
    await move(empty.x, empty.y, 600);
    await p.keyboard.press('Escape');
    await p.keyboard.press('Escape');
    await sleep(800);
    await click(p.getByRole('button', { name: /Export PNG/ }), 700);
    await sleep(2200);
    const tEnd = Date.now() - t0;

    const video = p.video();
    await ctx.close();
    await browser.close();
    const webm = await video.path();

    const ss = (tStart / 1000).toFixed(2);
    const dur = ((tEnd - tStart) / 1000).toFixed(2);
    // MP4 för startskärmen (liten, skarp)
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ss, '-t', dur, '-i', webm,
      '-vf', 'fps=24,scale=1200:-2:flags=lanczos', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26',
      '-preset', 'slow', '-movflags', '+faststart', '-an', OUT_MP4]);
    // GIF för README
    const pal = path.join(tmp, 'pal.png');
    const vf = 'fps=7,scale=900:-1:flags=lanczos';
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ss, '-t', dur, '-i', webm, '-vf', `${vf},palettegen=max_colors=96:stats_mode=diff`, pal]);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', ss, '-t', dur, '-i', webm, '-i', pal,
      '-lavfi', `${vf}[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle`, OUT_GIF]);
    // Stillbild (sista rutan) för demosidans förhandsvisning och länkförhandsvisningar
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-sseof', '-0.5', '-i', OUT_MP4, '-frames:v', '1', OUT_POSTER]);
    for (const f of [OUT_MP4, OUT_GIF, OUT_POSTER]) console.log(path.relative(ROOT, f), Math.round(fs.statSync(f).size / 1024), 'kB');
    console.log('längd', dur, 's');
  } finally {
    server.kill();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
