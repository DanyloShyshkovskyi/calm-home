/* Tap a room: lights answer one by one, the card must go straight to its target and never flip back midway. */
const { chromium } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/mock.html'); await p.waitForTimeout(1200);
  await p.evaluate(() => { window.__set('light.fairy', 'on', { friendly_name: 'Fairy lights', supported_color_modes: ['onoff'], color_mode: 'onoff' }); ['light.strip', 'light.lamp', 'light.globe'].forEach(id => window.__set(id, 'on', { brightness: 150 }));
    const c = window.__cards[9]; c.setConfig(Object.assign({}, c._config, { entities: ['light.strip', 'light.lamp', 'light.globe', 'light.fairy'] })); window.__push(); c.scrollIntoView({ block: 'center' }); window.__slow = 600; });
  await p.waitForTimeout(500);
  const run = async (label) => {
    const r = await p.evaluate(() => window.__cards[9].shadowRoot.querySelector('.wrap > *').getBoundingClientRect().toJSON());
    await p.evaluate(() => { const t = window.__cards[9].shadowRoot.querySelector('.wrap > *'); window.__seen = []; window.__iv = setInterval(() => { const v = (t.classList.contains('is-on') ? 'on' : 'off') + ':' + (t.getAttribute('data-state') || '-'); if (window.__seen[window.__seen.length - 1] !== v) window.__seen.push(v); }, 30); });
    await p.mouse.click(r.x + r.width - 60, r.y + 30); await p.waitForTimeout(4000);
    const seen = await p.evaluate(() => { clearInterval(window.__iv); return window.__seen; });
    const flips = seen.map(x => x.split(':')[0]).filter((x, i, a) => i === 0 || x !== a[i - 1]);
    console.log(label.padEnd(9), flips.length <= 2 ? 'OK  ' : 'FLIP', seen.join(' → '));
  };
  await run('room off'); await run('room on');
  console.log('ERR', errs); await b.close(); })();
