const { chromium, devices } = require(process.env.PW);
(async () => {
  const b = await chromium.launch(); const errs = [];
  const run = async (name, ctxOpts, fn) => { const c = await b.newContext(ctxOpts); const p = await c.newPage(); p.on('pageerror', e => errs.push(name + ' ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(name + ' C ' + m.text()));
    await p.goto('file://' + __dirname + '/../docs/index.html'); await p.waitForTimeout(1500); await fn(p); await c.close(); };
  await run('desk', { viewport: { width: 1280, height: 900 } }, async p => {
    await p.screenshot({ path: '/tmp/d1.png' });
    // drag AC chip onto board (before first card)
    const chip = await p.locator('.chip[data-kind="climate"]').boundingBox(); const first = await p.locator('.slot').first().boundingBox();
    await p.mouse.move(chip.x + 30, chip.y + 20); await p.mouse.down(); for (let i = 1; i <= 15; i++) { await p.mouse.move(chip.x + 30 + (first.x + 20 - chip.x - 30) * i / 15, chip.y + 20 + (first.y + 30 - chip.y - 20) * i / 15); await p.waitForTimeout(16); }
    await p.screenshot({ path: '/tmp/d2.png' }); await p.mouse.up(); await p.waitForTimeout(700);
    console.log('order', await p.evaluate(() => [...document.querySelectorAll('.slot')].map(s => s.dataset.kind + s.dataset.cols + 'x' + s.dataset.rows).join(' ')));
    // tap-add vacuum
    await p.click('.chip[data-kind="vacuum"]'); await p.waitForTimeout(700);
    // resize the first card
    const s = await p.locator('.slot').first(); await s.hover(); const rb = await s.locator('.resize').boundingBox();
    await p.mouse.move(rb.x + 13, rb.y + 13); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(rb.x + 13 + i * 18, rb.y + 13 + i * 7); await p.waitForTimeout(20); } await p.mouse.up(); await p.waitForTimeout(500);
    console.log('after resize', await p.evaluate(() => [...document.querySelectorAll('.slot')].map(s => s.dataset.kind + s.dataset.cols + 'x' + s.dataset.rows).join(' ')));
    // tap the light card
    const L = await p.locator('.slot[data-kind="light"]').boundingBox(); await p.mouse.click(L.x + 60, L.y + 40); await p.waitForTimeout(300);
    await p.screenshot({ path: '/tmp/d3.png' });
    // move: drag grip of last slot to the top
    const last = p.locator('.slot').last(); await last.hover(); const g = await last.locator('.grip').boundingBox(); const f2 = await p.locator('.slot').first().boundingBox();
    await p.mouse.move(g.x + 14, g.y + 14); await p.mouse.down(); for (let i = 1; i <= 15; i++) { await p.mouse.move(g.x + 14 + (f2.x + 10 - g.x - 14) * i / 15, g.y + 14 + (f2.y + 20 - g.y - 14) * i / 15); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(600);
    console.log('after move', await p.evaluate(() => [...document.querySelectorAll('.slot')].map(s => s.dataset.kind).join(' ')));
    await p.click('.seg [data-theme="night"]'); await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/d4.png' });
    // remove
    const f3 = p.locator('.slot').first(); await f3.hover(); await f3.locator('.del').click(); await p.waitForTimeout(400);
    console.log('after remove', await p.evaluate(() => document.querySelectorAll('.slot').length));
  });
  await run('phone', { ...devices['iPhone 13'] }, async p => {
    await p.screenshot({ path: '/tmp/p1.png', fullPage: true });
    await p.tap('.chip[data-kind="presence"]'); await p.waitForTimeout(800);
    await p.screenshot({ path: '/tmp/p2.png' });
  });
  console.log('ERR', errs); await b.close();
})();
