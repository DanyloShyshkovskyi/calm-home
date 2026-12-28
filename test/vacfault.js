/* The vacuum shows a fault code as stuck (even when HA says "paused"), ignores ok codes, and warns about worn brushes. */
const { chromium } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 1000 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/mock.html'); await p.waitForTimeout(1200);
  await p.evaluate(() => {
    const c = window.__cards.find(x => x._config.entity === 'vacuum.robot'); window.__vac = c; c.scrollIntoView({ block: 'center' });
    window.__set('sensor.vac_fault', '0'); window.__set('sensor.side_brush', '60'); window.__set('sensor.main_brush', '70'); window.__set('sensor.filter', '41'); window.__set('sensor.side_h', '7'); window.__set('button.reset_side', '2026-01-01');
    c.setConfig(Object.assign({}, c._config, { fault_entity: 'sensor.vac_fault', ok_values: ['0'], fault_names: { 18: 'Blocked' }, fault_notes: { 68: 'Low clean water' }, consumables: [{ entity: 'sensor.side_brush', name: 'Side brush', hours_entity: 'sensor.side_h', reset_entity: 'button.reset_side' }, { entity: 'sensor.main_brush', name: 'Main brush' }, { entity: 'sensor.filter', name: 'Filter', warn_below: 15 }] })); window.__push(); });
  await p.waitForTimeout(500);
  const look = () => p.evaluate(() => { const t = window.__vac.shadowRoot.querySelector('.ch-ft'); const st = t.getAttribute('data-state') || '-'; const big = t.querySelector('[data-l="big"]'); const s = t.querySelector('[data-status]'); return [t.getAttribute('data-mode'), st, big && big.textContent.trim(), st === 'attention' && s ? [...s.children].map(x => x.textContent).join(' | ') : t.querySelector('[data-l="line"]').textContent.trim()].join('  '); });
  const steps = [['vacuum.robot', 'paused', 'paused, fault 0'], ['sensor.vac_fault', '18', 'fault 18'], ['sensor.vac_fault', 'brush_stuck', 'fault as text'], ['sensor.vac_fault', '68', 'fault 68 (note)'], ['sensor.vac_fault', '23', 'unknown code'], ['sensor.vac_fault', 'unavailable', 'fault unavailable'], ['vacuum.robot', 'docked', 'docked'], ['sensor.side_brush', '4', 'side brush 4%'], ['sensor.filter', '12', 'filter 12% too'], ['sensor.vac_fault', '18', 'fault + brush'], ['sensor.vac_fault', '0', 'fault cleared'], ['sensor.side_brush', '100', 'brush replaced']];
  for (const [id, v, name] of steps) { await p.evaluate(([id, v]) => window.__set(id, v), [id, v]); await p.waitForTimeout(450); console.log(name.padEnd(18), await look()); }
  await p.evaluate(() => { window.__set('sensor.side_brush', '4'); window.__set('sensor.vac_fault', '18'); }); await p.waitForTimeout(500);
  const r = await p.evaluate(() => window.__vac.getBoundingClientRect().toJSON()); await p.screenshot({ path: '/tmp/vacstuck.png', clip: { x: r.x, y: r.y, width: r.width, height: r.height } });
  await p.evaluate(() => window.__set('sensor.vac_fault', '0')); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/vacbrush.png', clip: { x: r.x, y: r.y, width: r.width, height: r.height } });
  // sheet: parts and the two-tap reset
  await p.evaluate(() => { window.__calls = []; const o = window.__hass ? null : null; }); 
  const r2 = await p.evaluate(() => { window.__vac.scrollIntoView({ block: 'center' }); return window.__vac.shadowRoot.querySelector('.wrap > *').getBoundingClientRect().toJSON(); });
  await p.mouse.move(r2.x + 30, r2.y + 30); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(800);
  console.log('parts', await p.evaluate(() => [...document.querySelectorAll('.vc-sheet .vc-part')].map(x => x.innerText.replace(/\n/g, ' ')).join(' / ')));
  await p.click('.vc-sheet [data-svreset]'); await p.waitForTimeout(200); console.log('1st tap', await p.evaluate(() => document.querySelector('.vc-sheet [data-svreset]').textContent));
  await p.click('.vc-sheet [data-svreset]'); await p.waitForTimeout(400); console.log('log', await p.evaluate(() => (document.getElementById('log') || {}).innerText || '').then(t => t.split('\n').filter(l => /press/.test(l)).slice(-1)[0]));
  await p.screenshot({ path: '/tmp/vacsheet.png' });
  console.log('ERR', errs); await b.close(); })();
