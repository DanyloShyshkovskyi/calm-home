const { chromium, devices } = require(process.env.PW);
const lay = p => p.evaluate(() => [...document.querySelectorAll('.slot')].map(s => { const m = s.style.transform.match(/translate\(([\d.]+)px,\s*([\d.]+)px/); return s.querySelector('.card')._config.kind + '@' + (m ? Math.round(m[1]) + ',' + Math.round(m[2]) : '?') + ' ' + Math.round(parseFloat(s.style.width)) + 'x' + Math.round(parseFloat(s.style.height)); }).join(' | '));
const drag = async (p, from, to, steps = 18) => { await p.mouse.move(from.x, from.y); await p.mouse.down(); for (let i = 1; i <= steps; i++) { await p.mouse.move(from.x + (to.x - from.x) * i / steps, from.y + (to.y - from.y) * i / steps); await p.waitForTimeout(16); } return async () => { await p.mouse.up(); await p.waitForTimeout(700); }; };
(async () => {
  const b = await chromium.launch(); const errs = [];
  const run = async (name, opts, fn) => { const c = await b.newContext(opts); const p = await c.newPage(); p.on('pageerror', e => errs.push(name + ' ' + e.message)); p.on('console', m => m.type() === 'error' && errs.push(name + ' C ' + m.text()));
    await p.goto('file://' + __dirname + '/../docs/index.html'); await p.waitForTimeout(1500); await fn(p); await c.close(); };
  await run('desk', { viewport: { width: 1280, height: 900 } }, async p => {
    await p.screenshot({ path: '/tmp/e1.png' }); console.log('start', await lay(p));
    await p.click('#fab'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/e2.png' });
    await p.locator('.pick').nth(7).scrollIntoViewIfNeeded(); await p.waitForTimeout(300); const pk = await p.locator('.pick').nth(7).boundingBox(); const bd = await p.locator('#board').boundingBox();
    const rel = await drag(p, { x: pk.x + 50, y: pk.y + 40 }, { x: bd.x + 60, y: bd.y + 40 }); await p.screenshot({ path: '/tmp/e3.png' }); await rel();
    console.log('after drop vacuum at top-left', await lay(p));
    await p.click('#fab'); await p.waitForTimeout(500); await p.locator('.pick').nth(2).click(); await p.waitForTimeout(800);
    console.log('after tap humidifier', await lay(p));
    const s = p.locator('.slot').first(); await s.hover(); const g = await s.locator('.grip').boundingBox();
    const rel2 = await drag(p, { x: g.x + 14, y: g.y + 14 }, { x: g.x + 14 + 500, y: g.y + 14 + 250 }); await p.screenshot({ path: '/tmp/e4.png' }); await rel2();
    console.log('after move', await lay(p));
    const s2 = p.locator('.slot').nth(1); await s2.hover(); const rz = await s2.locator('.resize').boundingBox();
    const rel3 = await drag(p, { x: rz.x + 15, y: rz.y + 15 }, { x: rz.x + 200, y: rz.y + 80 }); await rel3();
    console.log('after resize', await lay(p));
    const L = await p.locator('.slot').filter({ has: p.locator('calm-home-card') }).first().boundingBox();
    await p.click('.seg [data-theme="night"]'); await p.waitForTimeout(1200); await p.screenshot({ path: '/tmp/e5.png', fullPage: true });
  });
  await run('phone', { ...devices['iPhone 13'] }, async p => {
    await p.screenshot({ path: '/tmp/f1.png' }); console.log('phone', await lay(p));
    await p.tap('#fab'); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/f2.png' });
    await p.locator('.pick').nth(3).tap(); await p.waitForTimeout(900); console.log('phone add', await lay(p));
  });
  console.log('ERR', errs); await b.close();
})();
