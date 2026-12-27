/* Room pills: lamp icons, fixed width with "…" and a sideways swipe from 4 lights; scrolling them presses nothing. */
const { chromium } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 1200 }, deviceScaleFactor: 2 }); const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/mock.html'); await p.waitForTimeout(1200);
  await p.evaluate(() => { document.body.style.background = '#1c1c1e';
    window.__set('light.fairy', 'off', { friendly_name: 'Лампа Марії біля дивана', supported_color_modes: ['onoff'] }); window.__set('light.bra', 'unavailable', { friendly_name: 'Бра' });
    const v = document.getElementById('view'); v.innerHTML = ''; window.__cards.length = 0; v.style.cssText = 'display:grid;grid-template-columns:repeat(12, 1fr);grid-auto-rows:56px;gap:8px;width:358px;padding:16px';
    [[12,2,5],[12,3,4],[12,2,3]].forEach(([c,r,n]) => { const s = document.createElement('div'); s.style.gridColumn = 'span ' + c; s.style.gridRow = 'span ' + r; const h = s.attachShadow({ mode: 'open' }); const el = document.createElement('calm-home-card');
      el.setConfig({ type: 'custom:calm-home-card', kind: 'room', name: 'Вітальня', theme: 'dark', entities: [{entity:'light.fairy'}, 'light.strip', 'light.lamp', 'light.globe', 'light.bra'].slice(0, n), columns: c, rows: r }); el.style.height = '100%'; h.appendChild(el); v.appendChild(s); window.__cards.push(el); });
    window.__push(); });
  await p.waitForTimeout(1000); await p.locator('#view').screenshot({ path: '/tmp/roompills-1.png' });
  const l = await p.evaluateHandle(() => window.__cards[0].shadowRoot.querySelector('.rm__l')).then(h => h.asElement().boundingBox());
  await p.evaluate(() => window.__calls.length = 0);
  await p.mouse.move(l.x + l.width - 20, l.y + l.height / 2); await p.mouse.wheel(60, 0); await p.waitForTimeout(600);
  console.log('scrollLeft', await p.evaluate(() => window.__cards[0].shadowRoot.querySelector('.rm__l').scrollLeft), 'calls', await p.evaluate(() => window.__calls.slice()));
  await p.locator('#view').screenshot({ path: '/tmp/roompills-2.png' }); console.log('ERR', errs); await b.close(); })();
