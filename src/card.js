/* Calm Home for Home Assistant: one custom card, many kinds.
   type: custom:calm-home-card + kind (light, room, climate, humidifier, vacuum, lock, feeder, presence, media_player, timer),
   or the per-kind aliases (custom:calm-light-card, …) that show up in the card picker.
   The look and the animations come from the Calm Home kit (window.CalmHome); this file maps Home Assistant to it. */
(function () {
  'use strict';
  var C = window.CalmHome, K = C._, VERSION = '__VERSION__';
  /* In Home Assistant a light is switched on as it was: no night dimming, no colour or level from the card's memory. */
  K.setNight(false);
  var CSS_SHADOW = __CSS_SHADOW__, CSS_GLOBAL = __CSS_GLOBAL__;
  var CARD_CSS = ':host{display:block;height:100%;min-height:120px;font-family:var(--font-sans);-webkit-font-smoothing:antialiased;color:var(--ink)}' +
    '.wrap{height:100%;display:grid;grid-template:1fr/1fr}.wrap>.ch-ft{grid-column:1/-1!important;grid-row:1/-1!important;min-height:0}' +
    '.lx__sl,[data-hidden]{display:none!important}.ch-ft{-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;touch-action:pan-y}' +
    '.cfgerr{padding:14px;border-radius:22px;background:#fff3f0;color:#8a2a17;font:13px/1.4 system-ui}';

  /* ---------- page-wide setup: sheets live on document.body, so they need the styles there too ---------- */
  var globalDone = false;
  function ensureGlobal() {
    if (globalDone) return; globalDone = true;
    var s = document.createElement('style'); s.id = 'calm-home-global'; s.textContent = CSS_GLOBAL; document.head.appendChild(s);
    if (!document.querySelector('link[data-calm-font]')) { var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'; l.setAttribute('data-calm-font', ''); document.head.appendChild(l); }
  }

  /* ---------- helpers ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function copy(o, ch) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in ch) r[k] = ch[k]; return r; }
  function domainOf(id) { return (id || '').split('.')[0]; }
  function nameOf(s, fb) { return (s && s.attributes.friendly_name) || fb || ''; }
  function agoMin(s) { return s ? Math.max(0, Math.round((Date.now() - new Date(s.last_changed).getTime()) / 60000)) : 0; }
  function minsNow() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function hhmmToMin(t) { var p = String(t).split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function secs(m) { var h = Math.floor(m / 60), mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm + ':00'; }
  function durToMin(d) { if (!d) return 0; var p = String(d).split(':').map(Number); return p.length === 3 ? p[0] * 60 + p[1] + Math.round(p[2] / 60) : +d || 0; }
  function num(s, fb) { var v = s ? parseFloat(s.state) : NaN; return isNaN(v) ? fb : v; }
  function hexRgb(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  function hueOfHex(h) { var c = hexRgb(h).map(function (x) { return x / 255; }), mx = Math.max.apply(null, c), mn = Math.min.apply(null, c), d = mx - mn; if (!d) return 0;
    var hh = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; return (hh * 60 + 360) % 360; }
  var PALETTE = ['#5b7cfa', '#e0679a', '#2fbf71', '#f2a03d', '#9b6bff', '#2fb5c4'];
  /* who or what last changed it, in the kit's words: you, a person's name, schedule (an automation), or device */
  function byOf(hass, s) {
    var c = s && s.context; if (!c) return 'device';
    if (c.user_id && hass.user && c.user_id === hass.user.id) return 'you';
    if (c.user_id) { for (var k in hass.states) if (k.indexOf('person.') === 0 && hass.states[k].attributes.user_id === c.user_id) return nameOf(hass.states[k]).split(' ')[0]; return 'someone'; }
    if (c.parent_id) return 'schedule';
    return 'device';
  }

  /* ---------- light helpers ---------- */
  var KELVIN = { warm: 2700, neutral: 4000, cool: 6000 };
  function capsOf(s) {
    var m = (s && s.attributes.supported_color_modes) || ['onoff'], dim = m.some(function (x) { return x !== 'onoff'; });
    return { dim: dim ? 1 : 0, temp: m.indexOf('color_temp') >= 0 ? 1 : 0, color: m.some(function (x) { return ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'].indexOf(x) >= 0; }) ? 1 : 0 };
  }
  function colOf(s) {
    var a = s.attributes;
    if (a.color_mode === 'color_temp' || (!a.hs_color && a.color_temp_kelvin)) { var k = a.color_temp_kelvin || 3000; return k < 3300 ? 'warm' : k < 4800 ? 'neutral' : 'cool'; }
    if (a.hs_color && a.hs_color[1] > 25) { var h = a.hs_color[0], best = 'coral', bd = 999; K.COLOURS.forEach(function (c) { var d = Math.abs(((hueOfHex(c[2]) - h + 540) % 360) - 180); if (d < bd) { bd = d; best = c[0]; } }); return best; }
    if (a.hs_color) return 'neutral';
    return null;
  }
  function colData(col, caps) {
    if (KELVIN[col]) return caps.temp ? { color_temp_kelvin: KELVIN[col] } : caps.color ? { rgb_color: hexRgb(col === 'warm' ? '#ffb547' : col === 'neutral' ? '#ffe2b0' : '#cfe3ff') } : {};
    var c = K.COLOURS.filter(function (x) { return x[0] === col; })[0]; return c && caps.color ? { rgb_color: hexRgb(c[2]) } : {};
  }
  function lightModel(card, id) {
    var hass = card._hass, s = hass.states[id], mem = card._mem[id] || (card._mem[id] = { level: 70, col: 'warm' });
    if (!s) return null;
    var caps = capsOf(s), on = s.state === 'on';
    if (on && s.attributes.brightness != null) mem.level = clamp(Math.round(s.attributes.brightness / 2.55), 1, 100);
    if (on) { var c = colOf(s); if (c) mem.col = c; }
    return { id: id.replace(/\W/g, '_'), entity: id, name: card._config.name || nameOf(s, id), short: (nameOf(s, id).split(' ')[0]), caps: caps, on: on, na: s.state === 'unavailable' || s.state === 'unknown', level: mem.level, col: mem.col, by: byOf(hass, s), ago: agoMin(s), last: { level: mem.level, col: mem.col } };
  }
  function lightOnCall(m, to) {
    var d = { entity_id: m.entity }; if (m.caps.dim && to.level) d.brightness_pct = to.level;
    var cd = to.col ? colData(to.col, m.caps) : {}; for (var k in cd) d[k] = cd[k];
    return ['light', 'turn_on', d];
  }
  /* a plain tap on: the light comes back with its own last colour, tone and brightness */
  function plainOn(m) { return ['light', 'turn_on', { entity_id: m.entity }]; }

  /* ---------- kinds ---------- */
  var KINDS = {};

  KINDS.light = {
    domains: ['light'], grid: { columns: 6, rows: 3 },
    model: function (card) { return lightModel(card, card._config.entity); },
    sig: function (m) { return (m.caps.dim ? 1 : 0) + '' + m.caps.temp + m.caps.color; },
    tile: function (card, w, h, m) { return K.tiles.light(w, h, m); },
    draw: function (card, t, m) { K.drawLight(t, m); },
    tap: function (card, m) {
      if (m.on) return card.act(copy(m, { on: false }), null, [['light', 'turn_off', { entity_id: m.entity }]], { glow: 'off' });
      card.act(copy(m, { on: true }), null, [plainOn(m)], { glow: 'on' });
    },
    drag: { ok: function (m) { return m.caps.dim; }, value: function (m) { return m.on ? m.level : 0; }, at: function (m, v0, f) { return clamp(Math.round(v0 + f * 100), 1, 100); },
      preview: function (m, v) { return copy(m, { on: true, level: v }); }, commit: function (card, m, v) { card.act(copy(m, { on: true, level: v }), 'Setting ' + v + '%…', [lightOnCall(m, { level: v })], { glow: m.on ? null : 'on' }); } },
    click: function (card, b, m) {
      if (b.dataset.mood) { var md = K.MOODS.filter(function (x) { return x[0] === b.dataset.mood; })[0]; return card.act(copy(m, { on: true, level: md[2], col: md[3] }), md[1] + '…', [lightOnCall(m, { level: md[2], col: m.caps.temp ? md[3] : null })], { glow: m.on ? null : 'on' }); }
      if (b.dataset.tone) return card.act(copy(m, { on: true, col: b.dataset.tone }), 'Setting colour…', [lightOnCall(m, { col: b.dataset.tone })]);
      if (b.hasAttribute('data-more')) return card.hold();
    },
    hold: function (card) {
      var sh = K.lightSheet();
      sh.open(card._tile, function () { return card.view(); }, function (o) {
        var m = card.model();
        if (o.live) { card._showLive(copy(m, { on: true, level: o.level })); return sh.draw(); }
        if (o.commit) { var p = card._live; card._live = null; if (p) KINDS.light.drag.commit(card, m, p.level); return sh.draw(); }
        if (o.power) KINDS.light.tap(card, m);
        else if (o.mood) { var md = K.MOODS.filter(function (x) { return x[0] === o.mood; })[0]; card.act(copy(m, { on: true, level: md[2], col: md[3] }), md[1] + '…', [lightOnCall(m, { level: md[2], col: md[3] })]); }
        else if (o.col) card.act(copy(m, { on: true, col: o.col }), 'Setting colour…', [lightOnCall(m, { col: o.col })]);
        sh.draw();
      });
    }
  };

  KINDS.room = {
    domains: ['light'], grid: { columns: 12, rows: 3 }, multi: true,
    ents: function (card) { return card._config.entities || []; },
    model: function (card) {
      var Ls = {}, ids = [];
      KINDS.room.ents(card).forEach(function (e) { var id = typeof e === 'string' ? e : e.entity, L = lightModel(card, id); if (!L) return; if (e.name) L.short = e.name; L.name = L.short; Ls[L.id] = L; ids.push(L.id); });
      return { name: card._config.name || 'Room', ids: ids, Ls: Ls };
    },
    ctx: function (m) { K.ROOM.name = m.name; K.ROOM.ids = m.ids; m.ids.forEach(function (id) { K.LIGHTS[id] = m.Ls[id]; }); },
    sig: function (m) { return m.ids.join(','); },
    tile: function (card, w, h, m) { return K.tiles.room(w, h); },
    draw: function (card, t, m) { K.drawRoom(t, m.Ls); },
    tap: function (card, m) {
      var anyOn = m.ids.some(function (id) { return m.Ls[id].on; }), pv = copy(m, { Ls: {} }), calls = [];
      m.ids.forEach(function (id) { var L = m.Ls[id]; if (anyOn) { pv.Ls[id] = copy(L, { on: false }); if (L.on) calls.push(['light', 'turn_off', { entity_id: L.entity }]); } else { pv.Ls[id] = copy(L, { on: true }); calls.push(plainOn(L)); } });
      card.act(pv, anyOn ? 'Turning off…' : 'Turning on…', calls);
    },
    click: function (card, b, m) {
      if (b.dataset.rl) { var L = m.Ls[b.dataset.rl], pv = copy(m, { Ls: copy(m.Ls) }); if (!L) return;
        if (L.on) { pv.Ls[L.id] = copy(L, { on: false }); return card.act(pv, 'Turning off ' + L.short + '…', [['light', 'turn_off', { entity_id: L.entity }]]); }
        pv.Ls[L.id] = copy(L, { on: true }); return card.act(pv, 'Turning on ' + L.short + '…', [plainOn(L)]); }
      if (b.dataset.rmood) { var md = K.MOODS.filter(function (x) { return x[0] === b.dataset.rmood; })[0], p2 = copy(m, { Ls: copy(m.Ls) }), calls = [];
        m.ids.forEach(function (id) { var L2 = m.Ls[id]; if (!L2.caps.dim) return; p2.Ls[id] = copy(L2, { on: true, level: md[2], col: L2.caps.temp ? md[3] : L2.col }); calls.push(lightOnCall(L2, { level: md[2], col: L2.caps.temp ? md[3] : null })); });
        return card.act(p2, md[1] + '…', calls); }
    },
    /* hold: every light of the room as a row (a full-width light card) in a sheet */
    hold: function (card) {
      var sh = K.roomSheet(), kids = {}, order = '';
      sh.fill = function (grid) {
        var m = card.model(); if (!m) return; var key = m.ids.join(',');
        if (key !== order) {
          order = key; grid.textContent = ''; kids = {};
          KINDS.room.ents(card).forEach(function (e) {
            var id = typeof e === 'string' ? e : e.entity; if (!card._hass.states[id]) return;
            var cell = document.createElement('div'), el = document.createElement('calm-home-card');
            el.setConfig({ type: 'custom:calm-home-card', kind: 'light', entity: id, name: (typeof e === 'object' && e.name) || undefined, theme: card._config.theme, columns: 12, rows: 2 });
            el.style.height = '100%';
            el.hold = function () { sh.close(); CalmHomeCard.prototype.hold.call(this); };   /* the light's own sheet takes over */
            cell.appendChild(el); grid.appendChild(cell); kids[id] = el;
          });
        }
        Object.keys(kids).forEach(function (id) { if (kids[id]._hass !== card._hass) kids[id].hass = card._hass; });
      };
      sh.open(card._tile, function () { return card.model(); }, function (o) { if (o.power) KINDS.room.tap(card, card.model()); });
    },
    states: function (card) { return KINDS.room.ents(card).map(function (e) { return typeof e === 'string' ? e : e.entity; }); },
    /* done when every light that HA can reach is on or off as the tap asked */
    matches: function (pv, m) { return pv.ids.every(function (id) { var a = pv.Ls[id], b = m.Ls[id]; return !a || !b || b.na || a.on === b.on; }); }
  };

  var HVAC = { cool: 'cool', heat: 'heat', dry: 'dry', fan_only: 'fan', auto: 'cool', heat_cool: 'cool' }, HVAC_BACK = { cool: 'cool', heat: 'heat', dry: 'dry', fan: 'fan_only' };
  KINDS.climate = {
    domains: ['climate'], grid: { columns: 6, rows: 3 }, kit: 'ac',
    model: function (card) {
      var s = card.st(); if (!s) return null; var a = s.attributes, on = s.state !== 'off', mem = card._mem.ac || (card._mem.ac = { mode: 'cool' });
      if (on && HVAC[s.state]) mem.mode = HVAC[s.state];
      var cr = card._config.temperature_entity ? num(card._hass.states[card._config.temperature_entity], a.current_temperature) : a.current_temperature;
      return { id: 'ac', name: card._config.name || nameOf(s), on: on, mode: mem.mode, target: a.temperature != null ? a.temperature : 22, room: cr != null ? cr : (a.temperature || 22), by: byOf(card._hass, s), ago: agoMin(s), modes: a.hvac_modes || [], step: a.target_temp_step || .5, min: a.min_temp || 16, max: a.max_temp || 30, fans: a.fan_modes || [], swings: a.swing_modes || [] };
    },
    tile: function (card, w, h, m) { return K.tiles.ac(w, h, m); },
    after: function (card, t, m) { t.querySelectorAll('[data-acm]').forEach(function (b) { if (m.modes.indexOf(HVAC_BACK[b.dataset.acm]) < 0) b.setAttribute('data-hidden', ''); }); },
    draw: function (card, t, m) { K.drawAc(t, m); },
    setT: function (card, m, v) { return card.act(copy(m, { target: v }), 'Setting ' + v + '°…', [['climate', 'set_temperature', { entity_id: card._config.entity, temperature: v }]]); },
    tap: function (card, m) { card.act(copy(m, { on: !m.on }), m.on ? 'Turning off…' : 'Turning on…', [m.on ? ['climate', 'set_hvac_mode', { entity_id: card._config.entity, hvac_mode: 'off' }] : ['climate', 'set_hvac_mode', { entity_id: card._config.entity, hvac_mode: HVAC_BACK[m.mode] }]]); },
    drag: { ok: function (m) { return m.on && m.mode !== 'fan'; }, value: function (m) { return m.target; }, at: function (m, v0, f) { return clamp(Math.round((v0 + f * 8) / m.step) * m.step, m.min, m.max); },
      preview: function (m, v) { return copy(m, { target: v }); }, commit: function (card, m, v) { KINDS.climate.setT(card, m, v); } },
    click: function (card, b, m) {
      if (b.dataset.acm) return card.act(copy(m, { on: true, mode: b.dataset.acm }), b.textContent + '…', [['climate', 'set_hvac_mode', { entity_id: card._config.entity, hvac_mode: HVAC_BACK[b.dataset.acm] }]]);
      if (b.dataset.act) { if (!m.on || m.mode === 'fan') return; return KINDS.climate.setT(card, m, clamp(m.target + m.step * +b.dataset.act, m.min, m.max)); }
    },
    hold: function (card) {
      var sh = K.acSheet(), id = card._config.entity;
      sh.open(card._tile, function () { return card.view(); }, function (o) {
        var m = card.model();
        if (o.live) { card._showLive(copy(m, { target: o.target })); return sh.draw(); }
        if (o.commit) { var p = card._live; card._live = null; if (p) KINDS.climate.setT(card, m, p.target); return sh.draw(); }
        if (o.power) KINDS.climate.tap(card, m);
        else if (o.mode) card.act(copy(m, { on: true, mode: o.mode }), o.mode + '…', [['climate', 'set_hvac_mode', { entity_id: id, hvac_mode: HVAC_BACK[o.mode] }]]);
        else if (o.fan && m.fans.length) { var f = m.fans.filter(function (x) { return String(x).toLowerCase() === String(o.fan).toLowerCase(); })[0] || m.fans[0]; card.act(copy(m, { fan: o.fan }), 'Fan ' + o.fan + '…', [['climate', 'set_fan_mode', { entity_id: id, fan_mode: f }]]); }
        else if (o.swing != null && m.swings.length) { var sw = o.swing ? (m.swings.filter(function (x) { return x !== 'off'; })[0]) : 'off'; if (sw) card.act(copy(m, { swing: o.swing }), o.swing ? 'Swing on…' : 'Swing off…', [['climate', 'set_swing_mode', { entity_id: id, swing_mode: sw }]]); }
        sh.draw();
      });
    }
  };

  var HCOL = ['#22a9d4', '#7b7cf0', '#2f7dff'], HWORD = { auto: 'Humidifying', sleep: 'Quietly humidifying', boost: 'Humidifying fast', max: 'Humidifying fast' };
  KINDS.humidifier = {
    domains: ['humidifier'], grid: { columns: 6, rows: 3 }, kit: 'hum',
    model: function (card) {
      var s = card.st(); if (!s) return null; var a = s.attributes, cfg = card._config, hs = card._hass.states;
      var room = cfg.humidity_entity ? num(hs[cfg.humidity_entity], null) : a.current_humidity, water = 62;
      if (cfg.water_entity && hs[cfg.water_entity]) { var w = hs[cfg.water_entity]; water = domainOf(cfg.water_entity) === 'binary_sensor' ? (w.state === 'on' ? 0 : 62) : num(w, 62); }
      return { name: cfg.name || nameOf(s), on: s.state === 'on', mode: a.mode || (a.available_modes || ['auto'])[0], target: a.humidity != null ? a.humidity : 50, room: room != null ? room : (a.humidity || 50), water: water, by: byOf(card._hass, s), ago: agoMin(s), modes: a.available_modes || [], min: a.min_humidity || 30, max: a.max_humidity || 80 };
    },
    ctx: function (m) {
      var ms = (m.modes.length ? m.modes : ['auto']).slice(0, 3);
      K.HMODES.length = 0; ms.forEach(function (k, i) { K.HMODES.push([k, k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' '), HCOL[i % 3], HWORD[k] || 'Humidifying']); });
    },
    sig: function (m) { return m.modes.join(','); },
    tile: function (card, w, h, m) { return K.tiles.hum(w, h, m); },
    after: function (card, t, m) { if (!m.modes.length) { var p = t.querySelector('.ch-tm__presets'); if (p) p.setAttribute('data-hidden', ''); } },
    draw: function (card, t, m) { K.drawHum(t, m); },
    setH: function (card, m, v) { return card.act(copy(m, { target: v }), 'Setting ' + v + '%…', [['humidifier', 'set_humidity', { entity_id: card._config.entity, humidity: v }]]); },
    tap: function (card, m) { card.act(copy(m, { on: !m.on }), m.on ? 'Turning off…' : 'Turning on…', [['humidifier', m.on ? 'turn_off' : 'turn_on', { entity_id: card._config.entity }]]); },
    drag: { ok: function (m) { return m.on; }, value: function (m) { return m.target; }, at: function (m, v0, f) { return clamp(Math.round(v0 + f * 30), m.min, m.max); },
      preview: function (m, v) { return copy(m, { target: v }); }, commit: function (card, m, v) { KINDS.humidifier.setH(card, m, v); } },
    click: function (card, b, m) {
      if (b.dataset.hmm) return card.act(copy(m, { on: true, mode: b.dataset.hmm }), b.textContent + '…', [['humidifier', 'set_mode', { entity_id: card._config.entity, mode: b.dataset.hmm }]]);
      if (b.dataset.hact) { if (!m.on) return; return KINDS.humidifier.setH(card, m, clamp(m.target + 5 * +b.dataset.hact, m.min, m.max)); }
    },
    hold: function (card) {
      var sh = K.humSheet();
      sh.open(card._tile, function () { return card.view(); }, function (o) {
        var m = card.model();
        if (o.live) { card._showLive(copy(m, { target: o.target })); return sh.draw(); }
        if (o.commit) { var p = card._live; card._live = null; if (p) KINDS.humidifier.setH(card, m, p.target); return sh.draw(); }
        if (o.power) KINDS.humidifier.tap(card, m);
        else if (o.mode) card.act(copy(m, { on: true, mode: o.mode }), o.mode + '…', [['humidifier', 'set_mode', { entity_id: card._config.entity, mode: o.mode }]]);
        sh.draw();
      });
    }
  };

  var VST = { cleaning: 'cleaning', returning: 'returning', paused: 'paused', error: 'stuck', docked: 'docked', idle: 'docked' };
  KINDS.vacuum = {
    domains: ['vacuum'], grid: { columns: 12, rows: 3 }, kit: 'vac',
    rooms: function (card) { return (card._config.rooms || []).map(function (r, i) { return { key: 'r' + i, name: r.name || 'Room ' + (i + 1), short: r.short || r.name || 'Room ' + (i + 1), area: r.area || 10, action: r.action || r.service || null, data: r.data || {} }; }); },
    model: function (card) {
      var s = card.st(); if (!s) return null; var a = s.attributes, cfg = card._config, hs = card._hass.states, rooms = KINDS.vacuum.rooms(card);
      var bat = cfg.battery_entity ? num(hs[cfg.battery_entity], 100) : (a.battery_level != null ? a.battery_level : 100);
      var area = cfg.area_entity ? num(hs[cfg.area_entity], 0) : (a.cleaned_area || 0);
      var cur = card._mem.vrooms || ['all'];
      var st = VST[s.state] || 'docked', f = KINDS.vacuum.fault(card), parts = KINDS.vacuum.parts(card), fault = f && !f.note ? f : null;
      if (fault && st !== 'cleaning') st = 'stuck';
      return { name: cfg.name || nameOf(s), st: st, fault: fault, note: f && f.note ? f.note : null, parts: parts, part: KINDS.vacuum.worn(parts), bat: bat, rooms: cur, area: area, power: a.fan_speed || 'standard', last: agoMin(s), by: byOf(card._hass, s), ago: agoMin(s), roomList: rooms, fans: a.fan_speed_list || [] };
    },
    /* A fault sensor (a code or a word) wins over HA's own state: some vacuums report "paused" when they're stuck. */
    fault: function (card) {
      var cfg = card._config, f = cfg.fault_entity && card._hass.states[cfg.fault_entity]; if (!f) return null;
      var v = String(f.state).trim(), ok = (cfg.ok_values || ['0']).map(String).concat(['unknown', 'unavailable', '', 'none', 'no_error', 'ok', 'normal']);
      if (ok.indexOf(v) >= 0 || ok.indexOf(v.toLowerCase()) >= 0) return null;
      var notes = cfg.fault_notes || {}, names = cfg.fault_names || {};
      if (notes[v] != null) return { code: v, note: String(notes[v]) };
      return { code: v, text: names[v] != null ? String(names[v]) : /^\d+$/.test(v) ? 'error ' + v : v.replace(/_/g, ' ') };
    },
    /* Brushes, filter, mop: life left, hours left, and the button that resets the counter after a replacement. */
    parts: function (card) {
      var hs = card._hass.states;
      return (card._config.consumables || []).map(function (c, i) {
        if (typeof c === 'string') c = { entity: c };
        var e = hs[c.entity], v = e ? parseFloat(e.state) : NaN; if (isNaN(v)) return null;
        var h = c.hours_entity && hs[c.hours_entity] ? parseFloat(hs[c.hours_entity].state) : NaN;
        return { key: 'p' + i, name: c.name || nameOf(e), pct: Math.round(v), hours: isNaN(h) ? null : Math.round(h), warn: v < (c.warn_below != null ? +c.warn_below : 10), reset: c.reset_entity || null };
      }).filter(Boolean);
    },
    /* the most worn part under its threshold */
    worn: function (parts) { return parts.filter(function (p) { return p.warn; }).sort(function (a, b) { return a.pct - b.pct; })[0] || null; },
    attention: function (card, m) { return m.st === 'stuck' || !!m.part || !!m.note; },
    ctx: function (m) {
      var all = m.roomList.reduce(function (s, r) { return s + r.area; }, 0) || 40;
      for (var k in K.VROOMS) delete K.VROOMS[k];
      K.VROOMS.all = ['All', 'All rooms', all]; m.roomList.forEach(function (r) { K.VROOMS[r.key] = [r.short, r.name, r.area]; });
      K.VQUICK.length = 0; K.VQUICK.push('all'); m.roomList.slice(0, 2).forEach(function (r) { K.VQUICK.push(r.key); });
      if (m.fans.length) { K.VPOWER.length = 0; m.fans.slice(0, 4).forEach(function (f) { K.VPOWER.push([f, String(f).charAt(0).toUpperCase() + String(f).slice(1).replace(/_/g, ' ')]); }); }
    },
    sig: function (m) { return m.roomList.map(function (r) { return r.name; }).join(',') + '|' + m.fans.join(','); },
    tile: function (card, w, h, m) { return K.tiles.vac(w, h, m); },
    draw: function (card, t, m) { K.drawVac(t, m); },
    start: function (card, m, keys) {
      var id = card._config.entity, calls = [];
      if (!keys || keys.indexOf('all') >= 0 || !keys.length) calls.push(['vacuum', 'start', { entity_id: id }]);
      else keys.forEach(function (k) { var r = m.roomList.filter(function (x) { return x.key === k; })[0]; if (r && r.action) { var p = r.action.split('.'); calls.push([p[0], p[1], copy({ entity_id: id }, r.data)]); } });
      if (!calls.length) calls.push(['vacuum', 'start', { entity_id: id }]);
      card._mem.vrooms = keys && keys.length ? keys : ['all'];
      return card.act(copy(m, { st: 'cleaning', rooms: card._mem.vrooms, area: 0 }), 'Starting…', calls);
    },
    go: function (card, m) {
      var id = card._config.entity;
      if (m.st === 'cleaning') return card.act(copy(m, { st: 'paused' }), 'Pausing…', [['vacuum', 'pause', { entity_id: id }]]);
      if (m.st === 'paused' || m.st === 'stuck') return card.act(copy(m, { st: 'cleaning' }), 'Resuming…', [['vacuum', 'start', { entity_id: id }]]);
      if (m.st === 'returning') return card.act(copy(m, { st: 'paused' }), 'Stopping…', [['vacuum', 'stop', { entity_id: id }]]);
      return KINDS.vacuum.start(card, m, m.rooms);
    },
    tap: function (card, m) { KINDS.vacuum.go(card, m); },
    click: function (card, b, m) {
      if (b.dataset.vroom) { if (m.st === 'cleaning' && m.rooms.length === 1 && m.rooms[0] === b.dataset.vroom) return KINDS.vacuum.go(card, m); return KINDS.vacuum.start(card, m, [b.dataset.vroom]); }
      if (b.hasAttribute('data-vgo')) return KINDS.vacuum.go(card, m);
      if (b.hasAttribute('data-vdock')) return card.act(copy(m, { st: 'returning' }), 'Sending home…', [['vacuum', 'return_to_base', { entity_id: card._config.entity }]]);
    },
    hold: function (card) {
      var sh = K.vacSheet(), id = card._config.entity;
      sh.open(card._tile, function () { return card.view(); }, function (o) {
        var m = card.model();
        if (o.power) card.act(copy(m, { power: o.power }), 'Power ' + o.power + '…', [['vacuum', 'set_fan_speed', { entity_id: id, fan_speed: o.power }]]);
        else if (o.reset) { var pt = (m.parts || []).filter(function (x) { return x.key === o.reset; })[0]; if (pt && pt.reset) { var d = pt.reset.split('.')[0]; card.act(m, pt.name + ' reset…', [[d === 'input_button' ? 'input_button' : d === 'script' ? 'script' : 'button', d === 'script' ? 'turn_on' : 'press', { entity_id: pt.reset }]]); } }
        else if (o.home) card.act(copy(m, { st: 'returning' }), 'Sending home…', [['vacuum', 'return_to_base', { entity_id: id }]]);
        else if (o.go) { if (m.st === 'docked') KINDS.vacuum.start(card, m, o.rooms); else KINDS.vacuum.go(card, m); }
        sh.draw();
      });
    }
  };

  KINDS.lock = {
    domains: ['lock'], grid: { columns: 6, rows: 3 },
    model: function (card) {
      var s = card.st(); if (!s) return null; var cfg = card._config, hs = card._hass.states;
      var door = cfg.door_entity && hs[cfg.door_entity] && hs[cfg.door_entity].state === 'on' ? 'open' : 'closed';
      var bat = cfg.battery_entity ? num(hs[cfg.battery_entity], 100) : (s.attributes.battery_level != null ? s.attributes.battery_level : null);
      return { name: cfg.name || nameOf(s), locked: s.state === 'locked' || s.state === 'locking', door: door, bat: bat == null ? '—' : Math.round(bat), by: byOf(card._hass, s), ago: agoMin(s), auto: 0, autoMin: 0, jammed: s.state === 'jammed' };
    },
    tile: function (card, w, h, m) { return K.tiles.lock(w, h); },
    after: function (card, t, m) { if (m.bat === '—') { var b = t.querySelector('[data-l="bat"]'); if (b) b.setAttribute('data-hidden', ''); } },
    draw: function (card, t, m) { K.drawLock(t, m); },
    attention: function (card, m) { return m.jammed; },
    tap: function (card, m) {
      if (K.lockKind(m) !== 'unlocked') { var t = card._tile; t.classList.remove('is-nudge'); void t.offsetWidth; t.classList.add('is-nudge'); return; }
      card.act(copy(m, { locked: true }), 'Locking…', [['lock', 'lock', { entity_id: card._config.entity }]]);
    },
    holdMs: 700, holdIf: function (m) { return K.lockKind(m) === 'locked'; },
    hold: function (card) { var m = card.model(); card.act(copy(m, { locked: false }), 'Unlocking…', [['lock', 'unlock', { entity_id: card._config.entity }]]); },
    click: function (card, b, m) { if (b.hasAttribute('data-lk')) return KINDS.lock.tap(card, m); }
  };

  /* meal times from an entity, so a schedule that shifts is followed: JSON like {"07:00": "2026-12-27"} or ["07:00", "17:00"],
     a list in the attributes (meals / times), or plain text "07:00, 11:00, 17:00". Anything unreadable falls back to the static list. */
  function mealsFrom(s) {
    if (!s) return null; var raw = s.attributes && (s.attributes.meals || s.attributes.times), list = null;
    if (Array.isArray(raw)) list = raw;
    else { try { var j = JSON.parse(s.state); list = Array.isArray(j) ? j : j && typeof j === 'object' ? Object.keys(j) : null; } catch (e) { list = String(s.state).match(/\b\d{1,2}:\d{2}\b/g); } }
    list = (list || []).map(function (x) { return typeof x === 'string' ? x : x && x.time ? x : null; }).filter(function (x) { var t = typeof x === 'string' ? x : x && x.time; return t && /^\d{1,2}:\d{2}/.test(t); });
    var seen = {}; list = list.filter(function (x) { var t = typeof x === 'string' ? x : x.time; if (seen[t]) return false; seen[t] = 1; return true; });
    return list.length ? list : null;
  }
  /* Food in the tank, only as far as the feeder really says: a percentage, a level ("Normal", "Low", "Empty"), a low-food binary sensor, or nothing (then the line is hidden). Never a made-up number. */
  function foodOf(s, id) {
    if (!s || s.state === 'unavailable' || s.state === 'unknown') return { food: 100, pct: false, label: null };
    if (domainOf(id) === 'binary_sensor') return s.state === 'on' ? { food: 10, pct: false, label: 'Food is running low' } : { food: 100, pct: false, label: 'Enough food' };
    var n = parseFloat(s.state); if (!isNaN(n) && /^\s*-?[\d.]+\s*%?\s*$/.test(s.state)) return { food: clamp(n, 0, 100), pct: true, label: null };
    var t = String(s.state).toLowerCase().replace(/[\s-]+/g, '_');
    if (/^(empty|out|none|no_food|lack|exhausted|out_of_food)$/.test(t)) return { food: 0, pct: false, label: 'Out of food' };
    if (/low|insufficient|little|short/.test(t)) return { food: 10, pct: false, label: 'Food is running low' };
    if (/^(normal|ok|full|sufficient|enough|high|good|adequate)$/.test(t)) return { food: 100, pct: false, label: 'Enough food' };
    return { food: 100, pct: false, label: 'Food: ' + s.state };
  }
  KINDS.feeder = {
    domains: ['button', 'script', 'input_button'], grid: { columns: 6, rows: 3 }, kit: 'feed', noWait: true,
    model: function (card) {
      var cfg = card._config, hs = card._hass.states, now = minsNow(), feedE = hs[cfg.entity];
      var meals = (mealsFrom(hs[cfg.meals_entity]) || cfg.meals || ['07:00', '11:00', '17:00']).map(function (x) { var o = typeof x === 'string' ? { time: x } : x; return { t: hhmmToMin(o.time), p: o.portions || cfg.portions || 1 }; }).sort(function (a, b) { return a.t - b.t; });
      var skip = cfg.skip_entity && hs[cfg.skip_entity] && hs[cfg.skip_entity].state === 'on';
      var lastT = null; if (cfg.last_fed_entity && hs[cfg.last_fed_entity]) { var d = new Date(hs[cfg.last_fed_entity].state); if (!isNaN(d)) lastT = d.getHours() * 60 + d.getMinutes(); }
      var nextI = -1; meals.forEach(function (x, i) { x.done = x.t <= now; if (!x.done && nextI < 0) nextI = i; });
      if (skip && nextI >= 0) meals[nextI].skip = true;
      if (lastT == null) { var done = meals.filter(function (x) { return x.done; }); lastT = done.length ? done[done.length - 1].t : meals[meals.length - 1].t; }
      var fl = foodOf(cfg.food_entity && hs[cfg.food_entity], cfg.food_entity), food = fl.food;
      return { name: cfg.name || nameOf(feedE, 'Pet feeder'), now: now, food: food, foodPct: fl.pct, foodLabel: fl.label, meals: meals, lastT: lastT, lastP: 1, by: 'schedule', ago: 0, portion: card._mem.portion || cfg.portions || 1, canSkip: !!cfg.skip_entity };
    },
    sig: function (m) { return m.meals.length + ''; },
    tile: function (card, w, h, m) { return K.tiles.feed(w, h, m); },
    after: function (card, t, m) { if (!m.canSkip) { var s = t.querySelector('[data-fskip]'); if (s) s.setAttribute('data-hidden', ''); } },
    draw: function (card, t, m) { K.drawFeed(t, m); },
    feed: function (card, m, n) {
      var cfg = card._config, d = domainOf(cfg.entity), calls = [];
      if (cfg.portions_entity) calls.push([domainOf(cfg.portions_entity), 'set_value', { entity_id: cfg.portions_entity, value: n }]);
      calls.push(d === 'script' ? ['script', 'turn_on', { entity_id: cfg.entity, variables: { portions: n } }] : [d, 'press', { entity_id: cfg.entity }]);
      card._mem.portion = n; K.feedPour(card._tile);
      card.act(copy(m, { lastT: m.now, food: Math.max(0, m.food - n * 2), portion: n }), 'Feeding ' + n + (n === 1 ? ' portion' : ' portions') + '…', calls);
    },
    skip: function (card, m) { var cfg = card._config; if (!cfg.skip_entity) return; card.act(m, 'Updating…', [[domainOf(cfg.skip_entity), 'toggle', { entity_id: cfg.skip_entity }]]); },
    tap: function (card) { var t = card._tile; t.classList.remove('is-nudge'); void t.offsetWidth; t.classList.add('is-nudge'); },
    click: function (card, b, m) {
      if (b.hasAttribute('data-ffeed')) return m.food > 0 && KINDS.feeder.feed(card, m, card._config.portions || 1);
      if (b.hasAttribute('data-fskip') || b.dataset.fmeal) return KINDS.feeder.skip(card, m);
    },
    hold: function (card) {
      var sh = K.feedSheet();
      sh.open(card._tile, function () { return card.view(); }, function (o) { var m = card.model(); if (o.feed) KINDS.feeder.feed(card, m, o.feed); else if (o.skip != null) KINDS.feeder.skip(card, m); sh.draw(); });
    },
    states: function (card) { var c = card._config; return [c.entity, c.food_entity, c.skip_entity, c.last_fed_entity, c.meals_entity].filter(Boolean); }
  };

  var ANG = [-50, -112, -150, -80];
  KINDS.presence = {
    domains: ['person'], grid: { columns: 6, rows: 3 }, kit: 'pres',
    people: function (card) { var c = card._config; return (c.people || (c.entity ? [c.entity] : [])).map(function (p) { return typeof p === 'string' ? { entity: p } : p; }); },
    model: function (card) {
      var cfg = card._config, hs = card._hass.states, now = minsNow();
      var ppl = KINDS.presence.people(card).map(function (p, i) {
        var s = hs[p.entity]; if (!s) return null; var nm = p.name || nameOf(s, p.entity).split(' ')[0], st = s.state;
        var km = 0; if (p.distance_entity && hs[p.distance_entity]) { var ds = hs[p.distance_entity], u = ds.attributes.unit_of_measurement; km = num(ds, 0) / (u === 'm' ? 1000 : u === 'mi' ? .621 : 1); }
        var toward = p.direction_entity && hs[p.direction_entity] && hs[p.direction_entity].state === 'towards';
        var o = { id: 'p' + i, name: nm, ini: nm.charAt(0).toUpperCase(), hue: p.color || PALETTE[i % PALETTE.length], ang: ANG[i % ANG.length], since: (now - agoMin(s) + 1440) % 1440, today: 0 };
        if (p.away_today_entity && hs[p.away_today_entity]) { var ts = hs[p.away_today_entity], tu = ts.attributes.unit_of_measurement, tv = num(ts, 0); o.today = Math.round(tu === 'h' ? tv * 60 : tu === 's' ? tv / 60 : tu === 'd' ? tv * 1440 : tv); }
        if (st === 'home') { o.st = 'home'; o.room = p.room_entity && hs[p.room_entity] ? hs[p.room_entity].state : 'Home'; }
        else if (toward && km > 0 && km < 30) { o.st = 'coming'; o.km = km; o.eta = Math.max(1, Math.round(km / .5)); }
        else { o.st = 'away'; o.km = km; o.zone = st === 'not_home' ? '' : st.charAt(0).toUpperCase() + st.slice(1); }
        return o;
      }).filter(Boolean);
      return { name: cfg.name || 'Home', now: now, people: ppl, away: !!(cfg.away_entity && hs[cfg.away_entity] && hs[cfg.away_entity].state === 'on'), guests: !!(cfg.guests_entity && hs[cfg.guests_entity] && hs[cfg.guests_entity].state === 'on') };
    },
    sig: function (m) { return m.people.map(function (p) { return p.name; }).join(','); },
    tile: function (card, w, h, m) { return K.tiles.pres(w, h, m); },
    after: function (card, t, m) { var c = card._config; t.querySelectorAll('[data-pmode]').forEach(function (b) { if (!c[b.dataset.pmode + '_entity']) b.setAttribute('data-hidden', ''); }); },
    draw: function (card, t, m) { K.drawPres(t, m); },
    mode: function (card, m, k) { var e = card._config[k + '_entity']; if (!e) return; var pv = copy(m); pv[k] = !m[k]; card.act(pv, (k === 'away' ? 'Away mode ' : 'Guests ') + (pv[k] ? 'on…' : 'off…'), [[domainOf(e), 'toggle', { entity_id: e }]]); },
    tap: function (card) { card.hold(); },
    click: function (card, b, m) { if (b.dataset.pmode) return KINDS.presence.mode(card, m, b.dataset.pmode); if (b.dataset.pp) return card.hold(); },
    hold: function (card) { var sh = K.presSheet(); sh.open(card._tile, function () { return card.view(); }, function (o) { if (o.mode) KINDS.presence.mode(card, card.model(), o.mode); sh.draw(); }); },
    states: function (card) { var c = card._config, out = [c.away_entity, c.guests_entity]; KINDS.presence.people(card).forEach(function (p) { out.push(p.entity, p.distance_entity, p.direction_entity, p.room_entity, p.away_today_entity); }); return out.filter(Boolean); }
  };

  /* Apps the TV card knows: name, Android TV package, colours, icon (Simple Icons path, CC0; Disney+ from Arcticons, CC BY-SA 4.0) or a monogram, names it answers to, and a launch link.
     Android TV no longer opens most apps by package (Google Play change), so a link (play_media type url) is tried first. */
  var APPCAT = [
    ["youtube", "YouTube", "com.google.android.youtube.tv", "#ff3b30", "#ff9d5c", "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z", ["youtube"], "https://www.youtube.com"],
    ["netflix", "Netflix", "com.netflix.ninja", "#e50914", "#7a1238", "m5.398 0 8.348 23.602c2.346.059 4.856.398 4.856.398L10.113 0H5.398zm8.489 0v9.172l4.715 13.33V0h-4.715zM5.398 1.5V24c1.873-.225 2.81-.312 4.715-.398V14.83L5.398 1.5z", ["netflix"], "https://www.netflix.com/title"],
    ["spotify", "Spotify", "com.spotify.tv.android", "#1ed760", "#178f86", "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z", ["spotify"], "spotify://"],
    ["appletv", "Apple TV", "com.apple.atve.androidtv.appletv", "#a1a1aa", "#5b5b66", "M20.57 17.735h-1.815l-3.34-9.203h1.633l2.02 5.987c.075.231.273.9.586 2.012l.297-.997.33-1.006 2.094-6.004H24zm-5.344-.066a5.76 5.76 0 0 1-1.55.207c-1.23 0-1.84-.693-1.84-2.087V9.646h-1.063V8.532h1.121V7.081l1.476-.602v2.062h1.707v1.113H13.38v5.805c0 .446.074.75.214.932.14.182.396.264.75.264.207 0 .495-.041.883-.115zm-7.29-5.343c.017 1.764 1.55 2.358 1.567 2.366-.017.042-.248.842-.808 1.658-.487.71-.99 1.418-1.79 1.435-.783.016-1.03-.462-1.93-.462-.89 0-1.17.445-1.913.478-.758.025-1.344-.775-1.838-1.484-.998-1.451-1.765-4.098-.734-5.88.51-.89 1.426-1.451 2.416-1.46.75-.016 1.468.512 1.93.512.461 0 1.327-.627 2.234-.536.38.016 1.452.157 2.136 1.154-.058.033-1.278.743-1.27 2.219M6.468 7.988c.404-.495.685-1.18.61-1.864-.585.025-1.294.388-1.723.883-.38.437-.71 1.138-.619 1.806.652.05 1.328-.338 1.732-.825Z", ["apple tv", "apple tv+", "appletv"], "https://tv.apple.com"],
    ["disney", "Disney+", "com.disney.disneyplus", "#1a6bff", "#0b2a7a", {"vb": "0 0 48 48", "body": "<path   stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M7 11.15c-2.68-.3-2.5-1.15-2.5-1.58s.87-2.08 8.91-2.08c9.63 0 30.09 7.26 30.09 20s-17.88 9.82-21.42 9S9.85 32 9.85 28.18c0-2.78 7.13-4.35 14.59-4.35s10 2.09 10 4c0 .84-.4 1.84-2.3 2.38\"/><path   stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"M21.66 15.3a190 190 0 0 0 0 25.21\"/>"}, ["disney", "disney+", "disney plus"], "https://www.disneyplus.com"],
    ["hbomax", "HBO Max", "com.wbd.stream", "#7b5cff", "#2a1a7a", "M7.042 16.896H4.414v-3.754H2.708v3.754H.01L0 7.22h2.708v3.6h1.706v-3.6h2.628zm12.043.046C21.795 16.94 24 14.689 24 11.978a4.89 4.89 0 0 0-4.915-4.92c-2.707-.002-4.09 1.991-4.432 2.795.003-1.207-1.187-2.632-2.58-2.634H7.59v9.674l4.181.001c1.686 0 2.886-1.46 2.888-2.713.385.788 1.72 2.762 4.427 2.76zm-7.665-3.936c.387 0 .692.382.692.817 0 .435-.305.817-.692.817h-1.33v-1.634zm.005-3.633c.387 0 .692.382.692.817 0 .436-.305.818-.692.818h-1.33V9.373zm1.77 2.607c.305-.039.813-.387.992-.61-.063.276-.068 1.074.006 1.35-.204-.314-.688-.701-.998-.74zm3.43 0a2.462 2.462 0 1 1 4.924 0 2.462 2.462 0 0 1-4.925 0zm2.462 1.936a1.936 1.936 0 1 0 0-3.872 1.936 1.936 0 0 0 0 3.872Z", ["hbo", "hbo max", "max", "hbomax"], "https://play.max.com"],
    ["sweettv", "Sweet.tv", "tv.sweet.tvplayer", "#ff2d7a", "#7a1240", "S", ["sweet tv", "sweet.tv", "sweettv"], "https://sweet.tv"],
    ["plex", "Plex", "com.plexapp.android", "#ebaf00", "#8a5a00", "M3.987 8.409c-.96 0-1.587.28-2.12.933v-.72H0v8.88s.038.018.127.037c.138.03.821.187 1.331-.249.441-.377.542-.814.542-1.318v-1.283c.533.573 1.147.813 2 .813 1.84 0 3.253-1.493 3.253-3.48 0-2.12-1.36-3.613-3.266-3.613Zm16.748 5.595.406.591c.391.614.894.906 1.492.908.621-.012 1.064-.562 1.226-.755 0 0-.307-.27-.686-.72-.517-.614-1.214-1.755-1.24-1.803l-1.198 1.779Zm-3.205-1.955c0-2.08-1.52-3.64-3.52-3.64s-3.467 1.587-3.467 3.573a3.48 3.48 0 0 0 3.507 3.52c1.413 0 2.626-.84 3.253-2.293h-2.04l-.093.093c-.427.4-.72.533-1.227.533-.787 0-1.373-.506-1.453-1.266h4.986c.04-.214.054-.307.054-.52Zm-7.671-.219c0 .769.11 1.701.868 2.722l.056.069c-.306.526-.742.88-1.248.88-.399 0-.814-.211-1.138-.579a2.177 2.177 0 0 1-.538-1.441V6.409H9.86l-.001 5.421Zm9.283 3.46h-2.39l2.247-3.332-2.247-3.335h2.39l2.248 3.335-2.248 3.332Zm1.593-1.286Zm-17.162-.342c-.933 0-1.68-.773-1.68-1.72s.76-1.666 1.68-1.666c.92 0 1.68.733 1.68 1.68 0 .946-.733 1.706-1.68 1.706Zm18.361-1.974L24 8.622h-2.391l-.87 1.293 1.195 1.773Zm-9.404-.466c.16-.706.72-1.133 1.493-1.133.773 0 1.373.467 1.507 1.133h-3Z", ["plex"], ""],
    ["kodi", "Kodi", "org.xbmc.kodi", "#17b2e7", "#0d5f7a", "M12.03.047c-.226 0-.452.107-.669.324-.922.922-1.842 1.845-2.763 2.768-.233.233-.455.48-.703.695-.31.267-.405.583-.399.988.02 1.399.008 2.799.008 4.198 0 1.453-.002 2.907 0 4.36 0 .11.002.223.03.327.087.337.303.393.546.15 1.31-1.31 2.618-2.622 3.928-3.933l4.449-4.453c.43-.431.43-.905 0-1.336L12.697.37c-.216-.217-.442-.324-.668-.324zm7.224 7.23c-.223 0-.445.104-.65.309L14.82 11.37c-.428.429-.427.895 0 1.322l3.76 3.766c.44.44.908.44 1.346.002 1.215-1.216 2.427-2.433 3.644-3.647.182-.18.353-.364.43-.615v-.33c-.077-.251-.246-.436-.428-.617-1.224-1.22-2.443-2.445-3.666-3.668-.205-.205-.429-.307-.652-.307zM4.18 7.611c-.086.014-.145.094-.207.157L.209 11.572c-.28.284-.278.677.004.96l2.043 2.046c.59.59 1.177 1.182 1.767 1.772.169.168.33.139.416-.084.044-.114.062-.242.063-.364.004-1.283.004-2.567.004-3.851h-.002V8.184c0-.085-.01-.169-.022-.252-.019-.135-.072-.258-.207-.309a.186.186 0 0 0-.095-.012zm7.908 6.838c-.224 0-.447.106-.656.315L7.66 18.537c-.433.434-.433.899.002 1.334 1.215 1.216 2.43 2.43 3.643 3.649.18.18.361.354.611.433h.33c.244-.069.423-.226.598-.402 1.222-1.23 2.45-2.453 3.676-3.68.43-.43.427-.905-.004-1.338l-3.772-3.773c-.208-.208-.432-.311-.656-.31z", ["kodi"], ""],
    ["twitch", "Twitch", "tv.twitch.android.app", "#9146ff", "#3d1a7a", "M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z", ["twitch"], "https://www.twitch.tv"],
    ["prime", "Prime Video", "com.amazon.amazonvideo.livingroom", "#1fa1e0", "#0f4c75", "P", ["prime video", "prime", "amazon prime"], "https://app.primevideo.com"]
  ];
  /* Android TV reports the app as a package id: name the common ones, and never show a raw package. */
  var PKG = { 'com.google.android.youtube.tv': 'YouTube', 'com.google.android.youtube.tvkids': 'YouTube Kids', 'com.google.android.youtube.tvmusic': 'YouTube Music', 'com.netflix.ninja': 'Netflix', 'com.spotify.tv.android': 'Spotify',
    'com.plexapp.android': 'Plex', 'org.xbmc.kodi': 'Kodi', 'com.amazon.amazonvideo.livingroom': 'Prime Video', 'com.disney.disneyplus': 'Disney+', 'com.hbo.hbonow': 'HBO Max', 'com.wbd.stream': 'HBO Max', 'tv.twitch.android.app': 'Twitch', 'tv.sweet.tvplayer': 'Sweet.tv',
    'com.apple.atve.androidtv.appletv': 'Apple TV', 'com.google.android.tvlauncher': 'Home', 'com.google.android.apps.tv.launcherx': 'Home', 'com.mitv.tvhome.atv': 'Home', 'com.android.tv.settings': 'Settings', 'com.google.android.videos': 'Google TV',
    'org.videolan.vlc': 'VLC', 'com.google.android.apps.youtube.music': 'YouTube Music', 'ru.kinopoisk.tv': 'Kinopoisk', 'com.megogo.application': 'Megogo' };
  function isPkg(x) { return /^[a-z][\w]*(\.[\w]+){2,}$/i.test(String(x || '')); }
  function appLabel(x) { if (!x) return ''; if (PKG[x]) return PKG[x]; return isPkg(x) ? '' : x; }
  var F = { PAUSE: 1, VOLUME_SET: 4, VOLUME_MUTE: 8, PLAY_MEDIA: 512, VOLUME_STEP: 1024, SELECT_SOURCE: 2048, PLAY: 16384 };
  function appFind(x) { var k = String(x || '').toLowerCase().trim(); for (var i = 0; i < APPCAT.length; i++) { var a = APPCAT[i]; if (a[0] === k || a[1].toLowerCase() === k || a[6].indexOf(k) >= 0 || (a[2] && a[2] === k)) return a; } return null; }
  var KEYS = { up: 'DPAD_UP', down: 'DPAD_DOWN', left: 'DPAD_LEFT', right: 'DPAD_RIGHT', ok: 'DPAD_CENTER', back: 'BACK', home: 'HOME' };
  KINDS.media_player = {
    domains: ['media_player'], grid: { columns: 6, rows: 3 }, kit: 'tv',
    /* up to 8 apps: from the card's "apps" setting (names, keys or objects), else the TV's source list, else YouTube, Netflix, Spotify */
    apps: function (card, s) {
      var list = card._config.apps;
      if (!list || !list.length) { var src = (s && s.attributes.source_list) || []; list = src.filter(function (x) { return appFind(x); }).slice(0, 4); if (!list.length) list = ['youtube', 'netflix', 'spotify']; }
      return list.slice(0, 8).map(function (x, i) { var o = typeof x === 'string' ? { name: x } : x, c = appFind(o.key || o.name || o.package) || null;
        var col = o.color || (c ? c[3] : PALETTE[i % 6]);
        return { key: 'a' + i, id: c ? c[0] : null, name: o.name && !c ? o.name : c ? (o.label || c[1]) : o.name, source: o.source || (c ? c[1] : o.name), pkg: o.package || o.app_id || (c && c[2]) || (isPkg(o.source) ? o.source : null),
          link: o.link || o.url || (c && c[7]) || null, icon: o.icon_url ? { url: o.icon_url } : o.icon_path || (c ? c[5] : null), color: col, color2: c ? c[4] : PALETTE[(i + 2) % 6], action: o.action, data: o.data }; });
    },
    model: function (card) {
      var s = card.st(); if (!s) return null; var a = s.attributes, apps = KINDS.media_player.apps(card, s), on = ['off', 'standby', 'unavailable', 'unknown'].indexOf(s.state) < 0;
      var rawApp = a.app_id || a.app_name || a.source || '', label = appLabel(a.app_name) || appLabel(a.source) || appLabel(a.app_id), cur = String(rawApp).toLowerCase(), lab = label.toLowerCase();
      var hit = apps.filter(function (x) { return x.name.toLowerCase() === lab || String(x.source).toLowerCase() === cur || (x.pkg && x.pkg.toLowerCase() === cur); })[0];
      if (hit) card._mem.app = hit.key;
      var title = appLabel(a.media_title) || label; if (title === 'Home') title = 'Home screen';
      /* Android TV only says "on": treat it as playing unless it says paused, so the card doesn't sit on "Paused" */
      var playing = on && s.state !== 'paused' && s.state !== 'idle' ? true : s.state === 'playing';
      return { name: card._config.name || nameOf(s), on: on, app: card._mem.app || apps[0].key, title: title || (on ? 'On' : ''), playing: playing, vol: a.volume_level != null ? Math.round(a.volume_level * 100) : (card._mem.vol || 20), muted: !!a.is_volume_muted, by: byOf(card._hass, s), ago: agoMin(s), apps: apps, appName: hit ? hit.name : label === 'Home' ? '' : label, feat: a.supported_features || 0, st: s.state };
    },
    ctx: function (m) { K.TVAPPS.length = 0; m.apps.forEach(function (x) { K.TVAPPS.push([x.key, x.name, x.color, x.color2, x.icon]); }); },
    sig: function (m) { return m.apps.map(function (x) { return x.name; }).join(','); },
    tile: function (card, w, h, m) { return K.tiles.tv(w, h, m); },
    draw: function (card, t, m) { K.drawTv(t, m); },
    tap: function (card, m) { card.act(copy(m, { on: !m.on, playing: !m.on }), m.on ? 'Turning off…' : 'Turning on…', [['media_player', m.on ? 'turn_off' : 'turn_on', { entity_id: card._config.entity }]]); },
    /* how to open an app: your own action, then select_source if the TV has it, then play_media with the app's package (Android TV) */
    openCall: function (card, m, a) {
      var id = card._config.entity;
      if (a.action) { var c = a.action.split('.'); return [c[0], c[1], copy({ entity_id: id }, a.data || {})]; }
      var st = card.st(), src = (st && st.attributes.source_list) || [], inSrc = src.filter(function (x) { return x.toLowerCase() === String(a.source).toLowerCase() || x.toLowerCase() === a.name.toLowerCase(); })[0];
      if ((m.feat & F.SELECT_SOURCE) && (inSrc || !a.link)) return ['media_player', 'select_source', { entity_id: id, source: inSrc || a.source }];   /* the TV's own source list first */
      if ((m.feat & F.PLAY_MEDIA) && a.link) return ['media_player', 'play_media', { entity_id: id, media_content_type: 'url', media_content_id: a.link }];
      if ((m.feat & F.PLAY_MEDIA) && a.pkg) return ['media_player', 'play_media', { entity_id: id, media_content_type: 'app', media_content_id: a.pkg }];
      return ['media_player', 'select_source', { entity_id: id, source: a.source }];
    },
    app: function (card, m, key) { var a = m.apps.filter(function (x) { return x.key === key; })[0]; if (!a) return;
      card._mem.app = key; card.act(copy(m, { on: true, app: key, playing: true, title: a.name }), 'Opening ' + a.name + '…', [KINDS.media_player.openCall(card, m, a)]); },
    /* volume: one volume_set when the TV has it; otherwise step towards the target and stop once the TV reports it, at most 40 steps */
    vol: function (card, m, v) {
      var id = card._config.entity; v = clamp(v, 0, 100); card._mem.vol = v;
      if (m.feat & F.VOLUME_SET || !(m.feat & F.VOLUME_STEP)) return card.act(copy(m, { vol: v, muted: false }), 'Volume ' + v + '…', [['media_player', 'volume_set', { entity_id: id, volume_level: v / 100 }]]);
      if (v === m.vol) return;
      var up = v > m.vol, run = (card._volRun = (card._volRun || 0) + 1), n = 0;
      card.act(copy(m, { vol: v, muted: false }), 'Volume ' + v + '…', []);
      var cur = function () { var s = card._hass && card._hass.states[id]; return s && s.attributes.volume_level != null ? Math.round(s.attributes.volume_level * 100) : null; };
      /* one step at a time: wait until the TV reports the new level (or 1.5 s) before deciding on the next, so it never overshoots */
      (function step() {
        if (run !== card._volRun || !card._hass) return;
        var now = cur();
        if (n >= 40 || (now != null && (up ? now >= v : now <= v))) return;
        n++; card.call('media_player', up ? 'volume_up' : 'volume_down', { entity_id: id }).then(function () {
          var t0 = Date.now();
          (function wait() { if (run !== card._volRun) return; var x = cur(); if (x !== now || Date.now() - t0 > 1500) return setTimeout(step, 60); setTimeout(wait, 80); })();
        }, function () { card._volRun++; });
      })();
    },
    click: function (card, b, m) {
      if (b.dataset.tvapp) return KINDS.media_player.app(card, m, b.dataset.tvapp);
      if (b.dataset.tvv) { if (!m.on) return; var up = +b.dataset.tvv > 0; return card.act(copy(m, { vol: clamp(m.vol + (up ? 2 : -2), 0, 100), muted: false }), up ? 'Louder…' : 'Quieter…', [['media_player', up ? 'volume_up' : 'volume_down', { entity_id: card._config.entity }]]); }
    },
    hold: function (card) {
      var sh = K.tvSheet(), id = card._config.entity, rem = card._config.remote_entity;
      sh.open(card._tile, function () { return card.view(); }, function (o) {
        var m = card.model();
        if (o.live) { card._showLive(copy(m, { vol: o.vol, muted: false })); return sh.draw(); }
        if (o.commit) { var p = card._live; card._live = null; if (p) KINDS.media_player.vol(card, m, p.vol); return sh.draw(); }
        if (o.power) KINDS.media_player.tap(card, m);
        /* a TV that only says "on" never confirms play/pause, so just send it instead of waiting for an answer */
        else if (o.play) { if (m.st === 'on') card.call('media_player', 'media_play_pause', { entity_id: id }); else card.act(copy(m, { playing: !m.playing }), m.playing ? 'Pausing…' : 'Playing…', [['media_player', 'media_play_pause', { entity_id: id }]]); }
        else if (o.mute) card.act(copy(m, { muted: !m.muted }), m.muted ? 'Unmuting…' : 'Muting…', [['media_player', 'volume_mute', { entity_id: id, is_volume_muted: !m.muted }]]);
        else if (o.app) KINDS.media_player.app(card, m, o.app);
        else if (o.key) { if (rem) card.call('remote', 'send_command', { entity_id: rem, command: KEYS[o.key] || o.key }); return; }
        sh.draw();
      });
      if (!rem) sh.el.querySelectorAll('[data-rk]').forEach(function (b) { b.disabled = true; });
    }
  };

  KINDS.timer = {
    domains: ['timer'], grid: { columns: 12, rows: 3 }, wet: true,
    model: function (card) {
      var s = card.st(); if (!s) return null; var a = s.attributes, cfg = card._config, run = s.state === 'active' || s.state === 'paused';
      var total = durToMin(a.duration) || cfg.minutes || 60, left = 0;
      if (s.state === 'active' && a.finishes_at) left = Math.max(0, Math.ceil((new Date(a.finishes_at).getTime() - Date.now()) / 60000));
      else if (s.state === 'paused' && a.remaining) left = durToMin(a.remaining);
      return { name: cfg.name || nameOf(cfg.device && card._hass.states[cfg.device], nameOf(s)), running: run, left: left, total: Math.max(total, left), end: minsNow() + left };
    },
    tile: function (card, w, h, m) {
      var cfg = card._config, html = K.tiles.timer(w, h), presets = cfg.presets || [15, 30, 60, 120];
      html = html.replace('>Humidifier<', '>' + m.name.replace(/</g, '&lt;') + '<').replace('aria-label="Humidifier timer"', 'aria-label="' + m.name.replace(/"/g, '') + ' timer"');
      return html.replace(/<div class="ch-tm__presets ch-presets" data-presets>.*?<\/div>/, '<div class="ch-tm__presets ch-presets" data-presets>' + presets.slice(0, 4).map(function (p) { return '<button data-min="' + p + '">' + (p < 60 ? p + 'm' : p / 60 + 'h') + '</button>'; }).join('') + '</div>');
    },
    draw: function (card, t, m) {
      /* the kit's timer, drawn for this card only (the kit's own timer draws the whole page) */
      var f = m.running && m.total ? m.left / m.total : 0, set = function (k, v) { var e = t.querySelector('[data-t="' + k + '"]'); if (e) e.textContent = v; };
      var w = t.querySelector('.ch-water'); if (w && !t.closest('[data-busy]')) w.style.height = (f * 100) + '%';
      t.classList.toggle('is-off', !m.running); var ic = t.querySelector('.ch-icon'); if (ic) ic.setAttribute('data-hue', m.running ? (card._config.hue || 'blue') : 'neutral');
      var def = card._config.minutes || 60;
      set('endline', m.running ? 'Off at ' + K.fm(m.end) : 'Tap for ' + K.dur(def).replace(' min', 'm'));
      set('n', m.running ? (m.left >= 60 ? Math.floor(m.left / 60) + ':' + String(m.left % 60).padStart(2, '0') : m.left) : 'Off');
      set('unit', m.running ? (m.left >= 60 ? 'h' : 'min') : '');
      t.querySelectorAll('[data-go]').forEach(function (b) { b.textContent = m.running ? 'Stop' : 'Start ' + (def < 60 ? def + 'm' : def / 60 + ' h'); });
      t.querySelectorAll('[data-presets] button').forEach(function (b) { b.setAttribute('aria-pressed', m.running && +b.dataset.min === m.total); });
      t.querySelectorAll('[data-plus]').forEach(function (b) { b.disabled = !m.running; });
    },
    start: function (card, m, mins) {
      var c = card._config, calls = []; if (c.device) calls.push(['homeassistant', 'turn_on', { entity_id: c.device }]);
      calls.push(['timer', 'start', { entity_id: c.entity, duration: secs(mins) }]);
      card.act(copy(m, { running: true, left: mins, total: mins, end: minsNow() + mins }), 'Setting ' + K.dur(mins) + '…', calls, { water: 100 });
    },
    stop: function (card, m) { var c = card._config, calls = [['timer', 'cancel', { entity_id: c.entity }]]; if (c.device && c.stop_turns_off !== false) calls.push(['homeassistant', 'turn_off', { entity_id: c.device }]); card.act(copy(m, { running: false, left: 0 }), 'Stopping…', calls, { water: 0 }); },
    tap: function (card, m) { if (m.running) KINDS.timer.stop(card, m); else KINDS.timer.start(card, m, card._config.minutes || 60); },
    click: function (card, b, m) {
      if (b.dataset.min) return KINDS.timer.start(card, m, +b.dataset.min);
      if (b.hasAttribute('data-go')) return KINDS.timer.tap(card, m);
      if (b.hasAttribute('data-plus') && m.running) return card.act(copy(m, { left: m.left + 15, total: Math.max(m.total, m.left + 15), end: m.end + 15 }), 'Adding 15 min…', [['timer', 'change', { entity_id: card._config.entity, duration: '00:15:00' }]], { water: Math.round((m.left + 15) / Math.max(m.total, m.left + 15) * 100) });
    },
    states: function (card) { return [card._config.entity, card._config.device].filter(Boolean); }
  };
  var ALIAS = { ac: 'climate', climate: 'climate', hum: 'humidifier', vac: 'vacuum', tv: 'media_player', media: 'media_player', pres: 'presence', person: 'presence', feed: 'feeder', switch: 'light' };
  function kindOf(cfg) {
    var k = cfg.kind ? (ALIAS[cfg.kind] || cfg.kind) : null; if (k && KINDS[k]) return k;
    if (cfg.entities) return 'room'; if (cfg.people) return 'presence';
    var d = domainOf(cfg.entity); for (var n in KINDS) if (n !== 'room' && n !== 'feeder' && KINDS[n].domains.indexOf(d) >= 0) return n;
    return null;
  }

  /* ---------- the card ---------- */
  class CalmHomeCard extends HTMLElement {
    constructor() { super(); this._mem = {}; this._live = null; this.pending = null; this._lock = ''; }
    static getStubConfig(hass) { return stub(hass, this.KIND); }
    static getConfigElement() { return document.createElement('calm-home-card-editor'); }
    setConfig(cfg) {
      if (!cfg) throw new Error('Missing configuration');
      var c = copy(cfg); if (this.constructor.KIND && !c.kind) c.kind = this.constructor.KIND;
      var k = kindOf(c); if (!k) throw new Error('Calm Home: set "kind" or an entity (light, climate, humidifier, vacuum, lock, media_player, timer, person).');
      if (k === 'room' && !(c.entities && c.entities.length)) throw new Error('Calm Home room: add "entities" (a list of lights).');
      if (k === 'presence' && !(c.people || c.entity)) throw new Error('Calm Home presence: add "people" (a list of person entities).');
      if (k !== 'room' && k !== 'presence' && !c.entity) throw new Error('Calm Home ' + k + ': add "entity".');
      this._config = c; this._kind = k; this._K = KINDS[k]; this._sig = null; if (this._hass) this.render();
    }
    set hass(h) { var first = !this._hass; this._hass = h; if (!this._config) return; if (first || !this._tile) this.render(); else this.update(); }
    get hass() { return this._hass; }
    getCardSize() { return (this._config && this._config.rows) || this._K.grid.rows; }
    getGridOptions() { var g = this._K ? this._K.grid : { columns: 6, rows: 3 }; return { columns: g.columns, rows: g.rows, min_columns: 4, min_rows: 2 }; }
    connectedCallback() { if (this._kind === 'timer') { var self = this; this._tick = setInterval(function () { if (self._tile) self.update(); }, 20000); } }
    disconnectedCallback() { clearInterval(this._tick); if (this._sheet && this._sheet.tile === this._tile) this._sheet.close(); }
    st() { return this._hass.states[this._config.entity]; }
    ids() { return this._K.states ? this._K.states(this) : [this._config.entity].concat(['door_entity', 'battery_entity', 'water_entity', 'humidity_entity', 'temperature_entity', 'area_entity'].map(function (k) { return this._config[k]; }, this)).filter(Boolean); }
    stamp() { var hs = this._hass.states; return this.ids().map(function (id) { var s = hs[id]; return s ? s.state + '@' + s.last_updated + JSON.stringify(s.attributes).length : '-'; }).join('|'); }
    model() { var K2 = this._K, m = K2.model(this); if (m && K2.ctx) K2.ctx(m); return m; }
    view() { return this._live || (this.pending && this.pending.preview) || this.model(); }
    dark() { var t = this._config.theme; if (t === 'dark') return true; if (t === 'light') return false; return !!(this._hass.themes && this._hass.themes.darkMode); }
    size() { var r = this.getBoundingClientRect(), cell = 64; return { w: clamp(Math.round((r.width + 8) / (cell * 0.93)) || 3, 2, 6), h: clamp(Math.round((r.height + 8) / cell) || 3, 2, 6) }; }
    render() {
      ensureGlobal();
      if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
      var m = this.model();
      if (!m) { this.shadowRoot.innerHTML = '<style>' + CARD_CSS + '</style><div class="cfgerr">Calm Home: entity not found: ' + (this._config.entity || '') + '</div>'; this._tile = null; return; }
      var g = this.getGridOptions(), w = Math.round((this._config.columns || g.columns) / 2), h = this._config.rows || g.rows;
      this.shadowRoot.innerHTML = '<style>' + CSS_SHADOW + CARD_CSS + '</style><div class="wrap" data-theme="' + (this.dark() ? 'dark' : 'light') + '">' + this._K.tile(this, w, h, m) + '</div>';
      this._wrap = this.shadowRoot.querySelector('.wrap'); this._tile = this._wrap.firstElementChild; this._sig = this._K.sig ? this._K.sig(m) : '';
      if (this._config.name && this._kind !== 'timer') { var n = this._tile.querySelector('.ch-tm__name'); if (n) n.textContent = this._config.name; }
      if (this._config.icon_color) this._tile.style.setProperty('--c', this._config.icon_color);
      if (this._K.after) this._K.after(this, this._tile, m);
      this.wire(); this._stamp = this.stamp(); this.draw(m);
    }
    update() {
      if (!this._tile) return this.render();
      var m = this.model(); if (!m) return this.render();
      if (this._K.sig && this._K.sig(m) !== this._sig) return this.render();
      this._wrap.setAttribute('data-theme', this.dark() ? 'dark' : 'light');
      var st = this.stamp();
      if (this.pending && st !== this.pending.stamp) {
        /* Several lights report one by one: hold the target until all of them match it, so the card never flips back midway.
           If some never match, let go 8 s after the first one answered. */
        if (this._K.matches && !this._K.matches(this.pending.preview, m)) {
          var self = this, pid = this.pending.id; this.pending.stamp = st;
          if (!this.pending.soft) { this.pending.soft = 1; clearTimeout(this._to); this._to = setTimeout(function () { if (self.pending && self.pending.id === pid) self.settle(); }, 8000); }
        } else this.settle();
      }
      this._stamp = st;
      this.draw(this._live || (this.pending && this.pending.preview) || m);
    }
    draw(m) {
      var t = this._tile; if (!t) return; var K2 = this._K; if (K2.ctx) K2.ctx(m);
      K2.draw(this, t, m);
      var s = this.st && this._config.entity ? this._hass.states[this._config.entity] : null, state = '';
      if (this.pending) state = 'loading';
      else if (this._lock) state = this._lock;
      else if (s && (s.state === 'unavailable' || s.state === 'unknown')) state = 'unavailable';
      else if (K2.attention && K2.attention(this, m)) state = 'attention';
      else if (this._kind === 'vacuum' && m.st === 'stuck') state = 'attention';
      var an = state === 'attention' && m ? JSON.stringify([m.st, m.fault || 0, m.note || 0, m.part || 0]) : '';
      if (an !== this._an) { this._an = an; this._state = null; }
      if (state !== this._state || (state === 'loading' && this.pending && this.pending.note !== this._note)) { this._state = state; this._note = this.pending && this.pending.note; K.setState(t, state || null, this._note); }
      if (this._sheet && this._sheet.tile === t && this._sheet.draw) { try { this._sheet.draw(); } catch (e) { } }
    }
    _showLive(pv) { this._live = pv; this._tile.classList.add('is-drag'); this.draw(pv); }
    call(d, s, data) { return this._hass.callService(d, s, data); }
    /* One continuous motion: the change shows on tap, HA catches up, the confirm only lets it finish. The last change wins. */
    act(preview, note, calls, opts) {
      opts = opts || {}; var self = this, t = this._tile;
      if (this._lock === 'noresp') this._lock = '';
      this._live = null; t.classList.remove('is-drag');
      this.pending = { preview: preview, note: note, stamp: this.stamp(), id: Date.now() };
      var id = this.pending.id;
      t.classList.add('is-pouring');
      if (opts.glow === 'on') { t.classList.remove('is-filled', 'is-done-off'); t.classList.add('is-warming'); }
      if (opts.glow === 'off') { t.classList.add('is-gather-start'); void t.offsetWidth; t.classList.remove('is-gather-start'); t.classList.add('is-dimming'); }
      if (opts.water != null) { var wv = t.querySelector('.ch-water'); if (wv) { wv.style.transition = 'height 2400ms cubic-bezier(.25,.6,.35,1)'; wv.style.height = opts.water + '%'; this._wrap.setAttribute('data-busy', ''); } }
      this._glow = opts.glow || null;
      this.draw(preview);
      var fail = function () { if (!self.pending || self.pending.id !== id) return; self.pending = null; self._lock = 'noresp'; self.finish(); self.draw(self.model()); };
      (calls || []).reduce(function (p, c) { return p.then(function () { return self.call(c[0], c[1], c[2]); }); }, Promise.resolve()).catch(fail);
      if (this._K.noWait) setTimeout(function () { if (self.pending && self.pending.id === id) self.settle(); }, 1400);
      clearTimeout(this._to); this._to = setTimeout(fail, (this._config.timeout || 10) * 1000);
    }
    settle() { this.pending = null; clearTimeout(this._to); this.finish(); var m = this.model(); if (m) this.draw(m); }
    finish() {
      var t = this._tile, g = this._glow, w = this._wrap; this._glow = null;
      setTimeout(function () { t.classList.remove('is-pouring'); }, 1600);
      if (w && w.hasAttribute('data-busy')) setTimeout(function () { w.removeAttribute('data-busy'); var wv = t.querySelector('.ch-water'); if (wv) wv.style.transition = ''; }, 2400);
      if (g === 'on') { t.classList.remove('is-warming'); t.classList.add('is-filled'); }
      if (g === 'off') { t.classList.remove('is-dimming'); t.classList.add('is-done-off'); }
      setTimeout(function () { t.classList.remove('is-filled', 'is-done-off'); }, 900);
    }
    hold() { if (!this._K.hold) return; this._sheet = null; this._K.hold(this); this._sheet = this._sheetFor(); }
    _sheetFor() { var map = { light: K.lightSheet, climate: K.acSheet, humidifier: K.humSheet, vacuum: K.vacSheet, feeder: K.feedSheet, presence: K.presSheet, media_player: K.tvSheet, room: K.roomSheet }; return map[this._kind] ? map[this._kind]() : null; }
    wire() {
      var self = this, t = this._tile, K2 = this._K, g = null, suppress = false;
      var blocked = function () { return self._state === 'unavailable'; };
      t.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      t.addEventListener('pointerdown', function (e) {
        if (blocked() || e.button > 0) return;
        var onBtn = e.target.closest('button'), m = self.view(), r = t.getBoundingClientRect();
        g = { x: e.clientX, y: e.clientY, w: r.width, moved: false, drag: false, btn: !!onBtn, v0: K2.drag && K2.drag.ok(m) ? K2.drag.value(m) : null };
        var lockHold = K2.holdIf && K2.holdIf(m);
        if (onBtn && !(lockHold && onBtn.hasAttribute('data-lk'))) return;
        if (!K2.hold) return;
        if (K2.holdIf && !lockHold) return;
        t.style.setProperty('--px', (e.clientX - r.left) + 'px'); t.style.setProperty('--py', (e.clientY - r.top) + 'px');
        t.classList.add(lockHold ? 'is-holding' : 'is-pressing');
        g.hold = setTimeout(function () {
          if (!g || g.moved) return; t.classList.remove('is-pressing', 'is-holding'); suppress = true;
          if (!lockHold) { t.classList.add('is-held'); setTimeout(function () { t.classList.remove('is-held'); }, 420); }
          if (navigator.vibrate) navigator.vibrate(8); g = null; self.hold(); setTimeout(function () { suppress = false; }, 450);
        }, K2.holdMs || 480);
      });
      t.addEventListener('pointermove', function (e) {
        if (!g) return; var dx = e.clientX - g.x, dy = e.clientY - g.y;
        if (!g.moved && Math.hypot(dx, dy) > 8) { g.moved = true; clearTimeout(g.hold); t.classList.remove('is-pressing', 'is-holding'); if (g.v0 != null && !g.btn && Math.abs(dx) > Math.abs(dy)) { g.drag = true; try { t.setPointerCapture(e.pointerId); } catch (x) { } } }
        if (g.drag) { var m = self.model(), v = K2.drag.at(m, g.v0, dx / g.w); g.v = v; self._showLive(K2.drag.preview(m, v)); }
      });
      var end = function () {
        if (!g) return; clearTimeout(g.hold); t.classList.remove('is-pressing', 'is-holding');
        if (g.moved && !g.drag) { suppress = true; setTimeout(function () { suppress = false; }, 80); }   /* a drag that went nowhere is not a tap */
        if (g.drag) { suppress = true; setTimeout(function () { suppress = false; }, 50); var v = g.v, m = self.model(); self._live = null; t.classList.remove('is-drag'); if (v != null && v !== g.v0) K2.drag.commit(self, m, v); else self.draw(m); }
        g = null;
      };
      t.addEventListener('pointerup', end); t.addEventListener('pointercancel', end); t.addEventListener('pointerleave', function () { if (g && !g.drag) end(); });
      t.addEventListener('click', function (e) {
        if (suppress) { suppress = false; return; }
        if (blocked()) return;
        var b = e.target.closest('button'), m = self.view();
        if (b) { e.stopPropagation(); if (b.disabled) return; if (K2.click) K2.click(self, b, m); return; }
        if (self._config.tap_action === 'none') return;
        if (self._config.tap_action === 'more-info') return self.moreInfo();
        if (K2.tap) K2.tap(self, m);
      });
      t.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target === t) { e.preventDefault(); t.click(); } if (e.key === 'm' && e.target === t) self.hold(); });
    }
    moreInfo() { var ev = new Event('hass-more-info', { bubbles: true, composed: true }); ev.detail = { entityId: this._config.entity }; this.dispatchEvent(ev); }
  }

  function stub(hass, kind) {
    var all = Object.keys((hass && hass.states) || {}), first = function (d) { return all.filter(function (x) { return domainOf(x) === d; })[0]; };
    var k = kind || 'light', K2 = KINDS[k];
    if (k === 'room') return { kind: 'room', name: 'Living room', entities: all.filter(function (x) { return domainOf(x) === 'light'; }).slice(0, 3) };
    if (k === 'presence') return { kind: 'presence', people: all.filter(function (x) { return domainOf(x) === 'person'; }).slice(0, 3) };
    if (k === 'feeder') return { kind: 'feeder', entity: first('button') || '', meals: ['07:00', '12:00', '18:00'] };
    if (k === 'timer') return { kind: 'timer', entity: first('timer') || '', device: first('humidifier') || first('switch') || '', minutes: 60 };
    return { kind: k, entity: (K2 && first(K2.domains[0])) || '' };
  }


  /* ---------- visual editor (Home Assistant's own ha-form; lists like rooms and meals stay in YAML) ---------- */
  var E = function (name, domain, label) { return { name: name, label: label, selector: { entity: domain ? { domain: domain } : {} } }; };
  var KIND_OPTS = [['light', 'Light'], ['room', 'Room (several lights)'], ['climate', 'AC'], ['humidifier', 'Humidifier'], ['vacuum', 'Vacuum'], ['lock', 'Door lock'], ['feeder', 'Pet feeder'], ['presence', 'Who\u2019s home'], ['media_player', 'TV'], ['timer', 'Timer']];
  var SCHEMA = {
    light: [E('entity', 'light', 'Light')],
    room: [{ name: 'entities', label: 'Lights', selector: { entity: { domain: 'light', multiple: true } } }],
    climate: [E('entity', 'climate', 'Air conditioner'), E('temperature_entity', 'sensor', 'Room temperature (optional)')],
    humidifier: [E('entity', 'humidifier', 'Humidifier'), E('humidity_entity', 'sensor', 'Room humidity (optional)'), E('water_entity', null, 'Water level or tank empty (optional)')],
    vacuum: [E('entity', 'vacuum', 'Vacuum'), E('battery_entity', 'sensor', 'Battery (optional)'), E('fault_entity', 'sensor', 'Fault or error code (optional)')],
    lock: [E('entity', 'lock', 'Lock'), E('door_entity', 'binary_sensor', 'Door contact (optional)'), E('battery_entity', 'sensor', 'Battery (optional)')],
    feeder: [E('entity', ['button', 'input_button', 'script'], 'Feed button or script'), E('food_entity', null, 'Food level or low-food sensor (optional)'), E('meals_entity', ['input_text', 'sensor'], 'Meal times from an entity (optional)'), E('skip_entity', 'input_boolean', 'Skip next meal (optional)'), E('last_fed_entity', 'sensor', 'Last fed (optional)'), E('portions_entity', 'number', 'Portions (optional)'), { name: 'portions', label: 'Portions for Feed now', selector: { number: { min: 1, max: 10, mode: 'box' } } }],
    presence: [{ name: 'people', label: 'People', selector: { entity: { domain: 'person', multiple: true } } }, E('away_entity', 'input_boolean', 'Away mode (optional)'), E('guests_entity', 'input_boolean', 'Guests (optional)')],
    media_player: [E('entity', 'media_player', 'TV'), E('remote_entity', 'remote', 'Remote, for the d-pad (optional)'),
      { name: 'apps', label: 'Apps to show (the card shows the first 3, the sheet all)', selector: { select: { multiple: true, reorder: true, mode: 'list', options: APPCAT.map(function (a) { return { value: a[0], label: a[1] }; }) } } }],
    timer: [E('entity', 'timer', 'Timer helper'), E('device', null, 'Device it runs'), { name: 'minutes', label: 'Tap starts (minutes)', selector: { number: { min: 1, max: 480, mode: 'box' } } }]
  };
  var COMMON = [{ name: 'name', label: 'Name (optional)', selector: { text: {} } }, { name: 'theme', label: 'Theme', selector: { select: { mode: 'dropdown', options: [{ value: '', label: 'Follow Home Assistant' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }] } } }];
  class CalmHomeEditor extends HTMLElement {
    setConfig(c) { this._config = c; this.draw(); }
    set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this.draw(); }
    draw() {
      if (!this._config || !this._hass) return;
      var k = kindOf(this._config) || 'light', schema = [{ name: 'kind', label: 'Card', selector: { select: { mode: 'dropdown', options: KIND_OPTS.map(function (o) { return { value: o[0], label: o[1] }; }) } } }].concat(SCHEMA[k] || [], COMMON);
      var data = copy(this._config, { kind: k }); if (k === 'presence' && data.people) data.people = data.people.map(function (p) { return typeof p === 'string' ? p : p.entity; });
      if (k === 'room' && data.entities) data.entities = data.entities.map(function (p) { return typeof p === 'string' ? p : p.entity; });
      if (!customElements.get('ha-form')) { this.innerHTML = '<p style="padding:8px">Edit this card in YAML.</p>'; return; }
      if (!this._form) { this._form = document.createElement('ha-form'); this._form.computeLabel = function (s) { return s.label || s.name; }; this.appendChild(this._form);
        var self = this; this._form.addEventListener('value-changed', function (e) { self.changed(e.detail.value); });
        this._note = document.createElement('p'); this._note.style.cssText = 'margin:12px 4px 0;color:var(--secondary-text-color);font-size:13px'; this.appendChild(this._note); }
      this._form.hass = this._hass; this._form.schema = schema; this._form.data = data;
      this._note.textContent = { vacuum: 'Rooms, fault codes (ok_values, fault_names, fault_notes) and consumables (brushes, filter) go in YAML; see the README.', feeder: 'Meal times: pick an entity above, or add "meals" in YAML, e.g. 07:00, 11:00, 17:00.', presence: 'Distance, direction and room per person: add them in YAML.', media_player: 'App buttons follow the TV\u2019s source list; set "apps" in YAML to choose.' }[k] || '';
    }
    changed(v) {
      var c = copy(this._config), old = kindOf(c);
      for (var key in v) { if (v[key] === '' || v[key] == null) delete c[key]; else c[key] = v[key]; }
      if (v.kind && v.kind !== old) { c = copy(stub(this._hass, v.kind), { type: c.type }); if (this._config.name) c.name = this._config.name; }
      if (old === 'presence' && c.people && this._config.people) { var prev = {}; this._config.people.forEach(function (p) { if (typeof p !== 'string') prev[p.entity] = p; }); c.people = c.people.map(function (e) { return prev[e] || e; }); }
      if (old === 'room' && c.entities && this._config.entities) { var pr = {}; this._config.entities.forEach(function (p) { if (typeof p !== 'string') pr[p.entity] = p; }); c.entities = c.entities.map(function (e) { return pr[e] || e; }); }
      this._config = c; this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: c }, bubbles: true, composed: true })); this.draw();
    }
  }
  customElements.define('calm-home-card-editor', CalmHomeEditor);

  customElements.define('calm-home-card', class extends CalmHomeCard { });
  var PICK = [['light', 'Light', 'A light with a warm glow: tap, drag to dim, hold for colours.'], ['room', 'Room', 'All the lights of a room in one card, with moods.'], ['climate', 'AC', 'Air conditioner with airflow, modes and a temperature ruler.'],
    ['humidifier', 'Humidifier', 'Target humidity with rising mist and modes.'], ['vacuum', 'Vacuum', 'Robot vacuum with a spinning side brush, rooms and power.'], ['lock', 'Door lock', 'Hold to unlock, tap to lock, door and battery.'],
    ['feeder', 'Pet feeder', 'Next meal, today\u2019s meals and a feed-now button.'], ['presence', 'Who\u2019s home', 'Who is home, who is on the way, and house modes.'], ['media_player', 'TV', 'Volume, apps, floating notes and a remote.'], ['timer', 'Timer', 'Run a device for a while; water drains as time runs out.']];
  window.customCards = window.customCards || [];
  PICK.forEach(function (p) {
    var tag = 'calm-' + p[0].replace('_', '-') + '-card';
    customElements.define(tag, class extends CalmHomeCard { static get KIND() { return p[0]; } });
    window.customCards.push({ type: tag, name: 'Calm Home \u00b7 ' + p[1], description: p[2], preview: true, documentationURL: 'https://github.com/DanyloShyshkovskyi/calm-home' });
  });
  window.CalmHomeHA = { KINDS: KINDS, version: VERSION };
  console.info('%c CALM HOME %c ' + VERSION + ' ', 'background:#111214;color:#fff;border-radius:4px 0 0 4px;padding:2px 6px', 'background:#3fae7a;color:#fff;border-radius:0 4px 4px 0;padding:2px 6px');
})();
