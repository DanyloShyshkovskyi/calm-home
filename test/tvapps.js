/* TV apps: chosen in settings, shown as icons (3 on the card, all in the sheet); on Android TV they open by link (play_media url). */
const { chromium } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 900 }, deviceScaleFactor: 2 }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/mock.html'); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.body.classList.add('dark'); const s = window.__states['media_player.tv']; s.attributes = { friendly_name: 'Телевізор', volume_level: 0.14, app_id: 'com.wbd.stream', app_name: 'com.wbd.stream', supported_features: 153529 };
    const c = window.__cards[8]; c.setConfig(Object.assign({}, c._config, { theme: 'dark', apps: ['youtube', 'netflix', 'hbomax', 'sweettv', 'appletv', 'disney', 'Spotify', { name: 'Megogo', package: 'com.megogo.application' }] })); window.__set('media_player.tv', 'on'); });
  await p.evaluate(() => window.__cards[8].scrollIntoView({ block: 'center' })); await p.waitForTimeout(600);
  const tile = await p.evaluateHandle(() => window.__cards[8].shadowRoot.querySelector('.wrap > *')); await tile.asElement().screenshot({ path: '/tmp/tvtile.png' });
  console.log('card pills', await p.evaluate(() => [...window.__cards[8].shadowRoot.querySelectorAll('[data-tvapp]')].map(b => b.getAttribute('aria-label') + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))));
  const r = await tile.asElement().boundingBox(); await p.mouse.move(r.x + 30, r.y + 30); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(900);
  console.log('sheet apps', await p.evaluate(() => [...document.querySelectorAll('.tv-sheet [data-stapp]')].map(b => b.getAttribute('aria-label') + (b.getAttribute('aria-pressed') === 'true' ? '*' : ''))));
  await p.screenshot({ path: '/tmp/tvsheet.png' });
  for (const n of ['Sweet.tv', 'Megogo']) { await p.evaluate(() => window.__calls.length = 0); await p.click(`.tv-sheet [data-stapp][aria-label="${n}"]`); await p.waitForTimeout(400); console.log('open', n, await p.evaluate(() => window.__calls.slice())); }
  console.log('ERR', errs); await b.close(); })();
