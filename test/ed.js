const { chromium } = require(process.env.PW);
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/mock.html'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { const out = [];
    const h = window.__cards[0].hass;
    ['light','room','climate','humidifier','vacuum','lock','feeder','presence','media-player','timer'].forEach(k => { const C = customElements.get('calm-' + k + '-card'); out.push(k + ' stub ' + JSON.stringify(C.getStubConfig(h))); });
    const e = document.createElement('calm-home-card-editor'); document.body.appendChild(e); let got = null; e.addEventListener('config-changed', x => got = x.detail.config);
    e.setConfig({ type: 'custom:calm-home-card', kind: 'presence', people: [{ entity: 'person.alex', room_entity: 'sensor.alex_room' }] }); e.hass = h;
    e.changed({ kind: 'presence', people: ['person.alex', 'person.sam'], name: 'Family' }); out.push('pres edit ' + JSON.stringify(got));
    e.changed({ kind: 'lock' }); out.push('kind switch ' + JSON.stringify(got));
    out.push('picker ' + window.customCards.map(c => c.type).join(','));
    const bad = document.createElement('calm-home-card'); try { bad.setConfig({ kind: 'room' }); } catch (x) { out.push('err ok: ' + x.message); }
    return out; });
  console.log(r.join('\n')); console.log('ERR', errs); await b.close(); })();
