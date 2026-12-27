/* The feeder only shows what the feeder reports about food: a %, a level like "Normal", a low-food binary sensor, or nothing. */
const { chromium } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 1000 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/mock.html'); await p.waitForTimeout(1200);
  await p.evaluate(() => window.__cards[6].scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  const open = async () => { await p.evaluate(() => document.querySelectorAll('.lx-sheet.open').forEach(x => x.classList.remove('open'))); const r = await p.evaluateHandle(() => window.__cards[6].shadowRoot.querySelector('.wrap > *')).then(h => h.asElement().boundingBox());
  await p.mouse.move(r.x + 30, r.y + 30); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(800); };
  await open();
  const row = () => p.evaluate(() => { const f = document.querySelector('.fd-sheet .fd-sheet__food'); return f.hidden ? '(hidden)' : f.innerText.trim() + (f.classList.contains('is-text') ? ' [no bar]' : ' [bar]'); });
  const cases = [['sensor.feeder_food', '64'], ['sensor.feeder_food', 'Normal'], ['sensor.feeder_food', 'Low'], ['sensor.feeder_food', 'Empty'], ['sensor.feeder_food', 'unavailable']];
  for (const [id, v] of cases) { await p.evaluate(([id, v]) => window.__set(id, v), [id, v]); await p.waitForTimeout(400); console.log(JSON.stringify(v).padEnd(14), await row()); }
  await p.evaluate(() => { window.__set('binary_sensor.food_low', 'off'); const c = window.__cards[6]; c.setConfig(Object.assign({}, c._config, { food_entity: 'binary_sensor.food_low' })); window.__push(); }); await p.waitForTimeout(400); await open(); console.log('binary off    ', await row());
  await p.evaluate(() => window.__set('binary_sensor.food_low', 'on')); await p.waitForTimeout(400); console.log('binary on     ', await row());
  await p.evaluate(() => { const c = window.__cards[6]; const k = Object.assign({}, c._config); delete k.food_entity; c.setConfig(k); window.__push(); }); await p.waitForTimeout(400); await open(); console.log('no sensor     ', await row());
  await p.screenshot({ path: '/tmp/feedfood.png' }); console.log('ERR', errs); await b.close(); })();
