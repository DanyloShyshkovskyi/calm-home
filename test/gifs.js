/* Records the demo GIF scenes as videos (webm) with a visible cursor; ffmpeg turns them into GIFs. */
const { chromium } = require(process.env.PW);
const URL = 'file://' + __dirname + '/../docs/index.html', OUT = process.argv[2] || '/tmp/gif';
const W = 800, H = 860;
const cursor = () => { addEventListener('DOMContentLoaded', () => { const c = document.createElement('div'); c.id = '__c';
  c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(20,22,26,.28);border:2px solid rgba(255,255,255,.95);box-shadow:0 2px 8px rgba(0,0,0,.25);z-index:2147483647;pointer-events:none;transition:transform .12s, background .12s;transform:translate(-50px,-50px)';
  document.body.appendChild(c); let x = -50, y = -50, d = false; const put = () => c.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + (d ? .75 : 1) + ')';
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; put(); }, true); addEventListener('pointerdown', e => { d = true; x = e.clientX; y = e.clientY; c.style.background = 'rgba(63,174,122,.55)'; put(); }, true); addEventListener('pointerup', () => { d = false; c.style.background = 'rgba(20,22,26,.28)'; put(); }, true); }); };
async function scene(b, name, fn) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: OUT + '/' + name, size: { width: W, height: H } } });
  await ctx.addInitScript(cursor); const p = await ctx.newPage(); p.__t0 = Date.now();
  await p.goto(URL); await fn(p); const v = p.video(); await ctx.close(); console.log(name, await v.path());
}
let mx = W / 2, my = H - 40;
const glide = async (p, x, y, ms = 500) => { const n = Math.max(8, Math.round(ms / 16)); const sx = mx, sy = my; for (let i = 1; i <= n; i++) { const t = i / n, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; await p.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e); await p.waitForTimeout(16); } mx = x; my = y; };
const click = async (p, x, y) => { await glide(p, x, y); await p.waitForTimeout(150); await p.mouse.down(); await p.waitForTimeout(90); await p.mouse.up(); };
const box = async (p, sel, i = 0) => { const b = await p.locator(sel).nth(i).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, b }; };
const drag = async (p, a, z, ms = 900) => { await glide(p, a.x, a.y); await p.waitForTimeout(150); await p.mouse.down(); await p.waitForTimeout(120); await glide(p, z.x, z.y, ms); await p.waitForTimeout(250); await p.mouse.up(); };
(async () => {
  const b = await chromium.launch();
  await scene(b, '1-intro', async p => {
    mx = W - 60; my = H - 60; await p.waitForTimeout(3600);
    const L = await box(p, '.slot >> nth=0'); await click(p, L.b.x + 60, L.b.y + 50); await p.waitForTimeout(1300);
    await click(p, L.b.x + 60, L.b.y + 50); await p.waitForTimeout(1300);
    const heat = await p.evaluate(() => { const c = [...document.querySelectorAll('calm-home-card')].find(e => e._config.kind === 'climate'); const r = c.shadowRoot.querySelector('[data-acm="heat"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await click(p, heat.x, heat.y); await p.waitForTimeout(1800);
    const cool = { x: heat.x - (heat.x - 0) * 0 - 116, y: heat.y }; await click(p, cool.x, cool.y); await p.waitForTimeout(1600);
  });
  await scene(b, '2-add', async p => {
    await p.evaluate(() => localStorage.setItem('calm-demo-4', JSON.stringify([['light', 0, 0, 2, 2], ['timer', 2, 0, 2, 2], ['vacuum', 4, 0, 2, 3], ['climate', 0, 2, 4, 3], ['room', 4, 3, 2, 2], ['feeder', 0, 5, 3, 2], ['humidifier', 3, 5, 3, 2]])));
    await p.reload(); mx = W / 2; my = H - 80; await p.waitForTimeout(1200);
    const fab = await box(p, '#fab'); await click(p, fab.x, fab.y); await p.waitForTimeout(1100);
    await p.locator('.pick').nth(7).scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    const tv = await box(p, '.pick', 7); const bd = await box(p, '#board');
    await drag(p, { x: tv.x, y: tv.b.y + 40 }, { x: bd.b.x + 60, y: bd.b.y + 7 * 64 + 30 }, 1300); await p.waitForTimeout(1600);
    const nf = await p.evaluate(() => { const c = [...document.querySelectorAll('.slot calm-home-card')].find(e => e._config.kind === 'media_player'); const r = c.shadowRoot.querySelector('[data-tvapp="a1"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    await click(p, nf.x, nf.y); await p.waitForTimeout(2200);
  });
  await scene(b, '3-arrange', async p => {
    await p.evaluate(() => localStorage.setItem('calm-demo-4', JSON.stringify([['light', 0, 0, 2, 2], ['timer', 2, 0, 2, 2], ['vacuum', 4, 0, 2, 3], ['climate', 0, 2, 4, 3], ['room', 4, 3, 2, 2], ['feeder', 0, 5, 3, 2], ['humidifier', 3, 5, 3, 2]])));
    await p.reload(); mx = W / 2; my = H - 80; await p.waitForTimeout(1200);
    const C = await p.evaluate(() => (document.getElementById('board').clientWidth - 40) / 6 + 8);
    const moveBy = async (i, dx, dy) => { const s = await box(p, '.slot', i); await glide(p, s.x, s.y, 600); await p.waitForTimeout(350);
      const g = await box(p, '.slot >> nth=' + i + ' >> .grip'); await drag(p, g, { x: g.x + dx, y: g.y + dy }, 1300); await p.waitForTimeout(1100); };
    await moveBy(6, -3 * C, 0);          /* humidifier to the left: the feeder steps down */
    await moveBy(5, 3 * C, -2 * 64);     /* feeder into the gap: everything fits again */
    const s2 = await box(p, '.slot', 6); await glide(p, s2.x, s2.y, 500); await p.waitForTimeout(300);
    const rz = await box(p, '.slot >> nth=6 >> .resize'); await drag(p, rz, { x: rz.x, y: rz.y + 64 }, 900); await p.waitForTimeout(1500);
    await glide(p, W - 40, 60, 600); await p.waitForTimeout(900);
  });
  await scene(b, '4-sheets-night', async p => {
    mx = W / 2; my = H - 80; await p.waitForTimeout(3000);
    const L = await box(p, '.slot', 0); await glide(p, L.b.x + 60, L.b.y + 60); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(1200);
    const ru = await box(p, '.lx-sheet .rs__ruler'); await drag(p, { x: ru.x, y: ru.y }, { x: ru.x - 160, y: ru.y }, 900); await p.waitForTimeout(900);
    const sw = await p.evaluate(() => { const b = [...document.querySelectorAll('.lx-sheet [data-scol]')]; const v = b.find(x => /violet/i.test(x.dataset.scol + x.textContent)) || b[5]; if (!v) return null; const r = v.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
    if (sw) { await click(p, sw.x, sw.y); await p.waitForTimeout(1600); }
    await p.keyboard.press('Escape'); await click(p, 30, 40); await p.waitForTimeout(900);
    const d = await box(p, '.seg [data-theme="day"]'); await click(p, d.x, d.y); await p.waitForTimeout(2200);
    const n = await box(p, '.seg [data-theme="night"]'); await click(p, n.x, n.y); await p.waitForTimeout(2200);
  });
  await b.close();
})();
