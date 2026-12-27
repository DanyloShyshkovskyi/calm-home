/* Like on real HA (which sets .preview etc. on every card): the TV sheet's volume ruler must work, a sideways drag on the tile must not turn the TV off, and stepped volume must not overshoot. */
const { chromium } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 1000 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/mock.html'); await p.waitForTimeout(1200);
  await p.evaluate(() => { const s = window.__states['media_player.tv']; s.attributes = { friendly_name: 'TV', volume_level: 0.2, is_volume_muted: false, app_id: 'com.google.android.youtube.tv', app_name: 'com.google.android.youtube.tv', supported_features: 153529 }; window.__set('media_player.tv', 'on'); });
  await p.evaluate(() => window.__cards[8].scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
  const box = () => p.evaluateHandle(() => window.__cards[8].shadowRoot.querySelector('.wrap > *')).then(h => h.asElement().boundingBox());
  let r = await box(); await p.evaluate(() => window.__calls.length = 0);
  await p.mouse.move(r.x + 40, r.y + r.height / 2); await p.mouse.down(); for (let k = 1; k <= 8; k++) { await p.mouse.move(r.x + 40 + k * 15, r.y + r.height / 2); await p.waitForTimeout(20); } await p.mouse.up(); await p.waitForTimeout(500);
  console.log('sideways drag on tile → calls', await p.evaluate(() => window.__calls.slice()), 'state', await p.evaluate(() => window.__states['media_player.tv'].state));
  await p.mouse.move(r.x + 40, r.y + 40); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(700);
  const rr = await p.evaluate(() => { const x = document.querySelector('.lx-sheet.open [data-ruler]').getBoundingClientRect(); return { x: x.x, y: x.y, w: x.width, h: x.height }; });
  await p.evaluate(() => window.__calls.length = 0);
  const cx = rr.x + rr.w / 2, cy = rr.y + rr.h / 2; await p.mouse.move(cx, cy); await p.mouse.down(); for (let k = 1; k <= 12; k++) { await p.mouse.move(cx - k * 6, cy); await p.waitForTimeout(30); } await p.mouse.up();
  const shown = await p.evaluate(() => document.querySelector('.lx-sheet.open [data-wtxt]') && document.querySelector('.lx-sheet.open').innerText.replace(/\s+/g, ' ').slice(0, 80));
  await p.waitForTimeout(9000);
  const cs = await p.evaluate(() => window.__calls.slice()); const target = await p.evaluate(() => window.__cards[8]._mem.vol);
  console.log('ruler drag → target', target, '| calls', cs.length, cs[0], '| TV now', await p.evaluate(() => Math.round(window.__states['media_player.tv'].attributes.volume_level * 100)));
  console.log('ERR', errs); await b.close(); })();
