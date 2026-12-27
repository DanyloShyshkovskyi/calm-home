/* Hold sheets close when dragged down (like iOS), spring back on a short drag, and a drag that starts on a button doesn't press it. */
const { chromium } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 760, height: 900 } }); const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/mock.html'); await p.waitForTimeout(1200);
  const open = async i => { const bb = await p.evaluateHandle(i => window.__cards[i].shadowRoot.querySelector('.wrap > *'), i).then(h => h.asElement().boundingBox()); await p.evaluate(y => window.scrollTo(0, y), 0);
    await p.evaluate(i => window.__cards[i].scrollIntoView({ block: 'center' }), i); const r = await p.evaluateHandle(i => window.__cards[i].shadowRoot.querySelector('.wrap > *'), i).then(h => h.asElement().boundingBox());
    await p.mouse.move(r.x + 30, r.y + 30); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(700); };
  const isOpen = () => p.evaluate(() => [...document.querySelectorAll('.lx-sheet.open')].length);
  const panel = () => p.evaluate(() => { const s = document.querySelector('.lx-sheet.open .lx-sheet__p'); if (!s) return null; const r = s.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  const drag = async (sx, sy, dy, steps, wait) => { await p.mouse.move(sx, sy); await p.mouse.down(); for (let k = 1; k <= steps; k++) { await p.mouse.move(sx, sy + dy * k / steps); await p.waitForTimeout(wait); } await p.mouse.up(); await p.waitForTimeout(600); };
  for (const [i, name] of [[8, 'tv'], [1, 'light'], [2, 'ac']]) {
    await open(i); let r = await panel(); console.log(name, 'open', await isOpen(), r && Math.round(r.y));
    await drag(r.x + r.w / 2, r.y + 8, 60, 6, 30); let r2 = await panel(); console.log(' short drag → still open', await isOpen(), 'back at', r2 && Math.round(r2.y));
    await p.evaluate(() => window.__calls.length = 0);
    await drag(r.x + r.w / 2, r.y + 8, r.h * 0.5, 12, 25); console.log(' long drag → open', await isOpen());
    await open(i); r = await panel();
    await drag(r.x + r.w / 2, r.y + 30, 90, 3, 10); console.log(' quick flick → open', await isOpen());
  }
  await open(8); const btn = await p.evaluate(() => { const r = document.querySelector('.lx-sheet.open [data-stmute]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.evaluate(() => window.__calls.length = 0); await drag(btn.x, btn.y, 300, 10, 20);
  console.log('drag from Mute button → open', await isOpen(), '| calls', await p.evaluate(() => window.__calls.slice()));
  console.log('ERR', errs); await b.close(); })();
