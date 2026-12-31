/*! Calm Home 0.2.1 | MIT | https://github.com/DanyloShyshkovskyi/calm-home */
/* Calm Home: icons, tile builders, the Waves timer simulation and the reusable 6x6 Playground.
   window.CalmHome.icon(name) · mount(root) · tiles.<id>(w,h) · playground(el, {items, w, h}) */
(function () {
  var P = {
    room: '<path d="M4 11l8-7 8 7v9H4zM10 20v-5h4v5"/>',
    lamp: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
    strip: '<path d="M3 12h18M6 8v8M12 8v8M18 8v8"/>',
    mood: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
    ac: '<path d="M12 2v20M4 6l16 12M20 6L4 18"/>',
    drop: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',
    vacuum: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    plant: '<path d="M12 21v-9M12 12c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2.5-5.5-6-5.5 0 3 2.5 5.5 6 5.5z"/>',
    thermo: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || '') + '</svg>'; }
  function mount(root) {
    var els = (root || document).querySelectorAll('i[data-icon]');
    for (var i = 0; i < els.length; i++) { var s = document.createElement('span'); s.innerHTML = icon(els[i].getAttribute('data-icon')); els[i].replaceWith(s.firstChild); }
    (root || document).querySelectorAll('[data-cup]:empty').forEach(function (c) { c.innerHTML = water(); });
    drawTimer();
  }
  var W1 = 'M0 7 Q50 0 100 7 T200 7 T300 7 T400 7 T500 7 T600 7 T700 7 T800 7 V14 H0Z', W2 = 'M0 7 Q50 14 100 7 T200 7 T300 7 T400 7 T500 7 T600 7 T700 7 T800 7 V14 H0Z';
  function water() { return '<span class="ch-water" aria-hidden="true"><svg class="ch-water__back" viewBox="0 0 800 14" preserveAspectRatio="none"><path d="' + W1 + '"/></svg><svg class="ch-water__front" viewBox="0 0 800 14" preserveAspectRatio="none"><path d="' + W2 + '"/></svg><span class="ch-water__body"></span></span>'; }

  /* Tile builders: each returns one .ch-ft tile (m = model, e.g. {on:true}); content adapts to its size via container queries.
     Every tile has a __status line that card states write into, and non-water tiles have a .ch-fx effects layer for loading looks. */
  function head(hue, ic, name, long, end) {
    return '<div class="ch-ft__head"><span class="ch-icon" data-hue="' + hue + '">' + icon(ic) + '</span><span><span class="ch-ft__name">' + name + '</span><span class="ch-ft__long">' + long + '</span><span class="ch-ft__end">' + end + '</span><span class="ch-ft__status" data-status></span></span></div>';
  }
  var tiles = {
    timer: function (w, h) {
      return '<div class="ch-ft ch-wet is-timer is-tm" data-kind="timer" data-timer style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="Humidifier timer">' + water() +
        '<div class="ch-tm"><span class="ch-icon ch-tm__icon" data-hue="blue">' + icon('drop') + '</span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">Humidifier</span><span class="ch-tm__line"><span class="ch-tm__norm" data-t="endline"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-t="n"></b><span data-t="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig" data-alt-big></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        '<div class="ch-tm__presets ch-presets" data-presets>' + [15, 30, 60, 120].map(function (m) { return '<button data-min="' + m + '">' + (m < 60 ? m + 'm' : m / 60 + 'h') + '</button>'; }).join('') + '</div>' +
        '<div class="ch-tm__act"><button class="ch-btn" data-plus>+15 min</button><button class="ch-btn" data-go></button></div></div></div>';
    },
    light: function (w, h, m) {
      m = m || LIGHTS.strip; var cp = m.caps || ALLCAPS, dim = !!cp.dim;
      var mid = dim ? '<div class="ch-tm__presets ch-presets lx__m" role="group" aria-label="Moods">' + MOODS.map(function (x) { return '<button data-mood="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'
        : '<div class="ch-tm__presets ch-presets lx__m lx__sl" role="group" aria-label="Turn off in"><span>Off in</span>' + SLEEPS.map(function (x) { return '<button data-sleep="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
      var row = cp.temp ? TONES.map(function (c) { return '<button class="ch-btn" data-tone="' + c[0] + '" style="--d:' + c[2] + '">' + c[1] + '</button>'; }).join('') + (cp.color ? '<button class="ch-btn" data-more aria-label="Colour and more"></button>' : '')
        : cp.color ? COLOURS.slice(0, 4).map(function (c) { return '<button class="ch-btn lx__sw" data-tone="' + c[0] + '" aria-label="' + c[1] + '" style="--d:' + c[2] + '"></button>'; }).join('') + '<button class="ch-btn" data-more aria-label="More colours"></button>' : '';
      return '<div class="ch-ft is-tm lx' + (dim ? '' : ' lx--switch') + '" data-kind="light" data-light="' + (m.id || 'strip') + '" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="' + m.name + '. Tap to switch' + (dim ? ', drag sideways to dim' : '') + ', hold for more.">' +
        '<span class="lx__glow" aria-hidden="true"></span><span class="lx__grain" aria-hidden="true"></span>' +
        '<div class="ch-tm ch-tm--lx"><span class="ch-icon ch-tm__icon" data-hue="amber">' + icon('lamp') + '</span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">' + m.name + '</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        (dim ? '<div class="lx__vs" data-vs role="slider" aria-label="Brightness" tabindex="0"><i></i></div>' : '') + mid +
        (row ? '<div class="ch-tm__act lx__tn">' + row + '</div>' : '') +
        '</div></div>';
    },
    ac: function (w, h, m) {
      m = m || ACS.office;
      return '<div class="ch-ft is-tm ac" data-kind="ac" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="' + m.name + '. Tap to switch, drag sideways to change the temperature.">' +
        '<span class="ac__haze" aria-hidden="true"></span><svg class="ac__wind" viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 30 C 40 10, 80 50, 130 30 S 190 20, 220 34"/><path d="M-10 62 C 50 44, 90 80, 140 60 S 200 52, 220 66"/><path d="M-10 94 C 30 78, 100 108, 150 90 S 200 84, 220 96"/></svg>' +
        '<span class="lx__grain" aria-hidden="true"></span>' +
        '<div class="ch-tm ch-tm--ac"><span class="ch-icon ch-tm__icon" data-hue="blue"><svg viewBox="0 0 24 24" aria-hidden="true"><g class="ac__fan"><path d="M12 12c0-3 1-6 4-6s2 4-1 5.5"/><path d="M12 12c3 0 6 1 6 4s-4 2-5.5-1"/><path d="M12 12c0 3-1 6-4 6s-2-4 1-5.5"/><path d="M12 12c-3 0-6-1-6-4s4-2 5.5 1"/></g><circle cx="12" cy="12" r="1.2"/></svg></span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">' + m.name + '</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        '<div class="ch-tm__presets ch-presets ac__m" role="group" aria-label="Mode">' + ACMODES.map(function (x) { return '<button data-acm="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<div class="ch-tm__act ac__t"><button class="ch-btn" data-act="-1" aria-label="Cooler">−</button><button class="ch-btn" data-act="1" aria-label="Warmer">+</button></div>' +
        '</div></div>';
    },
    feed: function (w, h, m) {
      m = m || FEED;
      return '<div class="ch-ft is-tm ac fd" data-kind="feed" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="' + m.name + '. Hold for portions and the schedule.">' +
        '<span class="fd__fx" aria-hidden="true"><span class="fd__kib">' + FDKIB + '</span><span class="fd__cat">' + FDCAT + '</span></span>' +
        '<span class="lx__grain" aria-hidden="true"></span>' +
        '<div class="ch-tm ch-tm--ac"><span class="ch-icon ch-tm__icon" data-hue="amber">' + FDICON + '</span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">' + m.name + '</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        '<div class="ch-tm__presets ch-presets ac__m fd__m" role="group" aria-label="Today">' + m.meals.map(function (x, i) { return '<button data-fmeal="' + i + '"></button>'; }).join('') + '</div>' +
        '<div class="ch-tm__act fd__a"><button class="ch-btn ch-btn--primary" data-ffeed>Feed now</button><button class="ch-btn" data-fskip>Skip next</button></div>' +
        '</div></div>';
    },
    tv: function (w, h, m) {
      m = m || TVM;
      return '<div class="ch-ft is-tm ac tv" data-kind="tv" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="' + m.name + '. Tap to switch, hold for volume and apps.">' +
        '<span class="tv__fx" aria-hidden="true"><span class="tv__mute">\u266a</span></span>' +
        '<span class="lx__grain" aria-hidden="true"></span>' +
        '<div class="ch-tm ch-tm--ac"><span class="ch-icon ch-tm__icon" data-hue="violet">' + TVICON + '</span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">' + m.name + '</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        '<div class="ch-tm__presets ch-presets ac__m tv__p ch-car"' + (TVAPPS.length > 3 ? ' data-many' : '') + ' role="group" aria-label="Apps">' + TVAPPS.map(function (x) { return '<button data-tvapp="' + x[0] + '" style="--ac:' + x[2] + '" aria-label="' + x[1] + '" title="' + x[1] + '">' + tvIcon(x) + '</button>'; }).join('') + '</div>' +
        '<div class="ch-tm__act ac__t"><button class="ch-btn" data-tvv="-1" aria-label="Quieter">−</button><button class="ch-btn" data-tvv="1" aria-label="Louder">+</button></div>' +
        '</div></div>';
    },
    pres: function (w, h, m) {
      m = m || PRES;
      return '<div class="ch-ft is-tm ac pr" data-kind="pres" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="Who is home. Tap or hold for details.">' +
        '<span class="lx__grain" aria-hidden="true"></span>' +
        '<div class="ch-tm ch-tm--ac"><span class="ch-icon ch-tm__icon" data-hue="green">' + PRICON + '</span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">' + m.name + '</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span>' +
        '<span class="pr__map" aria-hidden="true"><span class="pr__halo"></span><span class="pr__ring"></span>' + m.people.map(function (x) { return '<span class="pr__trail" data-ptr="' + x.id + '"></span><span class="pr__av" data-pav="' + x.id + '" style="--pc:' + x.hue + '">' + x.ini + '</span>'; }).join('') + '</span></div>' +
        '<div class="ch-tm__presets ch-presets ac__m pr__p" role="group" aria-label="People">' + m.people.map(function (x) { return '<button data-pp="' + x.id + '" style="--pc:' + x.hue + '"><i></i><span><em>' + x.name + ' · </em><span></span></span></button>'; }).join('') + '</div>' +
        '<div class="ch-tm__act pr__a"><button class="ch-btn" data-pmode="away">Away mode</button><button class="ch-btn" data-pmode="guests">Guests</button></div>' +
        '</div></div>';
    },
    vac: function (w, h, m) {
      m = m || VAC;
      return '<div class="ch-ft is-tm ac vc" data-kind="vac" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="' + m.name + '. Tap to start or pause, hold for rooms and power.">' +
        '<span class="vc__fx" aria-hidden="true"><span class="vc__dust">' + VDUST + '</span><span class="vc__brush"><span class="vc__spin"><svg viewBox="0 0 220 220">' + VBRUSH + '</svg></span></span></span>' +
        '<span class="lx__grain" aria-hidden="true"></span>' +
        '<div class="ch-tm ch-tm--ac"><span class="ch-icon ch-tm__icon" data-hue="violet">' + VCICON + '</span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">' + m.name + '</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        '<div class="ch-tm__presets ch-presets ac__m vc__r" role="group" aria-label="Clean">' + VQUICK.map(function (x) { return '<button data-vroom="' + x + '">' + VROOMS[x][0] + '</button>'; }).join('') + '</div>' +
        '<div class="ch-tm__act vc__a"><button class="ch-btn" data-vgo></button><button class="ch-btn" data-vdock>Dock</button></div>' +
        '</div></div>';
    },
    hum: function (w, h, m) {
      m = m || HUM;
      return '<div class="ch-ft is-tm ac hm" data-kind="hum" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="' + m.name + '. Tap to switch, drag sideways to change the target humidity, hold for more.">' +
        '<span class="hm__mist" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' +
        '<span class="lx__grain" aria-hidden="true"></span>' +
        '<div class="ch-tm ch-tm--ac"><span class="ch-icon ch-tm__icon" data-hue="blue">' + HMICON + '</span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">' + m.name + '</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        '<div class="ch-tm__presets ch-presets ac__m" role="group" aria-label="Mode">' + HMODES.map(function (x) { return '<button data-hmm="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '<div class="ch-tm__act ac__t"><button class="ch-btn" data-hact="-1" aria-label="Drier">−</button><button class="ch-btn" data-hact="1" aria-label="More humid">+</button></div>' +
        '</div></div>';
    },
    lock: function (w, h) {
      return '<div class="ch-ft is-tm lk" data-kind="lock" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="Front door lock. Press and hold to unlock, tap to lock.">' +
        '<span class="lk__grain lx__grain" aria-hidden="true"></span>' +
        '<svg class="lk__art" viewBox="0 0 24 26" aria-hidden="true"><path class="lk__sh" d="M7.5 12V8.5a4.5 4.5 0 0 1 9 0V12"/><g class="lk__body"><rect x="4" y="12" width="16" height="12" rx="3"/><g class="lk__key"><circle cx="12" cy="17" r="1.6"/><path d="M12 18.4v2.2"/></g></g></svg>' +
        '<div class="ch-tm ch-tm--lk"><span class="ch-icon ch-tm__icon" data-hue="green"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="lk__sh" d="M8 11V8a4 4 0 0 1 8 0v3"/><rect x="5" y="11" width="14" height="10" rx="2.5"/><path class="lk__kh" d="M12 15v2"/></svg><span class="lk__ring" aria-hidden="true"></span></span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">Front door</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        '<div class="ch-tm__presets ch-presets lk__p"><button data-lk><span data-l="btn"></span></button></div>' +
        '<div class="ch-tm__act lk__i"><span class="lk__chip" data-l="door"></span><span class="lk__chip" data-l="bat"></span></div>' +
        '</div></div>';
    },
    room: function (w, h) {
      return '<div class="ch-ft is-tm lx rm" data-kind="room" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-label="' + ROOM.name + ' lights. Tap to switch them all.">' +
        ROOM.ids.map(function (id, i) { return '<span class="lx__glow rm__g" style="--gx:' + ['34px', '85%', '25%'][i % 3] + ';--gy:' + ['34px', '35%', '95%'][i % 3] + '" aria-hidden="true"></span>'; }).join('') + '<span class="lx__grain" aria-hidden="true"></span>' +
        '<div class="ch-tm ch-tm--lx"><span class="ch-icon ch-tm__icon" data-hue="amber">' + icon('room') + '</span>' +
        '<div class="ch-tm__text"><span class="ch-tm__name">' + ROOM.name + '</span><span class="ch-tm__line"><span class="ch-tm__norm" data-l="line"></span><span class="ch-tm__stat" data-status></span></span></div>' +
        '<div class="ch-tm__big"><span class="ch-tm__val"><b data-l="big"></b><span data-l="unit"></span></span><span class="ch-tm__alt"><b class="ch-tm__altbig"></b><span class="ch-tm__altsm" data-alt-sm></span></span></div>' +
        '<div class="ch-tm__presets ch-presets rm__l"' + (ROOM.ids.length > 3 ? ' data-many' : '') + ' role="group" aria-label="Lights">' + ROOM.ids.map(function (id) { return '<button data-rl="' + id + '" title="' + LIGHTS[id].short + '"><svg class="rm__ic" viewBox="0 0 24 24" aria-hidden="true">' + P.lamp + '</svg><span>' + LIGHTS[id].short + '</span></button>'; }).join('') + '</div>' +
        '<div class="ch-tm__act rm__m">' + MOODS.map(function (x) { return '<button class="ch-btn" data-rmood="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        '</div></div>';
    },
    device: function (w, h, m) {
      var on = !m || m.on !== false;
      return '<div class="ch-ft' + (on ? '' : ' is-off') + '" data-kind="device" style="--w:' + w + ';--h:' + h + '" role="button" tabindex="0" aria-pressed="' + on + '" aria-label="Humidifier"><span class="ch-fx" aria-hidden="true"></span>' +
        '<div class="ch-ft__in">' + head(on ? 'blue' : 'neutral', 'drop', 'Humidifier', on ? '46% → 50% · water ok' : 'Off · 46% now', on ? 'Target 50% · water ok' : 'Off · water ok') +
        '<span class="ch-ft__fill"></span><div class="ch-ft__big"><b>46%</b><span>humidity</span></div>' +
        '<div class="ch-ft__ctl ch-seg" data-seg><button>Auto</button><button aria-pressed="true">Sleep</button><button>Max</button></div><div class="ch-ft__act"><button class="ch-btn">−</button><button class="ch-btn">+</button></div></div></div>';
    }
  };

  /* Light: moods are one-tap scenes (brightness + white tone). Colours live in the hold sheet. */
  var MOODS = [['night', 'Night', 10, 'warm', 'Low and warm', '#ff9a3c'], ['relax', 'Relax', 40, 'warm', 'Soft evening', '#ffb547'], ['read', 'Read', 80, 'neutral', 'Clear, neutral', '#ffe2b0'], ['bright', 'Bright', 100, 'cool', 'Full daylight', '#cfe3ff']];
  var TONES = [['warm', 'Warm', '#ffb547'], ['neutral', 'Neutral', '#ffe2b0'], ['cool', 'Cool', '#cfe3ff']];
  var COLOURS = [['coral', 'Coral', '#ff6f4f'], ['pink', 'Pink', '#ff5fa2'], ['violet', 'Violet', '#9b6bff'], ['blue', 'Blue', '#3d8bff'], ['green', 'Green', '#2fbf71']];
  function colourOf(k) { var all = TONES.concat(COLOURS); for (var i = 0; i < all.length; i++) if (all[i][0] === k) return all[i]; return TONES[0]; }
  function isTone(k) { return TONES.some(function (t) { return t[0] === k; }); }
  function moodOf(m) { for (var i = 0; i < MOODS.length; i++) if (MOODS[i][2] === m.level && MOODS[i][3] === m.col) return MOODS[i]; return null; }
  /* Your real lights, as HA reports them. caps = what the light can do (supported_color_modes): the card shows only that.
     by/ago = who or what last switched it ("Why it's on"); last = level and colour to come back to; sleep = minutes until it turns itself off. */
  var ALLCAPS = { dim: 1, temp: 1, color: 1 };
  var LIGHTS = {
    strip: { id: 'strip', name: 'Light strip', short: 'Strip', caps: ALLCAPS, on: true, level: 40, col: 'warm', by: 'you', ago: 12 },
    mood: { id: 'mood', name: 'Moodlight', short: 'Mood', caps: { dim: 1, color: 1 }, on: true, level: 60, col: 'violet', by: 'schedule', ago: 40 },
    globe: { id: 'globe', name: 'Globe bulb', short: 'Globe', caps: { dim: 1, temp: 1 }, on: false, level: 70, col: 'warm', by: 'Sam', ago: 95 },
    lamp: { id: 'lamp', name: 'Monitor lamp', short: 'Lamp', caps: {}, on: true, level: 100, col: 'warm', by: 'motion', ago: 5 }
  };
  var ROOM = { name: 'Living room', ids: ['strip', 'lamp', 'mood'] };
  var SLEEPS = [[15, '15m'], [30, '30m'], [60, '1h'], [120, '2h']];
  /* Smart switch-on: late at night (23:00 to 6:00) a dimmable light comes on as Night; otherwise as it was last time. */
  var NIGHT = (function () { var hr = new Date().getHours(); return hr >= 23 || hr < 6; })();
  function nextOn(m) {
    var cp = m.caps || ALLCAPS, n = MOODS[0];
    if (cp.dim && NIGHT) return { on: true, level: n[2], col: cp.temp ? n[3] : m.col, night: true };
    var l = m.last || { level: m.level, col: m.col }; return { on: true, level: l.level, col: l.col };
  }
  function ago(a) { return a < 1 ? 'just now' : a < 60 ? a + ' min ago' : Math.round(a / 60) + ' h ago'; }
  function short(m) { return m >= 60 ? (m / 60 >= 2 || m % 60 === 0 ? Math.round(m / 60) + 'h' : Math.floor(m / 60) + 'h ' + (m % 60) + 'm') : m + 'm'; }
  function tiers(el, arr) {
    if (!el) return; var key = arr.join('|'); if (el._k === key) return; el._k = key;
    el.innerHTML = '<span class="t-l"></span><span class="t-m"></span><span class="t-s"></span>';
    el.children[0].textContent = arr[0]; el.children[1].textContent = arr[1]; el.children[2].textContent = arr[2];
  }
  function lightLine(m) {
    var cp = m.caps || ALLCAPS, dim = !!cp.dim, c = colourOf(m.col), mood = dim ? moodOf(m) : null;
    if (!m.on) {
      if (!dim) return ['Tap to turn on', 'Tap to turn on', 'Tap: on'];
      var nx = nextOn(m), nm = moodOf(nx), lb = nm ? nm[1] : nx.level + '%';
      return ['Tap for ' + lb + ' · ' + (nm ? nx.level + '%' : (cp.temp || cp.color ? colourOf(nx.col)[1] : 'as before')) + (nx.night ? ', it\u2019s late' : ''), 'Tap for ' + lb, 'Tap: ' + lb];
    }
    var base = !dim ? '' : mood ? mood[1] : c[1] + (isTone(m.col) ? ' white' : '');
    var by = m.by === 'you' ? 'by you' : m.by === 'motion' ? 'by motion' : m.by === 'schedule' ? 'on schedule' : 'by ' + m.by;
    var ext = m.sleep ? ['off in ' + dur(m.sleep), 'off in ' + short(m.sleep), short(m.sleep) + ' left'] : [by + ', ' + ago(m.ago), by.replace(/^by /, ''), ''];
    if (!dim) return [ext[0].charAt(0).toUpperCase() + ext[0].slice(1), (ext[1].charAt(0).toUpperCase() + ext[1].slice(1)), m.sleep ? ext[2] : ext[1].charAt(0).toUpperCase() + ext[1].slice(1)];
    return [base + ' · ' + ext[0], base + ' · ' + ext[1], m.sleep ? ext[2] : base];
  }
  function drawLight(t, m) {
    if (!t) return;
    var cp = m.caps || ALLCAPS, dim = !!cp.dim, c = colourOf(m.col), mood = dim ? moodOf(m) : null, q = function (k) { return t.querySelector('[data-l="' + k + '"]'); };
    t.style.setProperty('--lv', m.on ? (dim ? (m.level / 100).toFixed(2) : .7) : 0);
    t.style.setProperty('--c', c[2]);
    t.classList.toggle('is-on', !!m.on); t.classList.toggle('is-off', !m.on);
    t.setAttribute('aria-pressed', !!m.on);
    lightNumber(t, q('big'), q('unit'), m.on ? (dim ? m.level : 'On') : null);
    tiers(q('line'), lightLine(m));
    t.querySelectorAll('[data-mood]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && mood && mood[0] === b.dataset.mood)); });
    t.querySelectorAll('[data-tone]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && m.col === b.dataset.tone)); });
    t.querySelectorAll('[data-sleep]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && m.sleep && +b.dataset.sleep === m.sleepSet)); });
    var vs = t.querySelector('[data-vs]'); if (vs) { vs.setAttribute('aria-valuenow', m.on ? m.level : 0); vs.setAttribute('aria-valuemin', 0); vs.setAttribute('aria-valuemax', 100); }
  }
  /* AC card (Midea, climate entity). Hero = the target you set; the line says what it is doing and the room now.
     The material is air: cool falls from the top in blue, heat rises from the bottom in orange, dry drifts in teal, fan in grey. */
  var ACMODES = [['cool', 'Cool', '#3d8bff', 'Cooling'], ['heat', 'Heat', '#ff8a3c', 'Heating'], ['dry', 'Dry', '#2fbfa0', 'Drying'], ['fan', 'Fan', '#8d97a5', 'Fan only']];
  var ACS = {
    office: { id: 'office', name: 'Office AC', on: true, mode: 'cool', target: 22, room: 25.5, by: 'you', ago: 20 },
    bedroom: { id: 'bedroom', name: 'Bedroom AC', on: false, mode: 'heat', target: 23, room: 19.5, by: 'schedule', ago: 180 },
    main: { id: 'main', name: 'Main AC', on: true, mode: 'dry', target: 24, room: 24.5, by: 'Sam', ago: 45 }
  };
  function acMode(k) { for (var i = 0; i < ACMODES.length; i++) if (ACMODES[i][0] === k) return ACMODES[i]; return ACMODES[0]; }
  function deg(v) { return (Math.round(v * 2) / 2).toString(); }
  function acLine(m) {
    var md = acMode(m.mode), r = deg(m.room) + '°';
    if (!m.on) return ['Room ' + r + ' · tap for ' + md[1] + ' ' + deg(m.target) + '°', 'Room ' + r + ' · off', r + ' now'];
    if (m.mode === 'fan') return ['Fan only · room ' + r, 'Fan · ' + r + ' now', r + ' now'];
    var near = m.mode === 'cool' ? m.room <= m.target + .25 : m.mode === 'heat' ? m.room >= m.target - .25 : false;
    if (m.sleep) return [(near ? 'Holding' : md[3]) + ' · off in ' + dur(m.sleep), md[1] + ' · off in ' + short(m.sleep), short(m.sleep) + ' left'];
    return [(near ? 'Holding steady' : md[3]) + ' · room ' + r + ' now', md[1] + ' · ' + r + ' now', r + ' now'];
  }
  function drawAc(t, m) {
    if (!t) return;
    var md = acMode(m.mode), q = function (x) { return t.querySelector('[data-l="' + x + '"]'); };
    t.style.setProperty('--c', md[2]);
    t.setAttribute('data-mode', m.on ? m.mode : 'off');
    t.classList.toggle('is-on', !!m.on); t.classList.toggle('is-off', !m.on); t.setAttribute('aria-pressed', !!m.on);
    var gap = m.mode === 'cool' ? Math.max(0, m.room - m.target) / 4 : m.mode === 'heat' ? Math.max(0, m.target - m.room) / 4 : .3; gap = Math.min(1, gap); t.style.setProperty('--pw', m.on ? (m.mode === 'fan' ? .5 : .3 + gap * .7).toFixed(2) : 0);
    lightNumber(t, q('big'), q('unit'), m.on ? (m.mode === 'fan' ? 'Fan' : m.target) : null, '°');
    tiers(q('line'), acLine(m));
    t.querySelectorAll('[data-acm]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && b.dataset.acm === m.mode)); });
    t.querySelectorAll('[data-act]').forEach(function (b) { b.disabled = !m.on || m.mode === 'fan'; });
  }
  function acText(st, note) {
    switch (st) {
      case 'loading': var l = note || 'Working…'; return [l, l, l.replace(/ .*…$/, '…')];
      case 'unavailable': return ['No connection · check its IP', 'No connection', 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['Clean the filter', 'Clean the filter', 'Filter', 'Filter'];
    }
    return ['', '', ''];
  }
  
  var FEED = { name: 'Pet feeder', now: 860, food: 68, meals: [{ t: 420, p: 2, done: true }, { t: 660, p: 2, done: true }, { t: 1020, p: 2 }], lastT: 660, lastP: 2, by: 'schedule', ago: 200, portion: 1 };
  var FDICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12.5h17a8.5 6.5 0 0 1-17 0z"/><circle cx="9" cy="10" r="1.3"/><circle cx="12.5" cy="9" r="1.3"/><circle cx="15.5" cy="10.2" r="1.3"/></svg>';
  
  var FDKIB = (function () { var k = '', rows = [[0, 7], [1, 5], [2, 2]]; rows.forEach(function (r) { for (var i = 0; i < r[1]; i++) { var x = (i - (r[1] - 1) / 2) * 5.2 + (r[0] % 2) * 1.3; k += '<i style="--x:' + x.toFixed(1) + 'cqmin;--y:' + (r[0] * -2.1) + 'cqmin;--r:' + ((i * 47 + r[0] * 31) % 90 - 45) + 'deg;animation-delay:' + (r[0] * .16 + i * .05).toFixed(2) + 's"></i>'; } }); return k; })();
  var FDCAT = '<svg viewBox="0 0 60 54"><path class="fd__head" d="M8 54 C 6 34, 8 22, 12 16 L 10 2 L 22 11 C 27 9.5, 33 9.5, 38 11 L 50 2 L 48 16 C 52 22, 54 34, 52 54 Z"/><path class="fd__head fd__ear" d="M38 11.5 L 50 2 L 48 16.5 Z"/><ellipse class="fd__eye" cx="22" cy="28" rx="2.4" ry="3.2"/><ellipse class="fd__eye" cx="38" cy="28" rx="2.4" ry="3.2"/><path class="fd__nose" d="M28 34 L30 36 L32 34"/></svg>';
  function fm(mn) { mn = ((mn % 1440) + 1440) % 1440; var h = Math.floor(mn / 60), m = mn % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
  function fNext(m) { for (var i = 0; i < m.meals.length; i++) { var x = m.meals[i]; if (!x.done && !x.skip && x.t > m.now) return { i: i, t: x.t, p: x.p, today: true }; } return { i: 0, t: m.meals[0].t, p: m.meals[0].p, today: false }; }
  function feedLine(m) {
    var n = fNext(m), inM = n.today ? n.t - m.now : n.t + 1440 - m.now, last = 'ate ' + fm(m.lastT), pp = function (k) { return k + (k === 1 ? ' portion' : ' portions'); };
    if (m.food <= 0) return ['Out of food · refill the tank', 'Out of food', 'Refill'];
    var low = m.food < 20 ? 'Food low · ' : '';
    if (!n.today) return [low + 'Done for today · ' + last, low + 'Done for today', 'Done'];
    return [low + pp(n.p) + ' in ' + dur(inM) + ' · ' + last, low + 'In ' + short(inM) + ' · ' + last, 'In ' + short(inM)];
  }
  function drawFeed(t, m) {
    if (!t) return;
    var q = function (x) { return t.querySelector('[data-l="' + x + '"]'); }, n = fNext(m);
    t.style.setProperty('--c', '#e8964a'); t.setAttribute('data-mode', m.food <= 0 ? 'empty' : 'ok');
    t.classList.add('is-on'); t.classList.toggle('is-empty', m.food <= 0); t.setAttribute('aria-pressed', 'false');
    t.style.setProperty('--food', (m.food / 100).toFixed(2));
    lightNumber(t, q('big'), q('unit'), fm(n.t), '');
    tiers(q('line'), feedLine(m));
    t.querySelectorAll('[data-fmeal]').forEach(function (b) { var x = m.meals[+b.dataset.fmeal]; if (!x) return; b.textContent = fm(x.t); b.classList.toggle('is-done', !!x.done); b.classList.toggle('is-skip', !!x.skip && !x.done);
      b.setAttribute('aria-pressed', !!(n.today && n.i === +b.dataset.fmeal)); b.setAttribute('aria-label', fm(x.t) + (x.done ? ', eaten' : x.skip ? ', skipped' : '')); });
    var sk = t.querySelector('[data-fskip]'); if (sk) { var nx = null; for (var i = 0; i < m.meals.length; i++) { var y = m.meals[i]; if (!y.done && y.t > m.now) { nx = y; break; } } sk.textContent = nx && nx.skip ? 'Unskip' : 'Skip next'; sk.disabled = !nx; }
    var fb = t.querySelector('[data-ffeed]'); if (fb) fb.disabled = m.food <= 0;
  }
  function feedPour(t) { if (!t) return; t.classList.remove('is-feeding'); void t.offsetWidth; t.classList.add('is-feeding'); clearTimeout(t._fp); t._fp = setTimeout(function () { t.classList.remove('is-feeding'); }, 5200); }
  function feedText(st, note) {
    switch (st) {
      case 'loading': var l = note || 'Working…'; return [l, l, l.replace(/ .*…$/, '…')];
      case 'unavailable': return ['No connection · meals still run on the feeder', 'No connection', 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['Missed 11:00 · food may be stuck', 'Missed 11:00', 'Missed', 'Missed'];
    }
    return ['', '', ''];
  }
  
  var TVAPPS = [['youtube', 'YouTube', '#ff4b4b', '#ff9d5c'], ['netflix', 'Netflix', '#e50914', '#7a1238'], ['spotify', 'Spotify', '#1ed760', '#178f86']];
  var TVM = { name: 'TV', on: true, app: 'youtube', title: 'Lo-fi beats to relax to', playing: true, vol: 18, muted: false, by: 'remote', ago: 20 };
  var TVICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="12" rx="2.2"/><path d="M8.5 20.5h7"/></svg>';
  /* an app as an icon: a Simple Icons path, or a short monogram ("D+"), else its name */
  function tvIcon(x) { var ic = x[4];
    if (ic && typeof ic === 'object') return ic.url ? '<img class="tv-ic tv-ic--img" src="' + ic.url + '" alt="">' : '<svg class="tv-ic tv-ic--line" viewBox="' + (ic.vb || '0 0 24 24') + '" aria-hidden="true">' + ic.body + '</svg>';
    if (ic && ic.length > 4) return '<svg class="tv-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ic + '"/></svg>'; if (ic) return '<b class="tv-ic tv-ic--mono" aria-hidden="true">' + ic + '</b>'; return '<span class="tv-ic--txt">' + x[1] + '</span>'; }
  function tvApp(k) { for (var i = 0; i < TVAPPS.length; i++) if (TVAPPS[i][0] === k) return TVAPPS[i]; return TVAPPS[0]; }
  function tvLine(m) {
    if (!m.on) return ['Last on ' + tvApp(m.app)[1] + ' · tap to turn on', 'Tap to turn on', 'Tap for on'];
    var a = m.appName != null ? m.appName : tvApp(m.app)[1], st = m.playing ? '' : 'Paused · ', t = m.title && m.title !== a ? m.title : '';
    if (!t) return [st + (a || 'On'), st + (a || 'On'), m.playing ? (a || 'On') : 'Paused'];
    return [st + t + (a ? ' · ' + a : ''), st + t, m.playing ? (a || t) : 'Paused'];
  }
  function drawTv(t, m) {
    carousel(t && t.querySelector('.tv__p'));
    if (!t) return;
    var a = tvApp(m.app), q = function (x) { return t.querySelector('[data-l="' + x + '"]'); };
    t.style.setProperty('--c', a[2]); t.style.setProperty('--c2', a[3]); t.setAttribute('data-mode', m.on ? m.app : 'off');
    t._tv = { on: !!m.on, play: !!m.playing, mute: !!m.muted, vol: m.vol }; TVSET.add(t); tvNotes();
    t.classList.toggle('is-on', !!m.on); t.classList.toggle('is-off', !m.on); t.classList.toggle('is-paused', !!(m.on && !m.playing)); t.classList.toggle('is-mute', !!(m.on && m.muted)); t.setAttribute('aria-pressed', !!m.on);
    lightNumber(t, q('big'), q('unit'), !m.on ? null : m.muted ? 'Muted' : m.vol, 'vol');
    tiers(q('line'), tvLine(m));
    t.querySelectorAll('[data-tvapp]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && b.dataset.tvapp === m.app)); });
    t.querySelectorAll('[data-tvv]').forEach(function (b) { b.disabled = !m.on; });
  }
  /* one shared clock for every TV card on the page: each playing card gets its next note when its turn comes */
  var tvClock = null, TVSET = new Set();
  function tvNotes() {
    if (tvClock || rm.matches) return;
    tvClock = setInterval(function () {
      var now = Date.now(), any = false;
      TVSET.forEach(function (t) {
        if (!t.isConnected) { TVSET.delete(t); return; }
        var s = t._tv; if (!s) return; any = true;
        if (!s.on || !s.play || s.mute || t.getAttribute('data-state') === 'unavailable' || !t.isConnected) return;
        if (t._nn && now < t._nn) return;
        t._nn = now + Math.max(450, 1700 - s.vol * 30) + Math.random() * 500;
        var fx = t.querySelector('.tv__fx'), v = t.querySelector('.ch-tm__val'); if (!fx || !v) return;
        var tr = t.getBoundingClientRect(), r = v.getBoundingClientRect(), H = tr.height, k = document.createElement('span');
        k.className = 'tv__nt'; k.textContent = Math.random() < .5 ? '\u266a' : '\u266b';
        k.style.cssText = '--x0:' + Math.min(tr.width - 24, r.right - tr.left + 4).toFixed(0) + 'px;--y0:' + (r.top - tr.top + r.height * .3).toFixed(0) + 'px;--s:' + Math.max(15, H * .13).toFixed(0) + 'px;--h:' + (H * (.25 + Math.random() * .2)).toFixed(0) + 'px;--dx:' + (20 + Math.random() * 60).toFixed(0) + 'px;--d:' + (2.2 + Math.random()).toFixed(2) + 's';
        fx.appendChild(k); setTimeout(function () { k.remove(); }, 3400);
      });
      if (!any) { clearInterval(tvClock); tvClock = null; }
    }, 200);
  }
  function tvText(st, note) {
    switch (st) {
      case 'loading': var l = note || 'Working…'; return [l, l, l.replace(/ .*…$/, '…')];
      case 'unavailable': return ["Can't reach the TV · it may be fully off", "Can't reach it", 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['System update ready', 'Update ready', 'Update', 'Update'];
    }
    return ['', '', ''];
  }
  /* Presence card (who is home). Hero = how many are home; the line tells the one thing worth knowing (who is on the way, who is out, since when).
     The pills say where each person is. The material is home itself: a soft halo on the right. People at home sit inside it;
     someone out waits outside on their own side, further away the further they are; on the way home they glide in along a marching trail,
     and the halo gives one warm ripple when they arrive. */
  var PRICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"/><circle cx="12" cy="13" r="2.2"/><path d="M8.6 20.5c.5-2 1.8-3.2 3.4-3.2s2.9 1.2 3.4 3.2"/></svg>';
  var PRES = { name: 'Home', now: 860, away: false, guests: false, people: [
    { id: 'alex', name: 'Alex', ini: 'A', hue: '#5b7cfa', st: 'home', room: 'Office', since: 545, ang: -50, today: 40 },
    { id: 'sam', name: 'Sam', ini: 'M', hue: '#e0679a', st: 'away', zone: 'Work', km: 6.2, since: 600, eta: 0, ang: -112, today: 260 }] };
  function prWhere(x) { return x.st === 'home' ? x.room : x.st === 'coming' ? (x.km < 1 ? Math.round(x.km * 1000) + ' m' : x.km.toFixed(1) + ' km') : x.zone || (x.km.toFixed(1) + ' km'); }
  function presLine(m) {
    var H = m.people.filter(function (x) { return x.st === 'home'; }), C = m.people.filter(function (x) { return x.st === 'coming'; }), A = m.people.filter(function (x) { return x.st === 'away'; });
    if (C.length) { var c = C[0]; return [c.name + ' is on the way · about ' + dur(c.eta), c.name + ' in ' + short(c.eta), c.name + ' ' + short(c.eta)]; }
    if (!H.length) { var lt = Math.max.apply(null, m.people.map(function (x) { return x.since; })); return m.away ? ['Away mode on · everyone out since ' + fm(lt), 'Away mode on', 'Away mode'] : ['Everyone out since ' + fm(lt), 'Out since ' + fm(lt), 'All out']; }
    if (!A.length) { var st = Math.max.apply(null, H.map(function (x) { return x.since; })); return [(m.guests ? 'Guests over · ' : '') + 'Everyone home since ' + fm(st), (m.guests ? 'Guests · ' : 'All in · ') + fm(st), m.guests ? 'Guests' : 'All in']; }
    var a = A[0]; return [a.name + ' out since ' + fm(a.since), a.name + ' out · ' + fm(a.since), a.name + ' out'];
  }
  function drawPres(t, m) {
    if (!t) return;
    var q = function (x) { return t.querySelector('[data-l="' + x + '"]'); }, nH = m.people.filter(function (x) { return x.st === 'home'; }).length, inK = 0;
    t.style.setProperty('--c', nH ? '#3fae7a' : '#8b93a7'); t.setAttribute('data-mode', nH ? 'home' : 'out');
    t.classList.toggle('is-on', nH > 0); t.classList.toggle('is-off', !nH); t.classList.toggle('is-away', !!m.away); t.setAttribute('aria-pressed', 'false');
    var ic = t.querySelector('.ch-tm__icon'); if (ic) ic.setAttribute('data-hue', nH ? 'green' : 'neutral');
    if (nH) lightNumber(t, q('big'), q('unit'), nH, 'home'); else lightNumber(t, q('big'), q('unit'), 'Out', '');
    tiers(q('line'), presLine(m));
    m.people.forEach(function (x) {
      var av = t.querySelector('[data-pav="' + x.id + '"]'), tr = t.querySelector('[data-ptr="' + x.id + '"]'); if (!av) return;
      var ax, ay, r = 0;
      if (x.st === 'home') { ax = nH === 1 ? 0 : (inK++ === 0 ? -.17 : .17); ay = 0; }
      else { r = .7 + Math.min(1, x.km / 8) * .16; ax = Math.cos(x.ang * Math.PI / 180) * r; ay = Math.sin(x.ang * Math.PI / 180) * r; }
      av.style.setProperty('--ax', ax.toFixed(3)); av.style.setProperty('--ay', ay.toFixed(3));
      av.classList.toggle('is-out', x.st !== 'home'); av.classList.toggle('is-coming', x.st === 'coming');
      if (av._st === 'coming' && x.st === 'home' && !rm.matches) { t.classList.remove('is-arrive'); void t.offsetWidth; t.classList.add('is-arrive'); clearTimeout(t._ar); t._ar = setTimeout(function () { t.classList.remove('is-arrive'); }, 1800); }
      av._st = x.st;
      if (tr) { tr.style.setProperty('--ang', x.ang + 'deg'); tr.style.setProperty('--len', Math.max(0, r - .62).toFixed(3)); tr.classList.toggle('is-on', x.st === 'coming'); }
    });
    t.querySelectorAll('[data-pp]').forEach(function (b) { var x = m.people.filter(function (y) { return y.id === b.dataset.pp; })[0]; if (!x) return; b.querySelector('span span').textContent = prWhere(x); b.classList.toggle('is-out', x.st !== 'home');
      b.setAttribute('aria-label', x.name + (x.st === 'home' ? ' is home, ' + x.room : x.st === 'coming' ? ' is on the way, ' + prWhere(x) : ' is out, ' + prWhere(x))); });
    t.querySelectorAll('[data-pmode]').forEach(function (b) { var on = !!m[b.dataset.pmode]; b.setAttribute('aria-pressed', on); b.classList.toggle('ch-btn--primary', on); });
  }
  function presText(st, note) {
    switch (st) {
      case 'loading': var l = note || 'Working…'; return [l, l, l.replace(/ .*…$/, '…')];
      case 'unavailable': return ['Phones not reporting · last seen 14:10', 'Not reporting', 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['Nobody home · front door unlocked', 'Door unlocked', 'Door open', 'Door'];
    }
    return ['', '', ''];
  }
  /* Robot vacuum card (Dreame). Hero = what it is doing in one word; the line gives room, progress and battery.
     The material is its path: a small robot traces lanes across the card and leaves a cleaned trail; at home it sits on a softly charging dock. */
  var VROOMS = { all: ['All', 'All rooms', 42], kitchen: ['Kitchen', 'Kitchen', 12], hall: ['Hall', 'Hall', 8], living: ['Living', 'Living room', 16], bedroom: ['Bedroom', 'Bedroom', 14], office: ['Office', 'Office', 10] };
  var VQUICK = ['all', 'kitchen', 'hall'];
  var VPOWER = [['quiet', 'Quiet'], ['standard', 'Standard'], ['strong', 'Strong'], ['max', 'Max']];
  var VAC = { name: 'Robot vacuum', st: 'docked', bat: 100, rooms: ['all'], area: 0, power: 'standard', last: 140, by: 'schedule', ago: 140 };
  var VPATH = 'M16 104 H184 V86 H16 V68 H184 V50 H16 V32 H184 V14 H16';
  var VCICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><circle class="vc__eye" cx="12" cy="8.2" r="1.6"/><path d="M7.5 15.5h9"/></svg>';
  var VBRUSH = (function () { var a = ''; for (var j = 0; j < 3; j++) a += '<g transform="rotate(' + (j * 120) + ' 110 110)"><path d="M110 110 C 120 80, 128 50, 122 14"/><path d="M110 110 C 116 82, 118 56, 108 18" opacity=".6"/><path d="M110 110 C 126 84, 138 58, 138 24" opacity=".6"/></g>'; return a + '<circle cx="110" cy="110" r="9"/>'; })();
  var VDUST = (function () { var d = ''; for (var i = 0; i < 9; i++) { var sx = 8 + (i * 37) % 70, sy = 20 + (i * 53) % 60; d += '<i style="left:' + sx + '%;top:' + sy + '%;--dx:' + (100 - sx) + 'cqw;--dy:' + (100 - sy) + 'cqh;animation-delay:' + (-i * .27).toFixed(2) + 's"></i>'; } return d; })();
  /* the brush spins up when it starts and coasts to a stop when it docks, pauses or gets stuck */
  function vacSpin(t) { if (t._vs) return; var sp = t.querySelector('.vc__spin'); if (!sp) return; var ang = t._va || 0, vel = t._vv || 0, last = performance.now();
    function f(now) { var dt = Math.min(64, now - last); last = now; var ds = t.getAttribute('data-state'), on = t.getAttribute('data-mode') === 'cleaning' && ds !== 'unavailable' && ds !== 'noresp'; vel += ((on ? 400 : 0) - vel) * Math.min(1, dt / (on ? 900 : 1400)); ang = (ang + vel * dt / 1000) % 360; sp.style.transform = 'rotate(' + ang.toFixed(1) + 'deg)'; t._va = ang; t._vv = vel;
      if (!t.isConnected || (!on && vel < 2)) { t._vs = 0; return; } t._vs = requestAnimationFrame(f); }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; t._vs = requestAnimationFrame(f); }
  var VCOL = { cleaning: '#8b6cf0', paused: '#8b6cf0', returning: '#8b6cf0', docked: '#8b6cf0', stuck: '#ff6f4f' };
  function vPlan(m) { return m.rooms.reduce(function (a, r) { return a + VROOMS[r][2]; }, 0); }
  function vWhere(m) { return m.rooms.length > 1 ? m.rooms.length + ' rooms' : VROOMS[m.rooms[0]][1]; }
  function vPct(m) { return Math.min(100, Math.round(m.area / Math.max(1, vPlan(m)) * 100)); }
  function vacLine(m) {
    var b = Math.round(m.bat) + '%', w = vWhere(m), pc = vPct(m) + '%';
    switch (m.st) {
      case 'cleaning': return [w + ' · ' + Math.floor(m.area) + ' of ' + vPlan(m) + ' m² · battery ' + b, w + ' · ' + pc + ' done', pc + ' done'];
      case 'paused': return ['Paused in ' + w + ' · ' + pc + ' done', 'Paused · ' + pc, pc + ' done'];
      case 'returning': return ['Heading to the dock · battery ' + b, 'To the dock · ' + b, 'To the dock'];
      case 'stuck': return [(m.fault && m.fault.text ? 'Stuck · ' + m.fault.text : 'Stuck in ' + w + ' · help it out'), 'Stuck · help it out', 'Help it'];
    }
    if (m.note) return [(m.bat < 100 ? 'Charging · ' + b : 'Ready') + ' · ' + m.note.toLowerCase(), m.note, m.note];
    return m.bat < 100 ? ['Charging · ' + b + ' · cleaned ' + ago(m.last), 'Charging · ' + b, b] : ['Ready · cleaned ' + ago(m.last), 'Ready · cleaned ' + short(m.last) + ' ago', 'Ready'];
  }
  var VWORD = { docked: 'Docked', cleaning: 'Cleaning', paused: 'Paused', returning: 'Docking', stuck: 'Stuck' };
  function drawVac(t, m) {
    if (!t) return;
    var q = function (x) { return t.querySelector('[data-l="' + x + '"]'); }, act = m.st !== 'docked';
    t.style.setProperty('--c', VCOL[m.st]); t.setAttribute('data-mode', m.st);
    t.classList.toggle('is-on', act); t.classList.toggle('is-off', !act); t.setAttribute('aria-pressed', m.st === 'cleaning'); t.classList.toggle('is-charging', m.st === 'docked' && m.bat < 100);
    t.style.setProperty('--bat', (m.bat / 100).toFixed(2)); vacSpin(t);
    t._vm = m; t.classList.toggle('is-note', !!m.note && m.st !== 'stuck' && !m.part);
    lightNumber(t, q('big'), q('unit'), VWORD[m.st], '');
    tiers(q('line'), vacLine(m));
    t.querySelectorAll('[data-vroom]').forEach(function (b) { b.setAttribute('aria-pressed', !!((m.st === 'cleaning' || m.st === 'paused' || m.st === 'stuck') && m.rooms.length === 1 && m.rooms[0] === b.dataset.vroom)); });
    var go = t.querySelector('[data-vgo]'); if (go) { go.textContent = m.st === 'cleaning' ? 'Pause' : m.st === 'paused' || m.st === 'stuck' ? 'Resume' : 'Start'; go.classList.toggle('ch-btn--primary', m.st !== 'cleaning'); }
    var dk = t.querySelector('[data-vdock]'); if (dk) dk.disabled = m.st === 'docked' || m.st === 'returning';
  }
  function vacText(st, note, t) {
    var m = t && t._vm;
    if (st === 'attention' && m && m.st === 'stuck') { var w = m.rooms && m.rooms.length && m.rooms[0] !== 'all' && VROOMS[m.rooms[0]] ? vWhere(m) : ''; return [m.fault && m.fault.text ? 'Stuck · ' + m.fault.text : 'Stuck' + (w ? ' in ' + w : '') + ' · help it out', 'Stuck · help it out', 'Help it', 'Stuck']; }
    if (st === 'attention' && m && m.note && !m.part) return [m.note, m.note, m.note, m.note];
    if (st === 'attention' && m && m.part) { var p = m.part, n = p.name.charAt(0).toUpperCase() + p.name.slice(1), sh = n.split(' ').pop(); sh = sh.charAt(0).toUpperCase() + sh.slice(1); return [n + ' ' + p.pct + '% · ' + (p.hours != null ? p.hours + ' h left' : 'replace soon'), 'Replace the ' + p.name.toLowerCase(), sh + ' ' + p.pct + '%', sh + ' ' + p.pct + '%']; }
    switch (st) {
      case 'loading': var l = note || 'Working…'; return [l, l, l.replace(/ .*…$/, '…')];
      case 'unavailable': return ['No connection · check Wi-Fi', 'No connection', 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['Main brush at 20% · replace soon', 'Replace the brush', 'Brush 20%', 'Brush'];
    }
    return ['', '', ''];
  }
  /* Humidifier card. Same skeleton and gestures as the AC. Hero = the target humidity; the line says what it is doing and the room now.
     The material is mist: soft drops rise from the bottom, faster when the room is far from the target. Low water shows in the line; empty = attention. */
  var HMODES = [['auto', 'Auto', '#22a9d4', 'Humidifying'], ['sleep', 'Sleep', '#7b7cf0', 'Quietly humidifying'], ['max', 'Max', '#2f7dff', 'Humidifying fast']];
  var HUM = { name: 'Humidifier', on: true, mode: 'auto', target: 50, room: 41, water: 62, by: 'schedule', ago: 35 };
  var HMICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c2.8 3.6 5.5 6.6 5.5 10.2a5.5 5.5 0 0 1-11 0c0-3.6 2.7-6.6 5.5-10.2z"/><path class="hm__w" d="M9.2 14.6c.9.7 1.9.7 2.8 0s1.9-.7 2.8 0"/></svg>';
  function hmMode(k) { for (var i = 0; i < HMODES.length; i++) if (HMODES[i][0] === k) return HMODES[i]; return HMODES[0]; }
  function humLine(m) {
    var md = hmMode(m.mode), r = Math.round(m.room) + '%';
    if (!m.on) return ['Room ' + r + ' · tap for ' + m.target + '%', 'Room ' + r + ' · off', r + ' now'];
    if (m.water <= 0) return ['Out of water · refill to resume', 'Out of water', 'Refill'];
    var near = m.room >= m.target - 1;
    if (m.water < 20) return ['Water low · room ' + r + ' now', 'Water low · ' + r, 'Water low'];
    return [(near ? 'Holding steady' : md[3]) + ' · room ' + r + ' now', (near ? 'Holding' : md[1]) + ' · ' + r + ' now', r + ' now'];
  }
  function drawHum(t, m) {
    if (!t) return;
    var md = hmMode(m.mode), q = function (x) { return t.querySelector('[data-l="' + x + '"]'); }, run = m.on && m.water > 0;
    t.style.setProperty('--c', md[2]); t.setAttribute('data-mode', m.on ? m.mode : 'off');
    t.classList.toggle('is-on', !!m.on); t.classList.toggle('is-off', !m.on); t.setAttribute('aria-pressed', !!m.on); t.classList.toggle('is-dry', !!(m.on && m.water <= 0));
    var gap = Math.min(1, Math.max(0, m.target - m.room) / 15); t.style.setProperty('--pw', run ? (m.mode === 'max' ? 1 : m.mode === 'sleep' ? .15 + gap * .3 : .25 + gap * .75).toFixed(2) : 0);
    lightNumber(t, q('big'), q('unit'), m.on ? m.target : null, '%');
    tiers(q('line'), humLine(m));
    t.querySelectorAll('[data-hmm]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && b.dataset.hmm === m.mode)); });
    t.querySelectorAll('[data-hact]').forEach(function (b) { b.disabled = !m.on; });
  }
  function humText(st, note) {
    switch (st) {
      case 'loading': var l = note || 'Working…'; return [l, l, l.replace(/ .*…$/, '…')];
      case 'unavailable': return ['No connection · check the plug', 'No connection', 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['Refill the water tank', 'Refill water', 'Refill', 'Refill'];
    }
    return ['', '', ''];
  }
  /* Lock card (SwitchBot Lock Ultra). Locked = calm green, unlocked = warm amber, door open = coral.
     Unlocking needs a press and hold (no pocket taps); locking is one tap. Auto-lock counts down while the door is closed. */
  var LOCK = { locked: true, door: 'closed', bat: 82, by: 'Sam', ago: 8, auto: 0, autoMin: 3 };
  var LKC = { locked: '#2f9e5b', unlocked: '#ffb547', open: '#ff6f4f' };
  function lockKind(m) { return m.door === 'open' ? 'open' : m.locked ? 'locked' : 'unlocked'; }
  function lockLine(m) {
    var k = lockKind(m), who = m.by === 'you' ? 'you' : m.by, a = ago(m.ago);
    if (k === 'open') return ['For ' + dur(Math.max(1, m.ago)) + ' · locks when closed', 'For ' + dur(Math.max(1, m.ago)), 'For ' + short(Math.max(1, m.ago))];
    if (k === 'unlocked' && m.auto) return ['Locks itself in ' + dur(m.auto) + ' · by ' + who, 'Locks in ' + short(m.auto), 'Locks in ' + short(m.auto)];
    return ['By ' + who + ', ' + a, 'By ' + who, who.charAt(0).toUpperCase() + who.slice(1)];
  }
  function drawLock(t, m) {
    if (!t) return;
    t._lk = m; var k = lockKind(m), q = function (x) { return t.querySelector('[data-l="' + x + '"]'); };
    t.style.setProperty('--c', LKC[k]);
    ['locked', 'unlocked', 'open'].forEach(function (x) { t.classList.toggle('is-' + x, x === k); });
    t.setAttribute('aria-pressed', k === 'locked');
    lightNumber(t, q('big'), q('unit'), k === 'locked' ? 'Locked' : k === 'open' ? 'Open' : 'Unlocked', '');
    tiers(q('line'), lockLine(m));
    var b = t.querySelector('[data-lk]'); if (b) { b.dataset.lk = k === 'locked' ? 'unlock' : k === 'open' ? 'wait' : 'lock'; b.disabled = k === 'open'; }
    if (q('btn')) q('btn').innerHTML = k === 'locked' ? '<span class="b-l">Hold to unlock</span><span class="b-s">Hold</span>' : k === 'open' ? '<span class="b-l">Close door to lock</span><span class="b-s">Door open</span>' : 'Lock';
    if (q('door')) q('door').textContent = m.door === 'open' ? 'Door open' : 'Door closed';
    if (q('bat')) q('bat').textContent = 'Battery ' + m.bat + '%';
  }
  function lockText(st, note, m) {
    switch (st) {
      case 'loading': var l = note || 'Working…'; return [l, l, l.replace(/ .*…$/, '…')];
      case 'unavailable': return ['No connection · was ' + (m && lockKind(m) === 'locked' ? 'locked' : 'unlocked'), 'No connection', 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['Jammed · check the door', 'Jammed', 'Jammed', 'Jammed'];
    }
    return ['', '', ''];
  }
  /* Room card: every light of the room on one card. Each light glows in its own corner, in its own colour. */
  function joinNames(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  /* a sideways-scrolling row (room lights, TV apps): fades on whichever side has more */
  function carousel(rl) { if (!rl || rl._sc) return; rl._sc = 1; var fade = function () { rl.classList.toggle('more-l', rl.scrollLeft > 2); rl.classList.toggle('more-r', rl.scrollLeft + rl.clientWidth < rl.scrollWidth - 2); }; rl.addEventListener('scroll', fade, { passive: true }); requestAnimationFrame(fade); if (window.ResizeObserver) new ResizeObserver(fade).observe(rl); }
  function drawRoom(t, Ls) {
    if (!t) return;
    carousel(t.querySelector('.rm__l'));
    var ids = ROOM.ids, on = ids.filter(function (id) { return Ls[id].on; }), n = on.length, mx = 0, gs = t.querySelectorAll('.rm__g');
    ids.forEach(function (id, i) {
      var L = Ls[id], lv = L.on ? ((L.caps || ALLCAPS).dim ? L.level / 100 : .7) : 0, c = colourOf(L.col)[2]; if (lv > mx) mx = lv;
      if (gs[i]) { gs[i].style.setProperty('--c', c); gs[i].style.setProperty('--lv', Math.max(lv, .4)); gs[i].style.setProperty('--o', lv ? (.35 + lv * .55).toFixed(2) : 0); }
      var b = t.querySelector('[data-rl="' + id + '"]'); if (b) { b.style.setProperty('--d', c); b.setAttribute('aria-pressed', !!L.on); }
    });
    t.style.setProperty('--lv', mx.toFixed(2)); if (n) t.style.setProperty('--c', colourOf(Ls[on[0]].col)[2]);
    t.classList.toggle('is-on', n > 0); t.classList.toggle('is-off', !n); t.setAttribute('aria-pressed', n > 0);
    var q = function (k) { return t.querySelector('[data-l="' + k + '"]'); }, names = on.map(function (id) { return Ls[id].short; });
    lightNumber(t, q('big'), q('unit'), n ? n : null, 'of ' + ids.length + ' on');
    tiers(q('line'), n ? [joinNames(names), names.join(', '), names[0] + (n > 1 ? ' +' + (n - 1) : '')] : NIGHT ? ['Tap for Night, lamps low', 'Tap for Night', 'Tap: Night'] : ['Tap to bring them back', 'Tap to turn on', 'Tap: on']);
    var dims = ids.filter(function (id) { return (Ls[id].caps || ALLCAPS).dim; });
    t.querySelectorAll('[data-rmood]').forEach(function (b) { var md = MOODS.filter(function (x) { return x[0] === b.dataset.rmood; })[0]; b.setAttribute('aria-pressed', !!(n && dims.every(function (id) { var L = Ls[id]; return L.on && L.level === md[2] && (!(L.caps || ALLCAPS).temp || L.col === md[3]); }))); });
  }
  /* The number never jumps: it counts to the new level with the glow (600 ms). Switching off it counts down
     to 0 and then fades to "Off"; switching on, "Off" fades out and the count starts from 0. Live drags set it directly. */
  function lightNumber(t, big, unit, target, u) {
    /* The value never counts through in-between numbers. It rolls: the old value slides out (up when the new one is
       higher, down when lower) and the new one slides in from the other side. Off <-> a value fades in place.
       Live drags set it directly; a newer change replaces one still rolling. */
    if (!big) return; u = u == null ? '%' : u;
    var val = big.parentNode, fmt = function (v) { return v == null ? 'Off' : typeof v === 'string' ? v : u === '°' ? deg(v) + '°' : String(Math.round(v)); };
    var set = function (v) { t._lxn = v; big.textContent = fmt(v); if (unit) unit.textContent = v == null || typeof v === 'string' || u === '°' ? '' : u; };
    var cur = t._lxn === undefined ? target : t._lxn;
    clearTimeout(t._lxf);
    if (t.classList.contains('is-drag') || matchMedia('(prefers-reduced-motion: reduce)').matches || !t.isConnected || fmt(cur) === fmt(target)) {
      val.classList.remove('nv-out-up', 'nv-out-down', 'nv-out', 'nv-in-up', 'nv-in-down', 'nv-in'); return set(target);
    }
    var num = typeof cur === 'number' && typeof target === 'number', dir = num ? (target > cur ? 'up' : 'down') : '';
    val.classList.remove('nv-in-up', 'nv-in-down', 'nv-in');
    val.classList.add(num ? 'nv-out-' + dir : 'nv-out');
    t._lxn = target;
    t._lxf = setTimeout(function () {
      set(target);
      val.classList.remove('nv-out-up', 'nv-out-down', 'nv-out');
      val.classList.add(num ? 'nv-in-' + dir : 'nv-in');
      void val.offsetWidth;
      val.classList.remove('nv-in-up', 'nv-in-down', 'nv-in');
    }, 170);
  }
  /* Hold sheet: one per page. open(tile, model, onPick) */
  /* Long-press sheets (light and AC) share one layout: header with power, a big number that rolls like an iOS wheel,
     a ruler you slide (1:1 drag, flick momentum, soft snap, rubber-band ends, ticks swell near the needle),
     then tiles. The ruler sends live values while it moves and commits once it settles. */
  function rsTape(root, o) {
    var tape = root.querySelector('[data-tape]'), needle = root.querySelector('[data-needle]'), ticks = [].slice.call(tape.children);
    var MAX = (o.max - o.min) / o.step * o.gap, pos = 0, raf = 0, drag = null, lastV = null, moved = 0, api = { busy: false, active: false };
    function rubber(x) { var d = 360; return (1 - 1 / (x * 0.55 / d + 1)) * d; }
    function shown(p) { return p < 0 ? -rubber(-p) : p > MAX ? MAX + rubber(p - MAX) : p; }
    function paint(p, quiet) {
      var w = root.clientWidth / 2, x = shown(p); tape.style.transform = 'translate3d(' + (w - x).toFixed(2) + 'px,0,0)'; if (o.onPos) o.onPos(x / o.gap);
      for (var i = 0; i < ticks.length; i++) { var d = Math.abs(parseFloat(ticks[i].style.left) - x), k = Math.max(0, 1 - d / 72); k = k * k * (3 - 2 * k); ticks[i].style.setProperty('--k', k.toFixed(3)); }
      var v = +(o.min + Math.round(Math.max(0, Math.min(MAX, x)) / o.gap) * o.step).toFixed(2);
      if (v !== lastV) { var first = lastV === null; lastV = v; if (!first && !quiet) { needle.classList.remove('tk'); void needle.offsetWidth; needle.classList.add('tk'); if (navigator.vibrate) navigator.vibrate(3); api.busy = true; o.set(v); api.busy = false; } }
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; }
    function settle() { api.active = false; if (o.done) o.done(lastV); }
    function glide(end, v0) { stop(); api.active = true; var p0 = pos, D = end - p0, t0 = performance.now(), dur = Math.min(900, Math.max(260, Math.abs(D) * 2.2 + (v0 ? Math.abs(v0) * 120 : 0)));
      (function f(now) { var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, v0 ? 4 : 3); pos = p0 + D * e; paint(pos); if (k < 1) raf = requestAnimationFrame(f); else { pos = end; paint(pos); raf = 0; settle(); } })(t0); }
    function snapOf(p) { return Math.max(0, Math.min(MAX, Math.round(p / o.gap) * o.gap)); }
    root.addEventListener('pointerdown', function (e) { if (!o.ok()) return; e.stopPropagation(); moved = 0; stop(); api.active = true; drag = { x: e.clientX, p0: pos, s: [[performance.now(), pos]] }; root.setPointerCapture(e.pointerId); root.classList.add('drag'); });
    root.addEventListener('pointermove', function (e) { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientX - drag.x)); pos = drag.p0 - (e.clientX - drag.x); drag.s.push([performance.now(), pos]); if (drag.s.length > 6) drag.s.shift(); paint(pos); });
    function up() { if (!drag) return; root.classList.remove('drag'); var s = drag.s, a = s[0], b = s[s.length - 1], dt = Math.max(1, b[0] - a[0]), v = (performance.now() - b[0] > 80) ? 0 : (b[1] - a[1]) / dt; drag = null;
      if (moved < 5) { api.active = false; return; }
      if (pos < 0 || pos > MAX) return glide(pos < 0 ? 0 : MAX, 0); glide(snapOf(pos + v * 260), v); }
    root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    root.addEventListener('click', function (e) { var hit = document.elementFromPoint(e.clientX, e.clientY), g = hit && hit.closest && hit.closest('[data-rgo]'); if (g && moved < 5 && o.ok()) glide((+g.dataset.rgo - o.min) / o.step * o.gap, 0); });
    api.to = function (v) { if (api.active) return; stop(); pos = (v - o.min) / o.step * o.gap; lastV = null; paint(pos, true); };
    api.kill = stop;
    return api;
  }
  function rsRuler(min, max, step, gap, sub, every, fmt) { /* sub: ticks per step; every: label each N units */
    var t = '', n = Math.round((max - min) / step * sub);
    for (var i = 0; i <= n; i++) { var v = +(min + i * step / sub).toFixed(2), lab = Math.abs(v / every - Math.round(v / every)) < 1e-6 || i === 0, half = !lab && (i % sub === 0) && (Math.abs(v / (every / 2) - Math.round(v / (every / 2))) < 1e-6 || sub > 1);
      t += '<span class="rs__t' + (lab ? ' m' : half ? ' h' : '') + '" style="left:' + (i * gap / sub) + 'px">' + (lab ? '<em data-rgo="' + v + '">' + v + '</em>' : '') + '</span>'; }
    var w = ''; for (var j = 0; j <= Math.round((max - min) / step); j++) w += '<span>' + fmt(+(min + j * step).toFixed(2)) + '</span>';
    return '<div class="rs__big"><div class="rs__wheel" data-wheel><div class="rs__wl" data-wl>' + w + '</div><span class="rs__wtxt" data-wtxt></span></div><div class="rs__sub" data-rsub></div></div>' +
      '<div class="rs__ruler" data-ruler><div class="rs__tape" data-tape>' + t + '</div><span class="rs__needle" data-needle></span></div>';
  }
  function rsWheel(el) { var wl = el.querySelector('[data-wl]'), kids = wl.children, LH = 84;
    return function (i) { wl.style.transform = 'translate3d(0,' + (-i * LH).toFixed(2) + 'px,0)';
      for (var n = Math.max(0, Math.floor(i) - 4); n <= Math.min(kids.length - 1, Math.ceil(i) + 4); n++) { var d = Math.min(1, Math.abs(n - i)); kids[n].style.opacity = (1 - d * .85).toFixed(3); kids[n].style.transform = 'scale(' + (1 - d * .12).toFixed(3) + ')'; } }; }
  var PWR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v8M6.3 6.6a8 8 0 1 0 11.4 0"/></svg>';
  function rsOpen(api, el) { return function (tile, get, pick) { api.tile = tile; api.get = get; api.pick = pick; var th = tile.closest('[data-theme]'); if (th) el.setAttribute('data-theme', th.getAttribute('data-theme')); else el.removeAttribute('data-theme'); api.draw(); api.sync(); el.classList.add('open'); }; }
  function rsBase(el, api) {
    api.close = function () { el.classList.remove('open'); api.tile = null; };
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && el.classList.contains('open')) api.close(); });
    rsSwipe(el, api);
  }
  /* Drag the sheet down to close it, like iOS: it follows the finger, closes past a third of its height or on a quick flick, and springs back otherwise. */
  function rsSwipe(el, api) {
    var g = null, eat = false;
    el.addEventListener('pointerdown', function (e) {
      var p = e.target.closest && e.target.closest('.lx-sheet__p');
      if (!p || e.button > 0 || !el.classList.contains('open') || e.target.closest('[data-ruler], input, textarea, [data-noswipe]')) return;
      var sc = e.target.closest('[data-scroll]'); if (sc && sc.scrollHeight <= sc.clientHeight + 1) sc = null;
      if (sc && sc._fling) { cancelAnimationFrame(sc._fling); sc._fling = 0; }
      g = { p: p, id: e.pointerId, y: e.clientY, x: e.clientX, dy: 0, on: false, h: p.offsetHeight || 400, ts: [[e.timeStamp, e.clientY]], sc: sc, st0: sc ? sc.scrollTop : 0 };
    });
    el.addEventListener('pointermove', function (e) {
      if (!g || e.pointerId !== g.id) return;
      var dy = e.clientY - g.y, dx = e.clientX - g.x;
      if (!g.on) { if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { g = null; return; } if (g.sc ? Math.abs(dy) < 8 : dy < 8) return; g.on = true; g.y = e.clientY; dy = 0; try { el.setPointerCapture(e.pointerId); } catch (x) { } g.p.style.transition = 'none'; el.style.transition = 'none'; }
      /* a list that can scroll scrolls first; once it is at the top, pulling further down moves the sheet */
      if (g.sc) { var want = g.st0 - dy; g.sc.scrollTop = Math.max(0, want); g.dy = Math.max(0, -want); }
      else g.dy = dy > 0 ? dy : dy / (1 - dy / 40) / 3;
      g.p.style.transform = 'translate3d(0,' + g.dy.toFixed(1) + 'px,0)';
      el.style.background = 'rgb(0 0 0 / ' + (.35 * (1 - Math.max(0, g.dy) / g.h)).toFixed(3) + ')';
      g.ts.push([e.timeStamp, e.clientY]); if (g.ts.length > 6) g.ts.shift();
      e.preventDefault();
    });
    var end = function (e) {
      if (!g || e.pointerId !== g.id) return; var d = g; g = null; if (!d.on) return;
      eat = true; setTimeout(function () { eat = false; }, 50);
      var a = d.ts[0], b = d.ts[d.ts.length - 1], v = b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0, p = d.p;
      if (d.sc && d.dy <= 0) { el.style.transition = ''; el.style.background = ''; p.style.transition = ''; p.style.transform = ''; var sc = d.sc, sv = -v * 16;   /* let the list glide on */
        (function fl() { if (Math.abs(sv) < .4) { sc._fling = 0; return; } sc.scrollTop += sv; sv *= .95; sc._fling = requestAnimationFrame(fl); })(); return; }
      var shut = e.type !== 'pointercancel' && (d.dy > d.h / 3 || (v > .5 && d.dy > 20));
      p.style.transition = shut ? 'transform ' + Math.round(Math.max(160, Math.min(320, (d.h - d.dy) / Math.max(v, .9)))) + 'ms cubic-bezier(.3,.7,.4,1)' : 'transform 380ms cubic-bezier(.2,.9,.25,1.15)';
      el.style.transition = ''; el.style.background = '';
      if (shut) { p.style.transform = 'translate3d(0,105%,0)'; api.close(); setTimeout(function () { if (!el.classList.contains('open')) { p.style.transform = ''; p.style.transition = ''; } }, 420); }
      else { p.style.transform = ''; setTimeout(function () { p.style.transition = ''; }, 400); }
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    el.addEventListener('click', function (e) { if (eat) { e.stopPropagation(); e.preventDefault(); } }, true);
  }
  /* AC sheet: target 16–30° in half steps (quarter ticks), mode tiles. */
  var ACIC = {cool:'<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/>',heat:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',dry:'<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>',fan:'<g class="fan"><path d="M12 12c0-3 1-6 4-6s2 4-1 5.5"/><path d="M12 12c3 0 6 1 6 4s-4 2-5.5-1"/><path d="M12 12c0 3-1 6-4 6s-2-4 1-5.5"/><path d="M12 12c-3 0-6-1-6-4s4-2 5.5 1"/></g><circle cx="12" cy="12" r="1.2"/>'};
  var asheet = null;
  function acSheet() {
    if (asheet) return asheet;
    var el = document.createElement('div'); el.className = 'lx-sheet ac-sheet rs';
    el.innerHTML = '<div class="lx-sheet__p" role="dialog" aria-label="Air conditioner"><div class="lx-sheet__grab"></div>' +
      '<div class="lx-sheet__h"><span class="lx__bulb ac__bulb"><svg viewBox="0 0 24 24" aria-hidden="true"><g class="ac__fan"><path d="M12 12c0-3 1-6 4-6s2 4-1 5.5"/><path d="M12 12c3 0 6 1 6 4s-4 2-5.5-1"/><path d="M12 12c0 3-1 6-4 6s-2-4 1-5.5"/><path d="M12 12c-3 0-6-1-6-4s4-2 5.5 1"/></g><circle cx="12" cy="12" r="1.2"/></svg></span><div><b data-sn>AC</b><span data-s></span></div><button class="rs__pw" data-spw aria-label="Switch on or off">' + PWR + '</button></div>' +
      rsRuler(16, 30, .5, 16, 2, 1, function (v) { return deg(v) + '<small>°</small>'; }) +
      '<p class="lx-sheet__sec">Mode</p><div class="rs__tiles">' + ACMODES.map(function (m) { return '<button class="rs__tile" data-sacm="' + m[0] + '" style="--mc:' + m[2] + '"><svg class="rs__ti" viewBox="0 0 24 24" aria-hidden="true">' + ACIC[m[0]] + '</svg>' + m[1] + '</button>'; }).join('') + '</div></div>';
    document.body.appendChild(el);
    var api = { el: el, tile: null, get: null, pick: null };
    var tp = rsTape(el.querySelector('[data-ruler]'), { min: 16, max: 30, step: .5, gap: 16, get: function () { return api.get().target; }, ok: function () { var m = api.get(); return m.on && m.mode !== 'fan'; },
      set: function (v) { api.pick({ target: v, live: true }); }, done: function () { api.pick({ commit: true }); }, onPos: rsWheel(el) });
    api.sync = function () { tp.to(api.get().target); };
    api.draw = function () {
      var m = api.get(), md = acMode(m.mode), tx = !m.on ? 'Off' : m.mode === 'fan' ? 'Fan' : '';
      el.classList.toggle('is-on', !!m.on); el.classList.toggle('rs--fixed', !m.on || m.mode === 'fan'); el.style.setProperty('--c', md[2]);
      if (tx) el.querySelector('[data-wtxt]').textContent = tx; el.querySelector('[data-wheel]').classList.toggle('txt', !!tx);
      el.querySelector('[data-rsub]').textContent = !m.on ? '' : m.mode === 'fan' ? 'No target in fan mode' : 'Slide the ruler to set';
      el.querySelector('[data-sn]').textContent = m.name;
      var ln = api.tile && api.tile.querySelector('[data-l="line"] .t-l'); el.querySelector('[data-s]').textContent = ln ? ln.textContent : '';
      el.querySelector('[data-spw]').setAttribute('aria-pressed', !!m.on);
      el.querySelectorAll('[data-sacm]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && b.dataset.sacm === m.mode)); });
      if (!tp.busy) tp.to(m.target);
    };
    api.open = rsOpen(api, el); rsBase(el, api);
    el.addEventListener('click', function (e) {
      if (e.target === el) return api.close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sacm) api.pick({ mode: b.dataset.sacm }); else if (b.hasAttribute('data-spw')) api.pick({ power: true });
    });
    return asheet = api;
  }
  /* Feeder sheet: portions on the ruler (1–6) with a rolling number, one big Feed button, then today's meals (tap to skip or bring back). */
  var fsheet = null;
  function feedSheet() {
    if (fsheet) return fsheet;
    var el = document.createElement('div'); el.className = 'lx-sheet ac-sheet fd-sheet rs';
    el.innerHTML = '<div class="lx-sheet__p" role="dialog" aria-label="Pet feeder"><div class="lx-sheet__grab"></div>' +
      '<div class="lx-sheet__h"><span class="lx__bulb ac__bulb">' + FDICON + '</span><div><b data-sn>Feeder</b><span data-s></span></div></div>' +
      rsRuler(1, 6, 1, 44, 1, 1, function (v) { return v + '<small>' + (v === 1 ? ' portion' : ' portions') + '</small>'; }) +
      '<button class="vc-sheet__main fd-sheet__go" data-sfgo>Feed now</button>' +
      '<div class="fd-sheet__food"><i></i><span data-sfood></span></div>' +
      '<p class="lx-sheet__sec">Today</p><div class="fd-sheet__meals" data-smeals></div></div>';
    document.body.appendChild(el);
    var api = { el: el, tile: null, get: null, pick: null, n: 1 };
    var tp = rsTape(el.querySelector('[data-ruler]'), { min: 1, max: 6, step: 1, gap: 44, get: function () { return api.n; }, ok: function () { return api.get().food > 0; },
      set: function (v) { api.n = v; api.draw(); }, onPos: rsWheel(el) });
    api.sync = function () { api.n = api.get().portion || 1; tp.to(api.n); };
    api.draw = function () {
      var m = api.get(), n = fNext(m);
      el.classList.add('is-on'); el.classList.toggle('rs--fixed', m.food <= 0); el.style.setProperty('--c', '#e8964a'); el.style.setProperty('--food', (m.food / 100).toFixed(2));
      el.querySelector('[data-sn]').textContent = m.name;
      var ln = api.tile && api.tile.querySelector('[data-l="line"] .t-l'); el.querySelector('[data-s]').textContent = ln ? ln.textContent : '';
      el.querySelector('[data-wtxt]').textContent = 'Empty'; el.querySelector('[data-wheel]').classList.toggle('txt', m.food <= 0);
      el.querySelector('[data-rsub]').textContent = m.food <= 0 ? 'Refill the tank to feed' : 'Slide to choose';
      var go = el.querySelector('[data-sfgo]'); go.textContent = m.food <= 0 ? 'Out of food' : 'Feed ' + api.n + (api.n === 1 ? ' portion' : ' portions') + ' now'; go.disabled = m.food <= 0;
      var fr = el.querySelector('.fd-sheet__food'), pct = m.foodPct !== false;   /* the kit's own model is always a percentage */
      fr.hidden = !pct && !m.foodLabel; fr.classList.toggle('is-text', !pct);
      el.querySelector('[data-sfood]').textContent = pct ? 'Food in the tank ' + Math.round(m.food) + '%' : (m.foodLabel || '');
      el.querySelector('[data-smeals]').innerHTML = m.meals.map(function (x, i) { var past = x.done || x.t <= m.now; return '<button class="rs__tile fd-sheet__meal' + (x.done ? ' is-done' : '') + (x.skip && !x.done ? ' is-skip' : '') + '" data-sfm="' + i + '"' + (past ? ' disabled' : '') + ' aria-pressed="' + (n.today && n.i === i) + '" style="--mc:#e8964a"><b>' + fm(x.t) + '</b><small>' + (x.done ? 'Eaten' : x.skip ? 'Skipped' : x.p + (x.p === 1 ? ' portion' : ' portions')) + '</small></button>'; }).join('');
      if (!tp.busy && !tp.active) tp.to(api.n);
    };
    api.open = rsOpen(api, el); rsBase(el, api);
    el.addEventListener('click', function (e) {
      if (e.target === el) return api.close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-sfgo')) return api.pick({ feed: api.n });
      if (b.dataset.sfm) return api.pick({ skip: +b.dataset.sfm });
    });
    return fsheet = api;
  }
  /* Room sheet: hold a room card to see every light in it as a row, each a full light card. The cards themselves are filled in by whoever opens it (api.fill). */
  var rmsheet = null;
  function roomSheet() {
    if (rmsheet) return rmsheet;
    var el = document.createElement('div'); el.className = 'lx-sheet rs rm-sheet';
    el.innerHTML = '<div class="lx-sheet__p" role="dialog" aria-label="Room"><div class="lx-sheet__grab"></div>' +
      '<div class="lx-sheet__h"><span class="lx__bulb">' + icon('room') + '</span><div><b data-sn>Room</b><span data-s></span></div><button class="rs__pw" data-spw aria-label="All on or off">' + PWR + '</button></div>' +
      '<div class="rm-sheet__grid" data-rgrid data-scroll></div></div>';
    document.body.appendChild(el);
    var api = { el: el, tile: null, get: null, pick: null, fill: null };
    api.sync = function () { };
    api.draw = function () {
      var m = api.get(); if (!m) return; var n = m.ids.filter(function (id) { return m.Ls[id].on; }).length;
      el.classList.toggle('is-on', n > 0); if (n) el.style.setProperty('--c', colourOf(m.Ls[m.ids.filter(function (id) { return m.Ls[id].on; })[0]].col)[2]);
      el.querySelector('[data-sn]').textContent = m.name;
      el.querySelector('[data-s]').textContent = n ? n + ' of ' + m.ids.length + ' on' : 'All off';
      if (api.fill) api.fill(el.querySelector('[data-rgrid]'));
    };
    el.querySelector('[data-scroll]').addEventListener('wheel', function (e) { this.scrollTop += e.deltaY; e.preventDefault(); }, { passive: false });
    api.open = rsOpen(api, el); rsBase(el, api);
    el.addEventListener('click', function (e) {
      if (e.target === el) return api.close();
      var b = e.target.closest && e.target.closest('[data-spw]'); if (b) return api.pick({ power: true });
    });
    return rmsheet = api;
  }
  /* TV sheet: power, volume on the ruler (0–40) with the rolling number, play/pause and mute, then the apps. */
  var tsheet = null;
  var TVPLAY = '<path d="M8 5.5v13l10.5-6.5z"/>', TVPAUSE = '<path d="M8 5.5v13M16 5.5v13"/>', TVMUTE = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>', TVSND = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>';
  function tvSheet() {
    if (tsheet) return tsheet;
    var el = document.createElement('div'); el.className = 'lx-sheet ac-sheet tv-sheet rs';
    el.innerHTML = '<div class="lx-sheet__p" role="dialog" aria-label="TV"><div class="lx-sheet__grab"></div>' +
      '<div class="lx-sheet__h"><span class="lx__bulb ac__bulb">' + TVICON + '</span><div><b data-sn>TV</b><span data-s></span></div><button class="rs__pw" data-spw aria-label="Switch on or off">' + PWR + '</button></div>' +
      rsRuler(0, 100, 1, 6, 1, 10, function (v) { return v + '<small> vol</small>'; }) +
      '<div class="tv-rm"><div class="tv-rm__pad" role="group" aria-label="Direction pad">' + [['up', 'Up', 'M7 14l5-5 5 5'], ['right', 'Right', 'M10 7l5 5-5 5'], ['down', 'Down', 'M7 10l5 5 5-5'], ['left', 'Left', 'M14 7l-5 5 5 5']].map(function (k) { return '<button class="tv-rm__d tv-rm__' + k[0] + '" data-rk="' + k[0] + '" aria-label="' + k[1] + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + k[2] + '"/></svg></button>'; }).join('') +
      '<button class="tv-rm__ok" data-rk="ok">OK</button></div>' +
      '<div class="tv-rm__keys"><button class="tv-rm__k" data-rk="back" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7 4.5 11.5 9 16"/><path d="M5 11.5h9a5 5 0 0 1 0 10h-2"/></svg><small>Back</small></button>' +
      '<button class="tv-rm__k" data-rk="home" aria-label="Home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 11 12 4.5l7.5 6.5v8.5h-5v-5h-5v5h-5z"/></svg><small>Home</small></button>' +
      '<button class="tv-rm__k" data-stplay><svg viewBox="0 0 24 24" aria-hidden="true"></svg><small></small></button>' +
      '<button class="tv-rm__k" data-stmute><svg viewBox="0 0 24 24" aria-hidden="true"></svg><small></small></button></div></div>' +
      '<p class="lx-sheet__sec">Apps</p><div class="tv-sheet__apps ch-car" data-sapps></div></div>';
    document.body.appendChild(el);
    var api = { el: el, tile: null, get: null, pick: null };
    var tp = rsTape(el.querySelector('[data-ruler]'), { min: 0, max: 100, step: 1, gap: 6, get: function () { return api.get().vol; }, ok: function () { return !!api.get().on; },
      set: function (v) { api.pick({ vol: v, live: true }); }, done: function () { api.pick({ commit: true }); }, onPos: rsWheel(el) });
    api.sync = function () { tp.to(api.get().vol); };
    api.draw = function () {
      var m = api.get(), a = tvApp(m.app);
      el.classList.toggle('is-on', !!m.on); el.classList.toggle('rs--fixed', !m.on); el.style.setProperty('--c', a[2]);
      el.querySelector('[data-wtxt]').textContent = 'Off'; el.querySelector('[data-wheel]').classList.toggle('txt', !m.on);
      el.querySelector('[data-rsub]').textContent = m.on ? (m.muted ? 'Muted · slide to unmute' : 'Volume') : '';
      el.querySelector('[data-sn]').textContent = m.name;
      var ln = api.tile && api.tile.querySelector('[data-l="line"] .t-l'); el.querySelector('[data-s]').textContent = ln ? ln.textContent : '';
      el.querySelector('[data-spw]').setAttribute('aria-pressed', !!m.on);
      var pl = el.querySelector('[data-stplay]'); pl.disabled = !m.on; pl.querySelector('svg').innerHTML = m.playing ? TVPAUSE : TVPLAY; pl.querySelector('small').textContent = m.playing ? 'Pause' : 'Play';
      var mu = el.querySelector('[data-stmute]'); mu.disabled = !m.on; mu.querySelector('svg').innerHTML = m.muted ? TVMUTE : TVSND; mu.querySelector('small').textContent = m.muted ? 'Unmute' : 'Mute'; el.querySelectorAll('[data-rk]').forEach(function (b) { b.disabled = !m.on; }); mu.setAttribute('aria-pressed', !!(m.on && m.muted));
      var sig = TVAPPS.map(function (x) { return x[0] + x[1]; }).join('|'), box = el.querySelector('[data-sapps]');
      carousel(box); box.toggleAttribute('data-many', TVAPPS.length > 4);
      if (box._sig !== sig) { box._sig = sig; box.innerHTML = TVAPPS.map(function (x) { return '<button class="rs__tile tv-sheet__app" data-stapp="' + x[0] + '" style="--mc:' + x[2] + ';--ac:' + x[2] + '" aria-label="' + x[1] + '" title="' + x[1] + '">' + tvIcon(x) + '</button>'; }).join(''); }
      el.querySelectorAll('[data-stapp]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && b.dataset.stapp === m.app)); });
      if (!tp.busy && !tp.active) tp.to(m.vol);
    };
    api.open = rsOpen(api, el); rsBase(el, api);
    el.addEventListener('click', function (e) {
      if (e.target === el) return api.close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.stapp) api.pick({ app: b.dataset.stapp }); else if (b.hasAttribute('data-spw')) api.pick({ power: true });
      else if (b.hasAttribute('data-stplay')) api.pick({ play: true }); else if (b.hasAttribute('data-stmute')) api.pick({ mute: true });
      else if (b.dataset.rk) { /* remote keys are fire-and-forget: a press flash and a tap of haptics, nothing waits */ b.classList.remove('is-hit'); void b.offsetWidth; b.classList.add('is-hit'); if (navigator.vibrate) navigator.vibrate(6); api.pick({ key: b.dataset.rk }); }
    });
    return tsheet = api;
  }
  /* Presence sheet: one row per person (where, since when, how far, time out today), then the two house modes. */
  var psheet = null;
  function presSheet() {
    if (psheet) return psheet;
    var el = document.createElement('div'); el.className = 'lx-sheet ac-sheet pr-sheet rs';
    el.innerHTML = '<div class="lx-sheet__p" role="dialog" aria-label="Who is home"><div class="lx-sheet__grab"></div>' +
      '<div class="lx-sheet__h"><span class="lx__bulb ac__bulb">' + PRICON + '</span><div><b data-sn>Home</b><span data-s></span></div></div>' +
      '<div class="pr-sheet__ppl" data-sppl></div>' +
      '<p class="lx-sheet__sec">House mode</p><div class="pr-sheet__modes"><button class="rs__tile pr-sheet__mode" data-spm="away" style="--mc:#5d6b86"><b>Away mode</b><small>Lights and ACs off, door locked</small></button>' +
      '<button class="rs__tile pr-sheet__mode" data-spm="guests" style="--mc:#3fae7a"><b>Guests</b><small>Keep the house on when you leave</small></button></div></div>';
    document.body.appendChild(el);
    var api = { el: el, tile: null, get: null, pick: null, sync: function () {} };
    api.draw = function () {
      var m = api.get(), nH = m.people.filter(function (x) { return x.st === 'home'; }).length;
      el.classList.add('is-on'); el.style.setProperty('--c', nH ? '#3fae7a' : '#8b93a7');
      el.querySelector('[data-sn]').textContent = nH === m.people.length ? 'Everyone is home' : nH ? nH + ' of ' + m.people.length + ' home' : 'Nobody is home';
      var ln = api.tile && api.tile.querySelector('[data-l="line"] .t-l'); el.querySelector('[data-s]').textContent = ln ? ln.textContent : '';
      el.querySelector('[data-sppl]').innerHTML = m.people.map(function (x) {
        var main = x.st === 'home' ? 'Home · ' + x.room : x.st === 'coming' ? 'On the way · ' + dur(x.eta) : 'Out · ' + (x.zone || 'away'),
          sub = x.st === 'home' ? 'Since ' + fm(x.since) : prWhere(x) + (x.st === 'coming' ? ' away' : ' from home') + ' · left ' + fm(x.since);
        return '<div class="pr-sheet__row' + (x.st !== 'home' ? ' is-out' : '') + '" style="--pc:' + x.hue + '"><span class="pr__av">' + x.ini + '</span><div><b>' + x.name + '</b><span>' + main + '</span></div><div class="pr-sheet__r"><small>' + sub + '</small><small>Out today ' + short(x.today) + '</small></div></div>';
      }).join('');
      el.querySelectorAll('[data-spm]').forEach(function (b) { b.setAttribute('aria-pressed', !!m[b.dataset.spm]); });
    };
    api.open = rsOpen(api, el); rsBase(el, api);
    el.addEventListener('click', function (e) {
      if (e.target === el) return api.close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.spm) return api.pick({ mode: b.dataset.spm });
    });
    return psheet = api;
  }
  /* Vacuum sheet: pick rooms (any mix), pick power, then one big button. While it cleans: pause and send home. */
  var vsheet = null;
  function vacSheet() {
    if (vsheet) return vsheet;
    var el = document.createElement('div'); el.className = 'lx-sheet ac-sheet vc-sheet rs';
    var rooms = Object.keys(VROOMS).filter(function (k) { return k !== 'all'; });
    el.innerHTML = '<div class="lx-sheet__p" role="dialog" aria-label="Robot vacuum"><div class="lx-sheet__grab"></div>' +
      '<div class="lx-sheet__h"><span class="lx__bulb ac__bulb">' + VCICON + '</span><div><b data-sn>Robot vacuum</b><span data-s></span></div></div>' +
      '<div class="vc-sheet__bat"><i></i><span data-sbat></span></div>' +
      (rooms.length ? '<p class="lx-sheet__sec">Rooms</p>' : '') + '<div class="vc-sheet__rooms"' + (rooms.length ? '' : ' hidden') + '>' + rooms.map(function (k) { return '<button class="rs__tile vc-sheet__room" data-svr="' + k + '" style="--mc:#8b6cf0"><b>' + VROOMS[k][1] + '</b><small>' + VROOMS[k][2] + ' m²</small></button>'; }).join('') + '</div>' +
      '<p class="lx-sheet__sec">Power</p><div class="rs__tiles">' + VPOWER.map(function (x, i) { return '<button class="rs__tile vc-sheet__pw" data-svp="' + x[0] + '" style="--mc:#8b6cf0"><span class="vc-sheet__lv">' + [0, 1, 2, 3].map(function (j) { return '<i' + (j <= i ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' + x[1] + '</button>'; }).join('') + '</div>' +
      '<div data-sparts></div>' +
      '<div class="vc-sheet__go"><button class="vc-sheet__main" data-svgo></button><button class="vc-sheet__home" data-svhome>Send home</button></div></div>';
    document.body.appendChild(el);
    var api = { el: el, tile: null, get: null, pick: null, sel: null };
    api.sync = function () { var m = api.get(); api.sel = m.rooms.indexOf('all') >= 0 ? [] : m.rooms.slice(); };
    api.draw = function () {
      var m = api.get(), busyNow = m.st === 'cleaning' || m.st === 'paused' || m.st === 'stuck', sel = api.sel || [];
      el.classList.toggle('is-on', m.st !== 'docked'); el.style.setProperty('--c', VCOL[m.st]); el.style.setProperty('--bat', (m.bat / 100).toFixed(2));
      el.querySelector('[data-sn]').textContent = m.name;
      var ln = api.tile && api.tile.querySelector('[data-l="line"] .t-l'); el.querySelector('[data-s]').textContent = ln ? ln.textContent : '';
      el.querySelector('[data-sbat]').textContent = 'Battery ' + Math.round(m.bat) + '%' + (m.st === 'docked' && m.bat < 100 ? ' · charging' : '');
      el.querySelectorAll('[data-svr]').forEach(function (b) { b.setAttribute('aria-pressed', sel.indexOf(b.dataset.svr) >= 0); b.disabled = busyNow; });
      el.querySelectorAll('[data-svp]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.svp === m.power); });
      var plan = sel.length ? sel.reduce(function (a, r) { return a + VROOMS[r][2]; }, 0) : VROOMS.all[2], mins = Math.round(plan * 1.4);
      el.querySelector('[data-svgo]').textContent = m.st === 'cleaning' ? 'Pause' : busyNow ? 'Resume' : (sel.length ? 'Clean ' + (sel.length === 1 ? VROOMS[sel[0]][1] : sel.length + ' rooms') : 'Clean everything') + ' · about ' + mins + ' min';
      el.querySelector('[data-svhome]').hidden = m.st === 'docked' || m.st === 'returning';
      var pp = el.querySelector('[data-sparts]'), parts = m.parts || [], sig = JSON.stringify(parts) + '|' + (api.ask || '');
      if (pp._sig !== sig) { pp._sig = sig;
        pp.innerHTML = parts.length ? '<p class="lx-sheet__sec">Parts</p><div class="vc-parts">' + parts.map(function (x) {
          return '<div class="vc-part' + (x.warn ? ' is-worn' : '') + '" style="--p:' + Math.max(0, Math.min(100, x.pct)) / 100 + '"><div class="vc-part__t"><b></b><span>' + x.pct + '%' + (x.hours != null ? ' · ' + x.hours + ' h left' : '') + '</span></div><i></i>' +
            (x.reset && x.warn ? '<button class="vc-part__reset" data-svreset="' + x.key + '">' + (api.ask === x.key ? 'Tap again to reset' : 'Replaced it') + '</button>' : '') + '</div>'; }).join('') + '</div>' : '';
        pp.querySelectorAll('.vc-part b').forEach(function (b, i) { b.textContent = parts[i].name; }); }
    };
    api.open = rsOpen(api, el); rsBase(el, api);
    el.addEventListener('click', function (e) {
      if (e.target === el) return api.close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.svr) { var s2 = api.sel || [], i = s2.indexOf(b.dataset.svr); if (i >= 0) s2.splice(i, 1); else s2.push(b.dataset.svr); api.sel = s2; return api.draw(); }
      if (b.dataset.svp) return api.pick({ power: b.dataset.svp });
      if (b.hasAttribute('data-svgo')) return api.pick({ go: true, rooms: (api.sel && api.sel.length) ? api.sel.slice() : ['all'] });
      if (b.hasAttribute('data-svhome')) return api.pick({ home: true });
      if (b.dataset.svreset) { if (api.ask !== b.dataset.svreset) { api.ask = b.dataset.svreset; clearTimeout(api._askT); api._askT = setTimeout(function () { api.ask = null; api.draw(); }, 4000); return api.draw(); } api.ask = null; return api.pick({ reset: b.dataset.svreset }); }
    });
    return vsheet = api;
  }
  /* Humidifier sheet: target 30–80 %, mode tiles. Same panel as the AC. */
  var HMIC = { auto: '<path d="M12 4.5c2.3 3 4.5 5.4 4.5 8.4a4.5 4.5 0 0 1-9 0c0-3 2.2-5.4 4.5-8.4z"/><path d="M10 14.2h4M12 12.2v4"/>', sleep: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>', max: '<path d="M8 4.5c2 2.6 4 4.8 4 7.4a4 4 0 0 1-8 0c0-2.6 2-4.8 4-7.4zM16 8.5c1.6 2 3 3.7 3 5.7a3 3 0 0 1-6 0"/>' };
  var hsheet = null;
  function humSheet() {
    if (hsheet) return hsheet;
    var el = document.createElement('div'); el.className = 'lx-sheet ac-sheet hm-sheet rs';
    el.innerHTML = '<div class="lx-sheet__p" role="dialog" aria-label="Humidifier"><div class="lx-sheet__grab"></div>' +
      '<div class="lx-sheet__h"><span class="lx__bulb ac__bulb">' + HMICON + '</span><div><b data-sn>Humidifier</b><span data-s></span></div><button class="rs__pw" data-spw aria-label="Switch on or off">' + PWR + '</button></div>' +
      rsRuler(30, 80, 1, 7, 1, 10, function (v) { return v + '<small>%</small>'; }) +
      '<p class="lx-sheet__sec">Mode</p><div class="rs__tiles">' + HMODES.map(function (m) { return '<button class="rs__tile" data-shm="' + m[0] + '" style="--mc:' + m[2] + '"><svg class="rs__ti" viewBox="0 0 24 24" aria-hidden="true">' + HMIC[m[0]] + '</svg>' + m[1] + '</button>'; }).join('') + '</div></div>';
    document.body.appendChild(el);
    var api = { el: el, tile: null, get: null, pick: null };
    var tp = rsTape(el.querySelector('[data-ruler]'), { min: 30, max: 80, step: 1, gap: 7, get: function () { return api.get().target; }, ok: function () { return !!api.get().on; },
      set: function (v) { api.pick({ target: v, live: true }); }, done: function () { api.pick({ commit: true }); }, onPos: rsWheel(el) });
    api.sync = function () { tp.to(api.get().target); };
    api.draw = function () {
      var m = api.get(), md = hmMode(m.mode);
      el.classList.toggle('is-on', !!m.on); el.classList.toggle('rs--fixed', !m.on); el.style.setProperty('--c', md[2]);
      el.querySelector('[data-wtxt]').textContent = 'Off'; el.querySelector('[data-wheel]').classList.toggle('txt', !m.on);
      el.querySelector('[data-rsub]').textContent = m.on ? 'Target humidity · water ' + Math.round(m.water) + '%' : '';
      el.querySelector('[data-sn]').textContent = m.name;
      var ln = api.tile && api.tile.querySelector('[data-l="line"] .t-l'); el.querySelector('[data-s]').textContent = ln ? ln.textContent : '';
      el.querySelector('[data-spw]').setAttribute('aria-pressed', !!m.on);
      el.querySelectorAll('[data-shm]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && b.dataset.shm === m.mode)); });
      if (!tp.busy) tp.to(m.target);
    };
    api.open = rsOpen(api, el); rsBase(el, api);
    el.addEventListener('click', function (e) {
      if (e.target === el) return api.close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.shm) api.pick({ mode: b.dataset.shm }); else if (b.hasAttribute('data-spw')) api.pick({ power: true });
    });
    return hsheet = api;
  }
  /* Light sheet: brightness 1–100 %, white tones and colours only when the light has them; a plain switch gets one big toggle. */
  var sheet = null;
  function lightSheet() {
    if (sheet) return sheet;
    var el = document.createElement('div'); el.className = 'lx-sheet rs';
    el.innerHTML = '<div class="lx-sheet__p" role="dialog" aria-label="Light"><div class="lx-sheet__grab"></div>' +
      '<div class="lx-sheet__h"><span class="lx__bulb">' + icon('lamp') + '</span><div><b data-sn>Light strip</b><span data-s></span></div><button class="rs__pw" data-spw aria-label="Switch on or off">' + PWR + '</button></div>' +
      '<div class="rs__dim">' + rsRuler(1, 100, 1, 7, 1, 10, function (v) { return v + '<small>%</small>'; }) + '</div>' +
      '<button class="rs__sw" data-spw aria-label="Switch"><span></span></button>' +
      '<div class="rs__col"><p class="lx-sheet__sec">Colour</p><div class="rs__sws">' + TONES.map(function (t) { return '<button class="rs__temp" data-scol="' + t[0] + '" style="--mc:' + t[2] + '"><i></i><span>' + t[1] + '</span></button>'; }).join('') + '<b class="rs__sep rs__temp"></b>' +
        COLOURS.map(function (t) { return '<button class="rs__hue" data-scol="' + t[0] + '" style="--mc:' + t[2] + '"><i></i><span>' + t[1] + '</span></button>'; }).join('') + '</div></div></div>';
    document.body.appendChild(el);
    var api = { el: el, tile: null, get: null, pick: null };
    var tp = rsTape(el.querySelector('[data-ruler]'), { min: 1, max: 100, step: 1, gap: 7, get: function () { return api.get().level; }, ok: function () { return !!api.get().on; },
      set: function (v) { api.pick({ level: v, live: true }); }, done: function () { api.pick({ commit: true }); }, onPos: rsWheel(el) });
    api.sync = function () { tp.to(api.get().level); };
    api.draw = function () {
      var m = api.get(), c = colourOf(m.col), cp = m.caps || ALLCAPS;
      el.classList.toggle('is-on', !!m.on); el.style.setProperty('--c', c[2]);
      el.classList.toggle('no-dim', !cp.dim); el.classList.toggle('no-temp', !cp.temp); el.classList.toggle('no-col', !cp.color);
      el.querySelector('[data-wtxt]').textContent = 'Off'; el.querySelector('[data-wheel]').classList.toggle('txt', !m.on);
      el.querySelector('[data-rsub]').textContent = m.on ? 'Slide to dim' : '';
      el.querySelector('[data-sn]').textContent = m.name || 'Light';
      var s; if (!cp.dim) s = 'Plain switch'; else if (!m.on) { var no = nextOn(m); s = 'Comes back at ' + no.level + '%' + (cp.temp || cp.color ? ' · ' + colourOf(no.col)[1] : '') + (no.night ? ' (night)' : ''); }
      else { var ln = api.tile && api.tile.querySelector('[data-l="line"] .t-l'); s = ln ? ln.textContent : ''; }
      el.querySelector('[data-s]').textContent = s;
      el.querySelectorAll('[data-spw]').forEach(function (b) { b.setAttribute('aria-pressed', !!m.on); });
      el.querySelectorAll('[data-scol]').forEach(function (b) { b.setAttribute('aria-pressed', !!(m.on && m.col === b.dataset.scol)); });
      if (!tp.busy) tp.to(m.level);
    };
    api.open = rsOpen(api, el); rsBase(el, api);
    el.addEventListener('click', function (e) {
      if (e.target === el) return api.close();
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.scol) api.pick({ col: b.dataset.scol }); else if (b.hasAttribute('data-spw')) api.pick({ power: true });
    });
    return sheet = api;
  }

  /* Card states. Every card gets the same set; the text depends on the kind of card. */
  var STATES = {
    loading: { label: 'Loading' },
    unavailable: { label: 'Unavailable' },
    noresp: { label: "Didn't respond" },
    attention: { label: 'Needs attention' }
  };
  var ATTN = { timer: ['Needs water', 'Needs water'], device: ['Needs water', 'Needs water'], light: ['Firmware update ready', 'Update ready'] };
  /* Returns [full, short]; the short text shows on 2-wide cards. */
  function statusText(kind, st, on, note) {
    var at = T.running ? hhmm(T.now + T.left) : '';
    switch (st) {
      case 'loading': var l = note || (kind === 'timer' ? (T.running ? 'Stopping…' : 'Starting…') : (on ? 'Turning off…' : 'Turning on…')); return [l, l];
      case 'unavailable': return ['No connection' + (kind === 'timer' && at ? ' · off at ' + at : ''), 'No connection'];
      case 'noresp': return ["Didn't respond · tap to retry", 'No response'];
      case 'attention': return ATTN[kind] || ['Needs attention', 'Needs attention'];
      case 'finished': return ['Turned off at ' + hhmm(T.now), 'Done · ' + hhmm(T.now)];
      case 'stuck': return ["Couldn't turn off · retrying", "Couldn't turn off"];
    }
    return ['', ''];
  }
  /* Timer status texts: [long, medium, short, 2x2 word] */
  function timerText(st, note) {
    var at = T.running ? hhmm(T.now + T.left) : '';
    switch (st) {
      case 'loading': var l = note || (T.running ? 'Stopping…' : 'Starting…'); return [l, l.replace(/ .*…$/, '…'), l.replace(/ .*…$/, '…')];
      case 'unavailable': return ['No connection' + (at ? ' · off at ' + at : ''), 'No connection', 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['Needs water', 'Needs water', 'Needs water', 'Needs water'];
      case 'finished': return ['Turned off at ' + hhmm(T.now), 'Off at ' + hhmm(T.now), 'Off at ' + hhmm(T.now), 'Done'];
      case 'stuck': return ["Couldn't turn off · retrying", 'Retrying…', 'Retrying…', 'Still on'];
    }
    return ['', '', ''];
  }
  function lightText(st, note, on) {
    switch (st) {
      case 'loading': var l = note || (on ? 'Turning off…' : 'Turning on…'); return [l, l, l.replace(/ .*…$/, '…')];
      case 'unavailable': return ['No connection', 'No connection', 'Offline', 'Offline'];
      case 'noresp': return ["Didn't respond · tap to retry", "Didn't respond", 'No response', 'No response'];
      case 'attention': return ['Firmware update ready', 'Update ready', 'Update', 'Update'];
    }
    return ['', '', ''];
  }
  function setState(tile, st, note) {
    if (!tile) return;
    if (st) tile.setAttribute('data-state', st); else tile.removeAttribute('data-state');
    tile.setAttribute('aria-busy', st === 'loading');
    var s = tile.querySelector('[data-status]');
    if (!s) return;
    var tx = st ? statusText(tile.dataset.kind, st, !tile.classList.contains('is-off') && (tile.dataset.kind !== 'timer' || T.running), note) : ['', ''];
    if (tile.dataset.kind === 'timer' || tile.dataset.kind === 'light' || tile.dataset.kind === 'room' || tile.dataset.kind === 'lock' || tile.dataset.kind === 'ac' || tile.dataset.kind === 'hum' || tile.dataset.kind === 'vac' || tile.dataset.kind === 'feed' || tile.dataset.kind === 'pres' || tile.dataset.kind === 'tv') {
      /* keep the last text while fading out, so nothing blinks empty. Three lengths; CSS shows the one that fits. */
      if (st) {
        var tt = tile.dataset.kind === 'tv' ? tvText(st, note) : tile.dataset.kind === 'pres' ? presText(st, note) : tile.dataset.kind === 'feed' ? feedText(st, note) : tile.dataset.kind === 'vac' ? vacText(st, note, tile) : tile.dataset.kind === 'hum' ? humText(st, note) : tile.dataset.kind === 'ac' ? acText(st, note) : tile.dataset.kind === 'lock' ? lockText(st, note, tile._lk) : tile.dataset.kind !== 'timer' ? lightText(st, note, tile.classList.contains('is-on')) : timerText(st, note);
        s.innerHTML = '<span class="t-l"></span><span class="t-m"></span><span class="t-s"></span>';
        s.children[0].textContent = tt[0]; s.children[1].textContent = tt[1]; s.children[2].textContent = tt[2];
        var ab = tile.querySelector('[data-alt-big]'), as = tile.querySelector('[data-alt-sm]');
        if (ab && (st === 'finished' || st === 'stuck')) ab.textContent = st === 'finished' ? 'Done' : 'Still on';
        if (as) as.textContent = tt[3] || tt[2];
      }
      return;
    }
    s.innerHTML = '<span class="ch-s-full"></span><span class="ch-s-short"></span>';
    s.firstChild.textContent = tx[0]; s.lastChild.textContent = tx[1];
  }

  /* Waves timer simulation (demo clock: 1 second = 1 minute) */
  var T = { now: 11 * 60 + 16, total: 60, left: 42, running: true, tick: null };
  function hhmm(m) { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  function dur(m) { return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min'; }
  function setT(k, v) { document.querySelectorAll('[data-t="' + k + '"]').forEach(function (e) { e.textContent = v; }); }
  function drawTimer() {
    var f = T.running && T.total ? T.left / T.total : 0;
    document.querySelectorAll('.ch-wet .ch-water, .ch-cup .ch-water').forEach(function (w) { if (w.closest('[data-state="loading"], .is-pouring')) return; w.style.height = (f * 100) + '%'; });
    document.querySelectorAll('[data-timer]').forEach(function (t) { t.classList.toggle('is-off', !T.running); var ic = t.querySelector('.ch-icon'); if (ic) ic.setAttribute('data-hue', T.running ? 'blue' : 'neutral'); });
    setT('mid', T.running ? 'Off in ' + dur(T.left) + ' · ' + hhmm(T.now + T.left) : 'Timer off · tap for 1 h');
    setT('endline', T.running ? 'Off at ' + hhmm(T.now + T.left) : 'Tap for 1 h');
    document.querySelectorAll('[data-go]').forEach(function (b) { b.textContent = T.running ? 'Stop' : 'Start 1 h'; });
    setT('dur', dur(T.left));
    setT('n', T.running ? (T.left >= 60 ? Math.floor(T.left / 60) + ':' + String(T.left % 60).padStart(2, '0') : T.left) : 'Off');
    setT('unit', T.running ? (T.left >= 60 ? 'h' : 'min') : '');
    document.querySelectorAll('[data-presets] button').forEach(function (b) { b.setAttribute('aria-pressed', T.running && +b.dataset.min === T.total); });
    document.querySelectorAll('[data-plus],[data-stop]').forEach(function (b) { b.disabled = !T.running; });
  }
  function startTimer(m) { T.total = m; T.left = m; T.running = true; drawTimer(); }
  function stopTimer() { T.running = false; T.left = 0; drawTimer(); }
  var rm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: function () {} };
  function runTimer() { clearInterval(T.tick); T.tick = null; if (rm.matches) return; T.tick = setInterval(function () { if (!T.running) return; T.left--; if (T.left <= 0) { T.running = false; T.left = 0; } drawTimer(); }, 1000); }
  rm.addEventListener && rm.addEventListener('change', runTimer);
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.ch-pg')) return;
    var b = e.target.closest && e.target.closest('[data-presets] button,[data-plus],[data-stop],[data-go],[data-seg] button');
    if (b) {
      e.stopPropagation();
      if (b.dataset.min) startTimer(+b.dataset.min);
      else if (b.hasAttribute('data-plus')) { if (T.running) { T.left += 15; T.total = Math.max(T.total, T.left); drawTimer(); } }
      else if (b.hasAttribute('data-stop')) stopTimer();
      else if (b.hasAttribute('data-go')) { T.running ? stopTimer() : startTimer(60); }
      else b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      return;
    }
    var t = e.target.closest && e.target.closest('[data-timer]');
    if (t && !(e.target.closest('.ch-pg__handle'))) { T.running ? stopTimer() : startTimer(60); }
  }, true);

  /* Playground: one card on a 6x6 board. Drag the corner handle to resize (snaps, 2x2 min; arrow keys on the handle too).
     Pick a state to see it at any size. In Live, tapping plays the real sequence: tap -> loading -> confirmed. */
  function playground(el, opts) {
    opts = opts || {};
    var items = opts.items || [{ id: 'timer', label: 'Timer' }, { id: 'light', label: 'Light' }, { id: 'device', label: 'Device tile' }];
    var cur = items[0].id, w = opts.w || 4, h = opts.h || 3, MIN = 2, MAX = 6;
    var model = { lights: {}, device: { on: true }, lock: copy(LOCK), acs: {}, hum: copy(HUM), vac: copy(VAC), feed: JSON.parse(JSON.stringify(FEED)), pres: JSON.parse(JSON.stringify(PRES)), presSc: 'out', tv: copy(TVM) }, sel = 'strip', asel = 'office';
    Object.keys(ACS).forEach(function (k) { model.acs[k] = copy(ACS[k]); }); model.ac = model.acs[asel];
    function setA(nx) { nx.by = 'you'; nx.ago = 0; model.acs[asel] = nx; model.ac = nx; }
    function AC() { return busy && busy.apreview ? busy.apreview : model.ac; }
    function FD() { return busy && busy.fpreview ? busy.fpreview : model.feed; }
    function cpF(o) { return JSON.parse(JSON.stringify(o)); }
    function TV() { return busy && busy.tpreview ? busy.tpreview : model.tv; }
    function setTv(nx) { nx.by = 'you'; nx.ago = 0; model.tv = nx; }
    function PS() { return busy && busy.ppreview ? busy.ppreview : model.pres; }
    function VC() { return busy && busy.vpreview ? busy.vpreview : model.vac; }
    function setV(nx) { nx.by = 'you'; nx.ago = 0; model.vac = nx; }
    function HM() { return busy && busy.hpreview ? busy.hpreview : model.hum; }
    function setH(nx) { nx.by = 'you'; nx.ago = 0; model.hum = nx; }
    Object.keys(LIGHTS).forEach(function (k) { model.lights[k] = copyL(LIGHTS[k]); }); model.light = model.lights[sel];
    function copyL(o, ch) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in ch) r[k] = ch[k]; return r; }
    function cloneLs(Ls) { var r = {}; for (var k in Ls) r[k] = copyL(Ls[k]); return r; }
    /* a change you made: remember it was you, just now */
    function setL(nx) { nx.by = 'you'; nx.ago = 0; model.lights[sel] = nx; model.light = nx; }
    function setLs(Ls) { for (var k in Ls) { var o = model.lights[k], nw = Ls[k]; if (o.on !== nw.on || o.level !== nw.level || o.col !== nw.col) { nw.by = 'you'; nw.ago = 0; } } model.lights = Ls; model.light = Ls[sel]; }
    function RL() { return busy && busy.rpreview ? busy.rpreview : model.lights; }
    function copy(o, ch) { var r = {}; for (var k in o) r[k] = o[k]; for (k in ch) r[k] = ch[k]; return r; }
    var lock = '', busy = null, pending = null;
    /* the light as it is shown now: the last change still loading wins, so you can keep changing it while HA catches up */
    function LM() { return busy && busy.preview ? busy.preview : model.light; }
    el.classList.add('ch-pg');
    function pills(attr, list, label) { return '<div class="ch-pg__row" role="group" aria-label="' + label + '">' + list.map(function (x) { return '<button class="ch-pill" ' + attr + '="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
    el.innerHTML =
      (items.length > 1 ? '<div class="ch-pg__bar ch-pills" role="group" aria-label="Component">' + items.map(function (it) { return '<button class="ch-pill" data-item="' + it.id + '">' + it.label + '</button>'; }).join('') + '</div>' : '') +
      '<div data-states></div>' +
      '<div class="ch-pg__info"><span><b data-size></b><span data-ha></span></span><span><button class="ch-pill" data-theme-toggle style="min-height:30px;padding:6px 12px">Night</button></span></div>' +
      '<div class="ch-pg__board" data-board>' + Array.apply(null, Array(36)).map(function (_, i) { return '<span class="ch-pg__cell" style="grid-column:' + (i % 6 + 1) + ';grid-row:' + (Math.floor(i / 6) + 1) + '"></span>'; }).join('') +
      '<div class="ch-pg__slot" data-slot></div></div>' +
      '<div class="ch-pg__hint" data-hint></div>';
    var board = el.querySelector('[data-board]'), slot = el.querySelector('[data-slot]');
    function tile() { return slot.querySelector('.ch-ft'); }
    function drawCur() { if (cur === 'light') drawLight(tile(), model.light); else if (cur === 'room') drawRoom(tile(), model.lights); else if (cur === 'lock') drawLock(tile(), model.lock); else if (cur === 'ac') drawAc(tile(), model.ac); else if (cur === 'hum') drawHum(tile(), model.hum); else if (cur === 'vac') drawVac(tile(), model.vac); else if (cur === 'feed') drawFeed(tile(), model.feed); else if (cur === 'pres') drawPres(tile(), model.pres); else if (cur === 'tv') drawTv(tile(), model.tv); }
    function LK() { return busy && busy.kpreview ? busy.kpreview : model.lock; }
    function apply() { setState(tile(), busy ? 'loading' : lock, busy && busy.note); }
    function controls() {
      var list = [['', 'Live']].concat(Object.keys(STATES).filter(function (k) { return !STATES[k].only || STATES[k].only === cur; }).map(function (k) { return [k, STATES[k].label]; }));
      el.querySelector('[data-states]').innerHTML = (cur === 'light' ? '<div class="ch-pg__row"><span class="ch-pg__lbl">Which light (the card shows only what it can do)</span></div>' + pills('data-lt', Object.keys(LIGHTS).map(function (k) { return [k, LIGHTS[k].name]; }), 'Light') : '') +
        (cur === 'ac' ? '<div class="ch-pg__row"><span class="ch-pg__lbl">Which AC</span></div>' + pills('data-acs', Object.keys(ACS).map(function (k) { return [k, ACS[k].name.replace(' AC', '')]; }), 'AC') : '') +
        (cur === 'feed' ? '<div class="ch-pg__row"><span class="ch-pg__lbl">Food in the tank</span></div>' + pills('data-ffood', [[68, 'Full'], [12, 'Low'], [0, 'Empty']], 'Food') : '') +
        (cur === 'pres' ? '<div class="ch-pg__row"><span class="ch-pg__lbl">Jump to</span></div>' + pills('data-psc', [['both', 'Both home'], ['out', 'Sam out'], ['coming', 'Coming home'], ['empty', 'Nobody home']], 'Scenario') : '') +
        (cur === 'vac' ? '<div class="ch-pg__row"><span class="ch-pg__lbl">Jump to</span></div>' + pills('data-vsc', [['docked', 'Docked'], ['cleaning', 'Mid-clean'], ['stuck', 'Stuck']], 'Scenario') : '') +
        (cur === 'hum' ? '<div class="ch-pg__row"><span class="ch-pg__lbl">Water in the tank</span></div>' + pills('data-water', [[62, 'Full'], [15, 'Low'], [0, 'Empty']], 'Water') : '') +
        (cur === 'lock' ? '<div class="ch-pg__row"><span class="ch-pg__lbl">Door (its sensor)</span></div>' + pills('data-door', [['closed', 'Closed'], ['open', 'Open']], 'Door') : '') +
        (cur === 'light' || cur === 'room' ? '<div class="ch-pg__row"><span class="ch-pg__lbl">Time of day (switching on late gives Night)</span></div>' + pills('data-clock', [['day', 'Day'], ['night', 'Late night']], 'Time') : '') +
        '<div class="ch-pg__row"><span class="ch-pg__lbl">State</span></div>' + pills('data-st', list, 'State');
      el.querySelectorAll('[data-lt]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lt === sel); });
      el.querySelectorAll('[data-acs]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.acs === asel); });
      el.querySelectorAll('[data-ffood]').forEach(function (b) { var fv = model.feed.food; b.setAttribute('aria-pressed', +b.dataset.ffood === (fv <= 0 ? 0 : fv < 20 ? 12 : 68)); });
      el.querySelectorAll('[data-psc]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.psc === model.presSc); });
      el.querySelectorAll('[data-vsc]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.vsc === (model.vac.st === 'stuck' ? 'stuck' : model.vac.st === 'docked' ? 'docked' : 'cleaning')); });
      el.querySelectorAll('[data-water]').forEach(function (b) { var wv = model.hum.water; b.setAttribute('aria-pressed', +b.dataset.water === (wv <= 0 ? 0 : wv < 20 ? 15 : 62)); });
      el.querySelectorAll('[data-door]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.door === model.lock.door); });
      el.querySelectorAll('[data-clock]').forEach(function (b) { b.setAttribute('aria-pressed', (b.dataset.clock === 'night') === NIGHT); });
      el.querySelectorAll('[data-st]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.st === lock); });
      el.querySelector('[data-hint]').textContent = lock === '' ? 'Drag the black corner to resize. Tap the card to switch it; it loads, then confirms.' : lock === 'noresp' ? 'Tap the card to retry.' : 'Drag the black corner to resize. Pick Live to tap the card.';
    }
    function render() {
      slot.style.gridColumn = '1 / span ' + w; slot.style.gridRow = '1 / span ' + h;
      slot.innerHTML = tiles[cur](w, h, cur === 'light' ? model.light : cur === 'ac' ? model.ac : cur === 'hum' ? model.hum : cur === 'vac' ? model.vac : cur === 'feed' ? model.feed : cur === 'pres' ? model.pres : cur === 'tv' ? model.tv : model[cur]) + '<button class="ch-pg__handle" data-handle aria-label="Resize, now ' + w + ' by ' + h + '. Use arrow keys."><svg viewBox="0 0 16 16"><path d="M5 11h6V5M11 11 4 4"/></svg></button>';
      el.querySelector('[data-size]').textContent = w + '×' + h;
      el.querySelector('[data-ha]').textContent = 'HA columns ' + (w * 2) + ', rows ' + h;
      el.querySelectorAll('[data-item]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.item === cur); });
      drawTimer(); drawCur(); apply();
    }
    /* Run an action the way HA does, as ONE continuous motion: the change starts on tap, keeps going while
       HA waits for the device, and the confirm just lets it finish (nothing restarts or jumps).
       Timer: water pours up (or drains) slowly from the tap. Other cards: warm-up glow grows from the icon
       and flows into the lit card; turning off, the light gathers back into the icon. */
    var POUR = 2400;
    function patch(t, fresh) {
      ['.ch-ft__long', '.ch-ft__end', '.ch-ft__big', '.ch-ft__ctl', '.ch-ft__act'].forEach(function (q) { var a = t.querySelector(q), b = fresh.querySelector(q); if (a && b) a.innerHTML = b.innerHTML; });
      var ia = t.querySelector('.ch-icon'), ib = fresh.querySelector('.ch-icon'); if (ia && ib) ia.setAttribute('data-hue', ib.getAttribute('data-hue'));
      ['is-on', 'is-off'].forEach(function (c) { t.classList.toggle(c, fresh.classList.contains(c)); });
      t.setAttribute('aria-pressed', fresh.getAttribute('aria-pressed'));
    }
    function act(e, fn, extra) {
      var t = tile(); if (!t || (busy && cur !== 'light' && cur !== 'room' && cur !== 'lock' && cur !== 'ac' && cur !== 'hum' && cur !== 'vac' && cur !== 'feed' && cur !== 'pres' && cur !== 'tv') || (lock && lock !== 'noresp')) return;
      extra = extra || {};
      if (lock === 'noresp') { lock = ''; controls(); }
      busy = extra; apply();
      if (cur === 'timer') {
        var wv = t.querySelector('.ch-water');
        if (wv && extra.water != null) { t.classList.add('is-pouring'); wv.style.transition = 'height ' + POUR + 'ms cubic-bezier(.25,.6,.35,1)'; wv.style.height = extra.water + '%'; }
      }
      if (cur === 'light' && extra.preview) { t.classList.add('is-pouring'); drawLight(t, extra.preview); }
      if (cur === 'tv' && extra.tpreview) { t.classList.add('is-pouring'); drawTv(t, extra.tpreview); }
      if (cur === 'pres' && extra.ppreview) { t.classList.add('is-pouring'); drawPres(t, extra.ppreview); }
      if (cur === 'feed' && extra.fpreview) { t.classList.add('is-pouring'); drawFeed(t, extra.fpreview); }
      if (cur === 'vac' && extra.vpreview) { t.classList.add('is-pouring'); drawVac(t, extra.vpreview); }
      if (cur === 'hum' && extra.hpreview) { t.classList.add('is-pouring'); drawHum(t, extra.hpreview); }
      if (cur === 'ac' && extra.apreview) { t.classList.add('is-pouring'); drawAc(t, extra.apreview); }
      if (cur === 'lock' && extra.kpreview) { t.classList.add('is-pouring'); drawLock(t, extra.kpreview); }
      if (cur === 'room' && extra.rpreview) { t.classList.add('is-pouring'); drawRoom(t, extra.rpreview); }
      if (cur !== 'timer' && extra.glow) {
        t.classList.remove('is-filled', 'is-done-off');
        if (extra.glow === 'on') t.classList.add('is-warming');
        else { t.classList.add('is-gather-start'); void t.offsetWidth; t.classList.remove('is-gather-start'); t.classList.add('is-dimming'); }
      }
      clearTimeout(pending);
      pending = setTimeout(function () {
        busy = null; fn();
        var n = tile(); if (!n) return;
        if (cur === 'timer') {
          setState(n, lock); drawTimer();
          setTimeout(function () { n.classList.remove('is-pouring'); var w2 = n.querySelector('.ch-water'); if (w2) w2.style.transition = ''; drawTimer(); }, POUR);
        } else {
          if (cur === 'light' || cur === 'room' || cur === 'lock' || cur === 'ac' || cur === 'hum' || cur === 'vac' || cur === 'feed' || cur === 'pres' || cur === 'tv') { drawCur(); setTimeout(function () { n.classList.remove('is-pouring'); }, 1600); }
          else patch(n, (function () { var d = document.createElement('div'); d.innerHTML = tiles[cur](w, h, model[cur]); return d.firstChild; })());
          setState(n, lock);
          if (extra.glow === 'on') { n.classList.remove('is-warming'); n.classList.add('is-filled'); }
          else if (extra.glow === 'off') { n.classList.remove('is-dimming'); n.classList.add('is-done-off'); }
          setTimeout(function () { n.classList.remove('is-filled', 'is-done-off'); }, 900);
        }
      }, rm.matches ? 600 : 900 + Math.random() * 700);
    }
    function resizeTo(nw, nh) { nw = Math.max(MIN, Math.min(MAX, nw)); nh = Math.max(MIN, Math.min(MAX, nh)); if (nw !== w || nh !== h) { w = nw; h = nh; render(); } }
    var dragging = false;
    board.addEventListener('pointerdown', function (e) { if (!e.target.closest('[data-handle]')) return; dragging = true; slot.classList.add('is-resizing'); board.setPointerCapture(e.pointerId); e.preventDefault(); });
    board.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var r = board.getBoundingClientRect(), cw = (r.width - 16 + 8) / 6, ch = 64;
      resizeTo(Math.round((e.clientX - r.left - 8 + 4) / cw), Math.round((e.clientY - r.top - 8 + 4) / ch));
      slot.classList.add('is-resizing');
    });
    function end() { dragging = false; slot.classList.remove('is-resizing'); }
    board.addEventListener('pointerup', end); board.addEventListener('pointercancel', end);
    /* Light gestures: tap = switch · drag sideways anywhere = dim (live) · drag the glowing pill up/down = dim · hold = sheet. */
    var g = null, suppress = false;
    function openSheet() {
      var t = tile(); if (!t) return;
      lightSheet().open(t, function () { return g && g.preview ? g.preview : LM(); }, function (o) {
        var L = LM(), sh = lightSheet();
        if (o.live) { g = g || {}; g.preview = copy(L, { on: true, level: o.level }); t.classList.add('is-drag'); drawLight(t, g.preview); return sh.draw(); }
        if (o.commit) { var pv = g && g.preview; g = null; t.classList.remove('is-drag'); if (!pv) return; act(null, function () { setL(pv); }, { note: 'Setting ' + pv.level + '%…', preview: pv }); return sh.draw(); }
        if (o.power) { var np = L.on ? copy(L, { on: false, sleep: 0 }) : copy(L, nextOn(L)); act(null, function () { setL(np); }, { preview: np, glow: L.on ? 'off' : 'on' }); sh.draw(); return setTimeout(function () { if (sh.tile) sh.draw(); }, 1800); }
        if (o.sleep) { var ns = copy(L, { on: true, sleep: L.sleep && L.sleepSet === o.sleep ? 0 : o.sleep, sleepSet: o.sleep }); if (!L.on) { var no = nextOn(L); ns.level = no.level; ns.col = no.col; }
          act(null, function () { setL(ns); }, { note: ns.sleep ? 'Off in ' + dur(ns.sleep) + '…' : 'Cancelling timer…', preview: ns }); sh.draw(); return setTimeout(function () { if (sh.tile) sh.draw(); }, 1800); }
        var nx = o.mood ? (function () { var md = MOODS.filter(function (q) { return q[0] === o.mood; })[0]; return copy(L, { on: true, level: md[2], col: md[3] }); })() : copy(L, { on: true, col: o.col });
        act(null, function () { setL(nx); }, { note: o.mood ? nx.level + '%…' : 'Setting colour…', preview: nx, glow: L.on ? null : 'on' }); sh.draw();
        setTimeout(function () { if (sh.tile) sh.draw(); }, 1800);
      });
    }
    slot.addEventListener('pointerdown', function (e) {
      var t = tile(); if (cur !== 'light' || !t || lock || e.target.closest('button') || e.target.closest('[data-handle]')) return;
      var vs = e.target.closest('[data-vs]'), nodim = !(LM().caps || ALLCAPS).dim;
      g = { x: e.clientX, y: e.clientY, vs: vs, lv0: LM().on ? LM().level : 0, moved: false, id: e.pointerId, nodim: nodim };
      if (vs) { vs.setPointerCapture(e.pointerId); return vsAt(e); }
      g.hold = setTimeout(function () { if (g && !g.moved) { suppress = true; g = null; openSheet(); setTimeout(function () { suppress = false; }, 400); } }, 480);
    });
    /* Hold feedback: the card sinks a little and a soft fill grows from the finger; when the sheet opens it springs back with a tap of haptics. */
    var pr = null;
    function prEnd(open) { if (!pr) return; var t = pr.t; clearTimeout(pr.tm); pr = null; t.classList.remove('is-pressing'); if (open) { t.classList.add('is-held'); if (navigator.vibrate) navigator.vibrate(8); setTimeout(function () { t.classList.remove('is-held'); }, 420); } }
    slot.addEventListener('pointerdown', function (e) {
      var t = tile(); if ((cur !== 'light' && cur !== 'ac' && cur !== 'hum' && cur !== 'vac' && cur !== 'feed' && cur !== 'pres' && cur !== 'tv') || !t || e.target.closest('button') || e.target.closest('[data-handle]') || e.target.closest('[data-vs]')) return;
      var r = t.getBoundingClientRect(); t.style.setProperty('--px', (e.clientX - r.left) + 'px'); t.style.setProperty('--py', (e.clientY - r.top) + 'px');
      pr = { t: t, x: e.clientX, y: e.clientY, tm: setTimeout(function () { prEnd(true); }, 470) }; t.classList.add('is-pressing');
    });
    slot.addEventListener('pointermove', function (e) { if (pr && Math.hypot(e.clientX - pr.x, e.clientY - pr.y) > 8) prEnd(false); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { slot.addEventListener(n, function () { prEnd(false); }); });
    /* AC: drag sideways anywhere to change the target, half a degree per step; it sends when you let go. */
    var ad = null;
    function feedNow(n, e) { var F = FD(); if (F.food <= 0) return; var nf = cpF(F); nf.lastT = nf.now; nf.lastP = n; nf.food = Math.max(0, nf.food - n * 2); nf.portion = n; feedPour(tile());
      return act(e || null, function () { model.feed = nf; }, { note: 'Feeding ' + n + (n === 1 ? ' portion' : ' portions') + '…', fpreview: nf }); }
    function feedSkip(i, e) { var F = cpF(FD()), x = F.meals[i]; if (!x || x.done || x.t <= F.now) return; x.skip = !x.skip; return act(e || null, function () { model.feed = F; }, { note: (x.skip ? 'Skipping ' : 'Bringing back ') + fm(x.t) + '…', fpreview: F }); }
    function openFeedSheet() { var t = tile(); if (!t) return; feedSheet().open(t, FD, function (o) { var sh = feedSheet(); if (o.feed) feedNow(o.feed); else if (o.skip != null) feedSkip(o.skip); sh.draw(); setTimeout(function () { if (sh.tile) sh.draw(); }, 1800); }); }
    var fdh = null;
    slot.addEventListener('pointerdown', function (e) {
      if (cur !== 'feed' || !tile() || (lock && lock !== 'noresp') || e.target.closest('button') || e.target.closest('[data-handle]')) return;
      fdh = { x: e.clientX, y: e.clientY, hold: setTimeout(function () { if (fdh) { suppress = true; fdh = null; openFeedSheet(); setTimeout(function () { suppress = false; }, 400); } }, 480) };
    });
    slot.addEventListener('pointermove', function (e) { if (fdh && Math.hypot(e.clientX - fdh.x, e.clientY - fdh.y) > 8) { clearTimeout(fdh.hold); fdh = null; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { slot.addEventListener(n, function () { if (fdh) { clearTimeout(fdh.hold); fdh = null; } }); });
    function presMode(k, e) { var P0 = cpF(PS()), on = !P0[k]; P0[k] = on; if (k === 'away' && on) P0.guests = false; if (k === 'guests' && on) P0.away = false;
      return act(e || null, function () { model.pres = P0; }, { note: k === 'away' ? (on ? 'Away mode on…' : 'Away mode off…') : (on ? 'Guests on…' : 'Guests off…'), ppreview: P0 }); }
    function openPresSheet() { var t = tile(); if (!t) return; presSheet().open(t, PS, function (o) { var sh = presSheet(); if (o.mode) presMode(o.mode); sh.draw(); setTimeout(function () { if (sh.tile) sh.draw(); }, 1800); }); }
    var tvd = null;
    function tvGo(nx, note, e) { return act(e || null, function () { setTv(nx); }, { note: note, tpreview: nx }); }
    function openTvSheet() {
      var t = tile(); if (!t) return;
      tvSheet().open(t, function () { return tvd && tvd.preview ? tvd.preview : TV(); }, function (o) {
        var V = TV(), sh = tvSheet(), nx;
        if (o.live) { tvd = tvd || {}; tvd.preview = copy(V, { vol: o.vol, muted: false }); t.classList.add('is-drag'); drawTv(t, tvd.preview); return sh.draw(); }
        if (o.commit) { var pv = tvd && tvd.preview; tvd = null; t.classList.remove('is-drag'); if (!pv) return; tvGo(pv, 'Volume ' + pv.vol + '…'); return sh.draw(); }
        if (o.power) tvGo(copy(V, { on: !V.on, playing: !V.on ? true : V.playing }), V.on ? 'Turning off…' : 'Turning on…');
        else if (o.play) tvGo(copy(V, { playing: !V.playing }), V.playing ? 'Pausing…' : 'Playing…');
        else if (o.mute) tvGo(copy(V, { muted: !V.muted }), V.muted ? 'Unmuting…' : 'Muting…');
        else if (o.key) return;
        else if (o.app) tvGo(copy(V, { on: true, app: o.app, playing: true, title: TVTITLE[o.app] }), 'Opening ' + tvApp(o.app)[1] + '…');
        sh.draw(); setTimeout(function () { if (sh.tile) sh.draw(); }, 1800);
      });
    }
    var TVTITLE = { youtube: 'Lo-fi beats to relax to', netflix: 'The Night Agent · S2 E4', spotify: 'Daily Mix 2' };
    slot.addEventListener('pointerdown', function (e) {
      if (cur !== 'tv' || !tile() || (lock && lock !== 'noresp') || e.target.closest('button') || e.target.closest('[data-handle]')) return;
      var h0 = { x: e.clientX, y: e.clientY }; tvd = { hold: setTimeout(function () { if (tvd && !tvd.preview) { suppress = true; tvd = null; openTvSheet(); setTimeout(function () { suppress = false; }, 400); } }, 480), x: h0.x, y: h0.y };
    });
    slot.addEventListener('pointermove', function (e) { if (tvd && tvd.hold && tvd.x != null && Math.hypot(e.clientX - tvd.x, e.clientY - tvd.y) > 8) { clearTimeout(tvd.hold); tvd = null; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { slot.addEventListener(n, function () { if (tvd && tvd.hold && !tvd.preview) { clearTimeout(tvd.hold); tvd = null; } }); });
    var pd = null;
    slot.addEventListener('pointerdown', function (e) {
      if (cur !== 'pres' || !tile() || (lock && lock !== 'noresp') || e.target.closest('button') || e.target.closest('[data-handle]')) return;
      pd = { x: e.clientX, y: e.clientY, hold: setTimeout(function () { if (pd) { suppress = true; pd = null; openPresSheet(); setTimeout(function () { suppress = false; }, 400); } }, 480) };
    });
    slot.addEventListener('pointermove', function (e) { if (pd && Math.hypot(e.clientX - pd.x, e.clientY - pd.y) > 8) { clearTimeout(pd.hold); pd = null; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { slot.addEventListener(n, function () { if (pd) { clearTimeout(pd.hold); pd = null; } }); });
    var vd = null;
    function vacGo(m, ch, note, e) { var nx = copy(m, ch); return act(e || null, function () { setV(nx); }, { note: note, vpreview: nx }); }
    function vacToggle(e) { var V = VC();
      if (V.st === 'cleaning') return vacGo(V, { st: 'paused' }, 'Pausing…', e);
      if (V.st === 'paused' || V.st === 'stuck') return vacGo(V, { st: 'cleaning' }, 'Resuming…', e);
      if (V.st === 'returning') return vacGo(V, { st: 'paused' }, 'Stopping…', e);
      return vacGo(V, { st: 'cleaning', area: 0 }, 'Starting ' + vWhere(V) + '…', e); }
    function openVacSheet() {
      var t = tile(); if (!t) return;
      vacSheet().open(t, VC, function (o) {
        var V = VC(), sh = vacSheet();
        if (o.power) vacGo(V, { power: o.power }, VPOWER.filter(function (x) { return x[0] === o.power; })[0][1] + ' power…');
        else if (o.home) vacGo(V, { st: 'returning' }, 'Sending home…');
        else if (o.go) { if (V.st === 'cleaning') vacGo(V, { st: 'paused' }, 'Pausing…'); else if (V.st === 'paused' || V.st === 'stuck') vacGo(V, { st: 'cleaning' }, 'Resuming…'); else { var nv = copy(V, { rooms: o.rooms }); vacGo(nv, { st: 'cleaning', area: 0 }, 'Starting ' + vWhere(nv) + '…'); } }
        sh.draw(); setTimeout(function () { if (sh.tile) sh.draw(); }, 1800);
      });
    }
    slot.addEventListener('pointerdown', function (e) {
      if (cur !== 'vac' || !tile() || (lock && lock !== 'noresp') || e.target.closest('button') || e.target.closest('[data-handle]')) return;
      vd = { x: e.clientX, y: e.clientY, hold: setTimeout(function () { if (vd) { suppress = true; vd = null; openVacSheet(); setTimeout(function () { suppress = false; }, 400); } }, 480) };
    });
    slot.addEventListener('pointermove', function (e) { if (vd && Math.hypot(e.clientX - vd.x, e.clientY - vd.y) > 8) { clearTimeout(vd.hold); vd = null; } });
    ['pointerup', 'pointercancel'].forEach(function (n) { slot.addEventListener(n, function () { if (vd) { clearTimeout(vd.hold); vd = null; } }); });
    function openHumSheet() {
      var t = tile(); if (!t) return;
      humSheet().open(t, function () { return ad && ad.preview ? ad.preview : HM(); }, function (o) {
        var H = HM(), sh = humSheet(), nx;
        if (o.live) { ad = ad || { sheet: true }; ad.preview = copy(H, { target: o.target }); t.classList.add('is-drag'); drawHum(t, ad.preview); return sh.draw(); }
        if (o.commit) { var pv = ad && ad.preview; ad = null; t.classList.remove('is-drag'); if (!pv) return; act(null, function () { setH(pv); }, { note: 'Setting ' + pv.target + '%…', hpreview: pv }); return sh.draw(); }
        if (o.power) nx = copy(H, { on: !H.on }); else if (o.mode) nx = copy(H, { on: true, mode: o.mode });
        if (!nx) return;
        act(null, function () { setH(nx); }, { note: o.power ? (H.on ? 'Turning off…' : 'Turning on…') : hmMode(o.mode)[1] + '…', hpreview: nx });
        sh.draw(); setTimeout(function () { if (sh.tile) sh.draw(); }, 1800);
      });
    }
    function openAcSheet() {
      var t = tile(); if (!t) return;
      acSheet().open(t, function () { return ad && ad.preview ? ad.preview : AC(); }, function (o) {
        var A = AC(), sh = acSheet(), nx;
        if (o.live) { ad = ad || { sheet: true }; ad.preview = copy(A, { target: o.target }); t.classList.add('is-drag'); drawAc(t, ad.preview); return sh.draw(); }
        if (o.commit) { var pv = ad && ad.preview; ad = null; t.classList.remove('is-drag'); if (!pv) return; act(null, function () { setA(pv); }, { note: 'Setting ' + deg(pv.target) + '°…', apreview: pv }); return sh.draw(); }
        if (o.power) nx = copy(A, { on: !A.on, sleep: 0 });
        else if (o.mode) nx = copy(A, { on: true, mode: o.mode });
        else if (o.fan) nx = copy(A, { fan: o.fan });
        else if (o.swing != null) nx = copy(A, { swing: o.swing });
        else if (o.sleep) nx = copy(A, { on: true, sleep: A.sleep && A.sleepSet === o.sleep ? 0 : o.sleep, sleepSet: o.sleep });
        if (!nx) return;
        act(null, function () { setA(nx); }, { note: o.power ? (A.on ? 'Turning off…' : 'Turning on…') : o.mode ? acMode(o.mode)[1] + '…' : o.fan ? 'Fan ' + o.fan + '…' : o.swing != null ? (o.swing ? 'Swing on…' : 'Swing off…') : nx.sleep ? 'Off in ' + dur(nx.sleep) + '…' : 'Cancelling timer…', apreview: nx });
        sh.draw(); setTimeout(function () { if (sh.tile) sh.draw(); }, 1800);
      });
    }
    slot.addEventListener('pointerdown', function (e) {
      if ((cur !== 'ac' && cur !== 'hum') || !tile() || (lock && lock !== 'noresp') || e.target.closest('button') || e.target.closest('[data-handle]')) return;
      var hm = cur === 'hum', A = hm ? HM() : AC();
      ad = { hm: hm, x: e.clientX, y: e.clientY, t0: A.target, moved: false, id: e.pointerId, fixed: !A.on || A.mode === 'fan' };
      ad.hold = setTimeout(function () { if (ad && !ad.moved) { suppress = true; var wasH = ad.hm; ad = null; if (wasH) openHumSheet(); else openAcSheet(); setTimeout(function () { suppress = false; }, 400); } }, 480);
    });
    slot.addEventListener('pointermove', function (e) {
      if (!ad || ad.sheet) return; var t = tile(), dx = e.clientX - ad.x, dy = e.clientY - ad.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimeout(ad.hold);
      if (ad.fixed) return;
      if (!ad.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { ad.moved = true; t.setPointerCapture(ad.id); t.classList.add('is-drag'); }
      if (!ad.moved) return; if (ad.hm) { ad.v = Math.max(30, Math.min(80, ad.t0 + Math.round(dx / 10))); return drawHum(t, copy(HM(), { target: ad.v })); }
      ad.v = Math.max(16, Math.min(30, ad.t0 + Math.round(dx / 18) * .5)); drawAc(t, copy(AC(), { target: ad.v }));
    });
    function adEnd() { if (!ad || ad.sheet) return; clearTimeout(ad.hold); var A = ad; ad = null; var t = tile(); if (!A.moved) return; t.classList.remove('is-drag'); suppress = true;
      if (A.hm) { if (A.v == null || A.v === A.t0) return drawHum(t, HM()); var nh = copy(HM(), { target: A.v }); return act(null, function () { setH(nh); }, { note: 'Setting ' + A.v + '%…', hpreview: nh }); }
      if (A.v == null || A.v === A.t0) return drawAc(t, AC());
      var nv = copy(AC(), { target: A.v }); act(null, function () { setA(nv); }, { note: 'Setting ' + deg(A.v) + '°…', apreview: nv }); }
    slot.addEventListener('pointerup', adEnd); slot.addEventListener('pointercancel', adEnd);
    /* Lock: press and hold anywhere on the card (or its button) for 0.7 s to unlock; the ring and the button fill while you hold. */
    var hold = null;
    slot.addEventListener('pointerdown', function (e) {
      var t = tile(); if (cur !== 'lock' || !t || (lock && lock !== 'noresp') || e.target.closest('[data-handle]')) return;
      if (lockKind(LK()) !== 'locked') return;
      t.classList.add('is-holding');
      hold = setTimeout(function () { hold = null; suppress = true; t.classList.remove('is-holding');
        var nk = copy(LK(), { locked: false, auto: LK().door === 'closed' ? LK().autoMin : 0 });
        act(null, function () { model.lock = copy(nk, { by: 'you', ago: 0 }); }, { note: 'Unlocking…', kpreview: nk }); }, 700);
    });
    function holdEnd() { if (hold) { clearTimeout(hold); hold = null; var t = tile(); if (t) { t.classList.remove('is-holding'); } } }
    slot.addEventListener('pointerup', holdEnd); slot.addEventListener('pointercancel', holdEnd); slot.addEventListener('pointerleave', holdEnd);
    function vsAt(e) {
      var r = g.vs.getBoundingClientRect(); g.moved = true; g.lv = Math.max(1, Math.min(100, Math.round((r.bottom - e.clientY) / r.height * 100)));
      tile().classList.add('is-drag'); drawLight(tile(), copy(LM(), { on: true, level: g.lv }));
    }
    slot.addEventListener('pointermove', function (e) {
      if (!g || g.preview) return; var t = tile();
      if (g.vs) return vsAt(e);
      var dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimeout(g.hold);
      if (g.nodim) return;
      if (!g.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { g.moved = true; t.setPointerCapture(g.id); t.classList.add('is-drag'); }
      if (!g.moved) return;
      var r = t.getBoundingClientRect();
      g.lv = Math.max(1, Math.min(100, Math.round(g.lv0 + dx / r.width * 100)));
      drawLight(t, copy(LM(), { on: true, level: g.lv }));
    });
    function gEnd() {
      if (!g || g.preview) return; clearTimeout(g.hold); var t = tile(), G = g; g = null;
      if (!G.moved) return;
      t.classList.remove('is-drag'); suppress = true;
      var nl = copy(LM(), { on: true, level: G.lv }); act(null, function () { setL(nl); }, { note: 'Setting ' + G.lv + '%…', preview: nl, glow: LM().on ? null : 'on' });
    }
    slot.addEventListener('pointerup', gEnd); slot.addEventListener('pointercancel', gEnd);
    slot.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    el.addEventListener('keydown', function (e) {
      if (e.target.closest('[data-handle]')) {
        var k = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
        if (k) { e.preventDefault(); resizeTo(w + k[0], h + k[1]); slot.querySelector('[data-handle]').focus(); }
      } else if (e.target.hasAttribute && e.target.hasAttribute('data-vs') && /Arrow(Up|Down|Left|Right)/.test(e.key)) {
        e.preventDefault(); var up = e.key === 'ArrowUp' || e.key === 'ArrowRight', nlv = Math.max(1, Math.min(100, (LM().on ? LM().level : 0) + (up ? 10 : -10))), nv = copy(LM(), { on: true, level: nlv });
        act(null, function () { setL(nv); }, { note: 'Setting ' + nlv + '%…', preview: nv });
      } else if (e.key === 'm' && cur === 'light' && e.target.classList.contains('ch-ft')) { openSheet();
      } else if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('ch-ft')) { e.preventDefault(); e.target.click(); }
    });
    el.addEventListener('click', function (e) {
      var x = e.target.closest('[data-item],[data-st],[data-theme-toggle],[data-handle],[data-min],[data-plus],[data-stop],[data-go],[data-lv],[data-mood],[data-tone],[data-more],[data-vs],[data-seg] button,[data-lt],[data-clock],[data-sleep],[data-rl],[data-rmood],[data-door],[data-lk],[data-acs],[data-acm],[data-act],[data-hmm],[data-hact],[data-water],[data-vroom],[data-vgo],[data-vdock],[data-vsc],[data-ffeed],[data-fskip],[data-fmeal],[data-ffood],[data-pp],[data-pmode],[data-psc],[data-tvapp],[data-tvv],.ch-ft');
      if (x && suppress) { suppress = false; if (x.classList.contains('ch-ft') || x.hasAttribute('data-vs') || x.hasAttribute('data-lk')) return; }
      if (!x) return;
      if (x.dataset.item) { cur = x.dataset.item; if (STATES[lock] && STATES[lock].only && STATES[lock].only !== cur) lock = ''; busy = null; clearTimeout(pending); controls(); render(); return; }
      if (x.hasAttribute('data-st')) { lock = x.dataset.st; busy = null; clearTimeout(pending); var tt = tile(); if (tt) tt.classList.remove('is-pouring', 'is-warming', 'is-dimming'); if (cur === 'timer' && (lock === 'finished' || lock === 'stuck') && T.running) stopTimer(); controls(); apply(); return; }
      if (x.hasAttribute('data-theme-toggle')) { var night = el.getAttribute('data-theme') !== 'dark'; if (night) el.setAttribute('data-theme', 'dark'); else el.removeAttribute('data-theme'); x.textContent = night ? 'Day' : 'Night'; el.style.background = night ? 'var(--bg)' : ''; el.style.borderRadius = night ? '22px' : ''; el.style.padding = night ? '14px' : ''; return; }
      if (x.hasAttribute('data-handle')) return;
      if (x.dataset.min) { var mm = +x.dataset.min; return act(e, function () { startTimer(mm); }, { note: 'Setting ' + dur(mm) + '…', water: 100 }); }
      if (x.hasAttribute('data-plus')) { var nl = T.left + 15; return act(e, function () { if (T.running) { T.left += 15; T.total = Math.max(T.total, T.left); } }, { note: 'Adding 15 min…', water: Math.round(nl / Math.max(T.total, nl) * 100) }); }
      if (x.hasAttribute('data-stop')) return act(e, stopTimer, { note: 'Stopping…', water: 0 });
      if (x.hasAttribute('data-go')) return act(e, function () { T.running ? stopTimer() : startTimer(60); }, { water: T.running ? 0 : 100 });
      if (x.dataset.acs) { asel = x.dataset.acs; model.ac = model.acs[asel]; busy = null; clearTimeout(pending); controls(); render(); return; }
      if (x.dataset.acm) { var A1 = AC(), md1 = acMode(x.dataset.acm), na = copy(A1, { on: true, mode: md1[0] }); return act(e, function () { setA(na); }, { note: md1[1] + '…', apreview: na }); }
      if (x.dataset.act) { var A2 = AC(); if (!A2.on || A2.mode === 'fan') return; var nt2 = copy(A2, { target: Math.max(16, Math.min(30, A2.target + .5 * +x.dataset.act)) }); return act(e, function () { setA(nt2); }, { note: 'Setting ' + deg(nt2.target) + '°…', apreview: nt2 }); }
      if (cur === 'ac' && x.classList.contains('ch-ft')) { var A3 = AC(), n3 = copy(A3, { on: !A3.on }); return act(e, function () { setA(n3); }, { note: A3.on ? 'Turning off…' : 'Turning on…', apreview: n3 }); }
      if (x.dataset.tvapp) { var V1 = TV(); return tvGo(copy(V1, { on: true, app: x.dataset.tvapp, playing: true, title: TVTITLE[x.dataset.tvapp] }), 'Opening ' + tvApp(x.dataset.tvapp)[1] + '…', e); }
      if (x.dataset.tvv) { var V2 = TV(); if (!V2.on) return; var nv = Math.max(0, Math.min(100, V2.vol + +x.dataset.tvv)); return tvGo(copy(V2, { vol: nv, muted: false }), 'Volume ' + nv + '…', e); }
      if (cur === 'tv' && x.classList.contains('ch-ft')) { var V3 = TV(); return tvGo(copy(V3, { on: !V3.on, playing: true }), V3.on ? 'Turning off…' : 'Turning on…', e); }
      if (x.dataset.pmode) return presMode(x.dataset.pmode, e);
      if (x.dataset.pp || (cur === 'pres' && x.classList.contains('ch-ft'))) { if (lock && lock !== 'noresp') return; return openPresSheet(); }
      if (x.dataset.psc) { var sc2 = x.dataset.psc, P1 = cpF(model.pres), D = P1.people[0], Mr = P1.people[1]; busy = null; clearTimeout(pending); model.presSc = sc2; P1.away = false;
        if (sc2 === 'both') { D.st = 'home'; D.room = 'Office'; Mr.st = 'home'; Mr.room = 'Living room'; Mr.since = P1.now - 30; }
        else if (sc2 === 'out') { D.st = 'home'; D.room = 'Office'; Mr.st = 'away'; Mr.zone = 'Work'; Mr.km = 6.2; Mr.since = 600; }
        else if (sc2 === 'coming') { D.st = 'home'; D.room = 'Office'; Mr.st = 'coming'; Mr.km = 5.4; Mr.eta = 14; Mr.zone = ''; }
        else { D.st = 'away'; D.zone = 'Gym'; D.km = 2.4; D.since = P1.now - 20; Mr.st = 'away'; Mr.zone = 'Work'; Mr.km = 6.2; Mr.since = 600; }
        model.pres = P1; controls(); drawCur(); apply(); return; }
      if (x.hasAttribute('data-ffeed')) return feedNow(1, e);
      if (x.hasAttribute('data-fskip')) { var Fz = FD(); for (var fi = 0; fi < Fz.meals.length; fi++) { var my = Fz.meals[fi]; if (!my.done && my.t > Fz.now) return feedSkip(fi, e); } return; }
      if (x.dataset.fmeal) return feedSkip(+x.dataset.fmeal, e);
      if (x.dataset.ffood) { model.feed.food = +x.dataset.ffood; controls(); if (!busy) drawCur(); return; }
      if (cur === 'feed' && x.classList.contains('ch-ft')) { var tn = tile(); tn.classList.remove('is-nudge'); void tn.offsetWidth; tn.classList.add('is-nudge'); return; }
      if (x.dataset.vroom) { var V1 = VC(); if (V1.st === 'cleaning' && V1.rooms.length === 1 && V1.rooms[0] === x.dataset.vroom) return vacGo(V1, { st: 'paused' }, 'Pausing…', e);
        return vacGo(copy(V1, { rooms: [x.dataset.vroom] }), { st: 'cleaning', area: 0 }, 'Starting ' + VROOMS[x.dataset.vroom][1] + '…', e); }
      if (x.hasAttribute('data-vgo')) return vacToggle(e);
      if (x.hasAttribute('data-vdock')) { var V2 = VC(); if (V2.st === 'docked' || V2.st === 'returning') return; return vacGo(V2, { st: 'returning' }, 'Sending home…', e); }
      if (x.dataset.vsc) { var sc = x.dataset.vsc, V3 = model.vac; busy = null; clearTimeout(pending);
        model.vac = sc === 'docked' ? copy(V3, { st: 'docked', bat: 100, area: 0 }) : sc === 'cleaning' ? copy(V3, { st: 'cleaning', rooms: ['all'], area: 17, bat: 71 }) : copy(V3, { st: 'stuck', rooms: ['living'], area: 9, bat: 64 });
        controls(); drawCur(); apply(); return; }
      if (cur === 'vac' && x.classList.contains('ch-ft')) return vacToggle(e);
      if (x.dataset.hmm) { var H1 = HM(), nh1 = copy(H1, { on: true, mode: x.dataset.hmm }); return act(e, function () { setH(nh1); }, { note: hmMode(x.dataset.hmm)[1] + '…', hpreview: nh1 }); }
      if (x.dataset.hact) { var H2 = HM(); if (!H2.on) return; var nh2 = copy(H2, { target: Math.max(30, Math.min(80, H2.target + 5 * +x.dataset.hact)) }); return act(e, function () { setH(nh2); }, { note: 'Setting ' + nh2.target + '%…', hpreview: nh2 }); }
      if (x.dataset.water) { model.hum = copy(model.hum, { water: +x.dataset.water }); controls(); if (!busy) drawCur(); return; }
      if (cur === 'hum' && x.classList.contains('ch-ft')) { var H3 = HM(), nh3 = copy(H3, { on: !H3.on }); return act(e, function () { setH(nh3); }, { note: H3.on ? 'Turning off…' : 'Turning on…', hpreview: nh3 }); }
      if (x.dataset.door) { var dm = copy(model.lock, { door: x.dataset.door, ago: 0 }); if (dm.door === 'open') { dm.locked = false; dm.auto = 0; dm.by = 'key'; } else if (!dm.locked) { dm.auto = dm.autoMin; } model.lock = dm; controls(); if (!busy) drawCur(); return; }
      if (cur === 'lock' && (x.hasAttribute('data-lk') || x.classList.contains('ch-ft'))) {
        var K = LK(), kk = lockKind(K);
        if (kk !== 'unlocked') { var tl = tile(); tl.classList.remove('is-nudge'); void tl.offsetWidth; tl.classList.add('is-nudge'); return; }
        var nk = copy(K, { locked: true, auto: 0 }); return act(e, function () { model.lock = copy(nk, { by: 'you', ago: 0 }); }, { note: 'Locking…', kpreview: nk });
      }
      if (x.dataset.lt) { sel = x.dataset.lt; model.light = model.lights[sel]; busy = null; clearTimeout(pending); controls(); render(); return; }
      if (x.dataset.clock) { NIGHT = x.dataset.clock === 'night'; controls(); if (!busy) drawCur(); return; }
      if (x.dataset.sleep) { var L4 = LM(), sv = +x.dataset.sleep, ns = copy(L4, { on: true, sleep: L4.on && L4.sleep && L4.sleepSet === sv ? 0 : sv, sleepSet: sv });
        return act(e, function () { setL(ns); }, { note: ns.sleep ? (L4.on ? 'Off in ' + dur(sv) + '…' : 'On for ' + dur(sv) + '…') : 'Cancelling timer…', preview: ns }); }
      if (x.dataset.rl) { var R = cloneLs(RL()), id = x.dataset.rl, Lr = R[id]; R[id] = Lr.on ? copyL(Lr, { on: false, last: { level: Lr.level, col: Lr.col }, sleep: 0 }) : copyL(Lr, nextOn(Lr));
        return act(e, function () { setLs(R); }, { note: (Lr.on ? 'Turning off ' : 'Turning on ') + Lr.short + '…', rpreview: R }); }
      if (x.dataset.rmood) { var md2 = MOODS.filter(function (q) { return q[0] === x.dataset.rmood; })[0], R2 = cloneLs(RL());
        ROOM.ids.forEach(function (id) { var Lx = R2[id], cpx = Lx.caps || ALLCAPS; if (cpx.dim) R2[id] = copyL(Lx, { on: true, level: md2[2], col: cpx.temp ? md2[3] : Lx.col }); });
        return act(e, function () { setLs(R2); }, { note: md2[1] + '…', rpreview: R2 }); }
      if (x.dataset.mood) { var md = MOODS.filter(function (q) { return q[0] === x.dataset.mood; })[0], L = LM(), nx = copy(L, { on: true, level: md[2], col: md[3] });
        return act(e, function () { setL(nx); }, { note: md[1] + '…', preview: nx, glow: L.on ? null : 'on' }); }
      if (x.dataset.tone) { var L2 = LM(), nc = copy(L2, { on: true, col: x.dataset.tone });
        return act(e, function () { setL(nc); }, { note: 'Setting ' + x.dataset.tone + ' white…', preview: nc }); }
      if (x.hasAttribute('data-more')) return openSheet();
      if (x.hasAttribute('data-vs')) return;
      if (x.dataset.lv) { var lv = +x.dataset.lv, was = model.light.on; return act(e, function () { model.light.on = true; model.light.level = lv; }, { note: 'Setting ' + lv + '%…', glow: was ? null : 'on' }); }
      if (x.closest('[data-seg]')) { x.parentNode.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === x); }); return; }
      if (x.classList.contains('ch-ft')) {
        if (cur === 'timer') return act(e, function () { T.running ? stopTimer() : startTimer(60); }, { water: T.running ? 0 : 100 });
        if (cur === 'room') { var R3 = cloneLs(RL()), anyOn = ROOM.ids.some(function (id) { return R3[id].on; });
          if (anyOn) { model.roomLast = ROOM.ids.filter(function (id) { return R3[id].on; }); ROOM.ids.forEach(function (id) { var Lz = R3[id]; if (Lz.on) R3[id] = copyL(Lz, { on: false, last: { level: Lz.level, col: Lz.col }, sleep: 0 }); }); }
          else ROOM.ids.forEach(function (id) { var Lz = R3[id], cz = Lz.caps || ALLCAPS; if (NIGHT ? cz.dim : (!model.roomLast || model.roomLast.indexOf(id) >= 0)) R3[id] = copyL(Lz, nextOn(Lz)); });
          return act(e, function () { setLs(R3); }, { note: anyOn ? 'Turning off…' : 'Turning on…', rpreview: R3 }); }
        if (cur === 'light') { var L3 = LM(), nt = L3.on ? copy(L3, { on: false, last: { level: L3.level, col: L3.col }, sleep: 0 }) : copy(L3, nextOn(L3)); return act(e, function () { setL(nt); }, { preview: nt, glow: L3.on ? 'off' : 'on' }); }
        var m = model[cur]; return act(e, function () { m.on = !m.on; }, { glow: m.on ? 'off' : 'on' });
      }
    });
    setInterval(function () {
      Object.keys(model.lights).forEach(function (id) { var L = model.lights[id]; if (L.on && L.sleep > 0) { L.sleep--; if (!L.sleep) model.lights[id] = copyL(L, { on: false, last: { level: L.level, col: L.col }, by: 'timer', sleepSet: 0 }); } });
      model.light = model.lights[sel];
      Object.keys(model.acs).forEach(function (k) { var A0 = model.acs[k]; if (A0.on && A0.sleep > 0) { A0.sleep--; if (!A0.sleep) model.acs[k] = copy(A0, { on: false, sleepSet: 0, by: 'timer', ago: 0 }); } });
      Object.keys(model.acs).forEach(function (k) { var A = model.acs[k]; if (A.on && A.mode !== 'fan' && A.mode !== 'dry') { if (A.mode === 'cool' && A.room > A.target + .05) A.room = Math.max(A.target, A.room - .1); else if (A.mode === 'heat' && A.room < A.target - .05) A.room = Math.min(A.target, A.room + .1); } }); model.ac = model.acs[asel];
      var Fd = model.feed; Fd.now++; if (Fd.now >= 1440) { Fd.now = 0; Fd.meals.forEach(function (x) { x.done = false; x.skip = false; }); }
      Fd.meals.forEach(function (x) { if (!x.done && x.t === Fd.now) { if (x.skip) { x.passed = true; } else if (Fd.food > 0) { x.done = true; Fd.lastT = Fd.now; Fd.lastP = x.p; Fd.food = Math.max(0, Fd.food - x.p * 2); if (cur === 'feed') feedPour(tile()); } } });
      var Pz = model.pres; Pz.now++; Pz.people.forEach(function (x) { if (x.st !== 'home') x.today++;
        if (x.st === 'coming') { x.eta = Math.max(0, x.eta - 1); x.km = Math.max(0, x.km - x.km / Math.max(1, x.eta + 1)); if (!x.eta) { x.st = 'home'; x.room = 'Hall'; x.since = Pz.now; x.km = 0; if (Pz.away) Pz.away = false; model.presSc = 'both'; if (cur === 'pres') controls(); } } });
      var Vc = model.vac;
      if (Vc.st === 'cleaning') { var sp = { quiet: .7, standard: 1, strong: 1.1, max: 1.2 }[Vc.power] || 1; Vc.area = Math.min(vPlan(Vc), Vc.area + .9 * sp); Vc.bat = Math.max(5, Vc.bat - .6 * sp); if (Vc.area >= vPlan(Vc)) { Vc.st = 'returning'; Vc.ret = 3; } }
      else if (Vc.st === 'returning') { Vc.ret = (Vc.ret == null ? 3 : Vc.ret) - 1; if (Vc.ret <= 0) { Vc.st = 'docked'; Vc.area = 0; Vc.last = 0; Vc.ret = null; } }
      else if (Vc.st === 'docked') { if (Vc.bat < 100) Vc.bat = Math.min(100, Vc.bat + 2); Vc.last++; }
      var Hm = model.hum; if (Hm.on && Hm.water > 0) { Hm.room = Math.min(Hm.target, Hm.room + (Hm.mode === 'max' ? .5 : Hm.mode === 'sleep' ? .15 : .3)); Hm.water = Math.max(0, Hm.water - (Hm.mode === 'max' ? .3 : .1)); } else if (Hm.room > 38) Hm.room = Math.max(38, Hm.room - .1);
      var Lk = model.lock; if (Lk.door === 'open' || !Lk.locked) Lk.ago++;
      if (!Lk.locked && Lk.door === 'closed' && Lk.auto > 0) { Lk.auto--; if (!Lk.auto && !busy && cur === 'lock' && !lock) { var nk = copy(Lk, { locked: true }); act(null, function () { model.lock = copy(nk, { by: 'auto-lock', ago: 0 }); }, { note: 'Locking itself…', kpreview: nk }); } else if (!Lk.auto) model.lock = copy(Lk, { locked: true, by: 'auto-lock', ago: 0 }); }
      if (!busy && !g && !ad && !(vsheet && vsheet.tile && cur === 'vac' && false) && (cur === 'light' || cur === 'room' || cur === 'lock' || cur === 'ac' || cur === 'hum' || cur === 'vac' || cur === 'feed' || cur === 'pres' || cur === 'tv')) drawCur();
    }, 1000);
    controls(); render(); runTimer();
    return { set: function (id, nw, nh, st) { cur = id || cur; w = nw || w; h = nh || h; if (st != null) lock = st; controls(); render(); } };
  }

  window.CalmHome = { icon: icon, mount: mount, names: Object.keys(P), water: water, tiles: tiles, playground: playground, state: setState, states: STATES, acSheet: acSheet, light: { draw: drawLight, moods: MOODS, sheet: lightSheet, lights: LIGHTS, night: function (v) { NIGHT = !!v; } }, room: { draw: drawRoom, ids: ROOM.ids }, lock: { draw: drawLock, model: LOCK }, ac: { draw: drawAc, units: ACS }, hum: { draw: drawHum, model: HUM, sheet: humSheet }, vac: { draw: drawVac, model: VAC, sheet: vacSheet }, feed: { draw: drawFeed, model: FEED, sheet: feedSheet }, tv: { draw: drawTv, model: TVM, sheet: tvSheet }, pres: { draw: drawPres, model: PRES, sheet: presSheet }, timer: { start: startTimer, stop: stopTimer, draw: drawTimer } };
  /* Internals for calm-home.js (the Home Assistant cards). Objects are live: the cards set them before drawing. */
  window.CalmHome._ = { drawLight: drawLight, lightSheet: lightSheet, nextOn: nextOn, MOODS: MOODS, TONES: TONES, COLOURS: COLOURS, ALLCAPS: ALLCAPS, LIGHTS: LIGHTS, ROOM: ROOM, drawRoom: drawRoom,
    drawAc: drawAc, acSheet: acSheet, ACMODES: ACMODES, drawHum: drawHum, humSheet: humSheet, HMODES: HMODES, drawVac: drawVac, vacSheet: vacSheet, VROOMS: VROOMS, VQUICK: VQUICK, VPOWER: VPOWER,
    drawLock: drawLock, lockKind: lockKind, drawFeed: drawFeed, feedSheet: feedSheet, feedPour: feedPour, drawPres: drawPres, presSheet: presSheet, drawTv: drawTv, tvSheet: tvSheet, roomSheet: roomSheet, TVAPPS: TVAPPS,
    setState: setState, lightNumber: lightNumber, tiers: tiers, dur: dur, short: short, fm: fm, water: water, tiles: tiles, setNight: function (v) { NIGHT = !!v; } };
  if (document.readyState !== 'loading') mount(); else document.addEventListener('DOMContentLoaded', function () { mount(); });
})();

/* Calm Home for Home Assistant: one custom card, many kinds.
   type: custom:calm-home-card + kind (light, room, climate, humidifier, vacuum, lock, feeder, presence, media_player, timer),
   or the per-kind aliases (custom:calm-light-card, …) that show up in the card picker.
   The look and the animations come from the Calm Home kit (window.CalmHome); this file maps Home Assistant to it. */
(function () {
  'use strict';
  var C = window.CalmHome, K = C._, VERSION = '0.2.1';
  /* In Home Assistant a light is switched on as it was: no night dimming, no colour or level from the card's memory. */
  K.setNight(false);
  var CSS_SHADOW = "/* Calm Home UI kit \u2014 generated from tokens.json */\n:host, [data-theme=\"light\"] {\n  --bg: #eef0f3;\n  --surface: #ffffff;\n  --surface-off: #f6f7f9;\n  --surface-sunk: #e4e7eb;\n  --ink: #1c1c1e;\n  --ink-2: #2a2b30;\n  --muted: #5f6168;\n  --faint: #b0b4bb;\n  --accent: #1c1c1e;\n  --on-accent: #ffffff;\n  --nav: #1c1c1e;\n  --on-nav: #ffffff;\n  --ok: #2f9e5b;\n  --warn: #b85c00;\n  --alert: #b23a1e;\n  --alert-tint: #fde8e3;\n  --tint-amber: #fff1cc;\n  --icon-amber: #b7791f;\n  --tint-violet: #f1e6ff;\n  --icon-violet: #7c4dbd;\n  --tint-coral: #ffe4dc;\n  --icon-coral: #c2512e;\n  --tint-neutral: #e4e7eb;\n  --icon-neutral: #6b6f76;\n  --tint-blue: #dff1ff;\n  --icon-blue: #2b6cb0;\n  --tint-green: #dcf5e6;\n  --icon-green: #2f855a;\n  --tint-orange: #ffeacc;\n  --icon-orange: #b8650b;\n  --tint-indigo: #e6e9ff;\n  --icon-indigo: #4553b8;\n  --focus: #2b6cb0;\n  --scrim: rgba(17,18,20,0.45);\n  --shadow-none: none;\n  --shadow-sheet: 0 -8px 32px rgba(17,18,20,0.12);\n  --shadow-nav: 0 8px 24px rgba(17,18,20,0.18);\n}\n[data-theme=\"dark\"] {\n  --bg: #111214;\n  --surface: #1c1d21;\n  --surface-off: #17181b;\n  --surface-sunk: #26282d;\n  --ink: #f2f3f5;\n  --ink-2: #d9dbe0;\n  --muted: #a3a6ad;\n  --faint: #5c5f66;\n  --accent: #f2f3f5;\n  --on-accent: #111214;\n  --nav: #2a2c31;\n  --on-nav: #f2f3f5;\n  --ok: #5fd08f;\n  --warn: #ffb35c;\n  --alert: #ff8a73;\n  --alert-tint: #3a2320;\n  --tint-amber: #3b2f16;\n  --icon-amber: #f2c46b;\n  --tint-violet: #2f2445;\n  --icon-violet: #c9a8ff;\n  --tint-coral: #40241d;\n  --icon-coral: #ff9f80;\n  --tint-neutral: #2a2c31;\n  --icon-neutral: #a3a6ad;\n  --tint-blue: #1a2c40;\n  --icon-blue: #8cc4ff;\n  --tint-green: #193326;\n  --icon-green: #7fd6a4;\n  --tint-orange: #3d2a14;\n  --icon-orange: #ffb866;\n  --tint-indigo: #23274a;\n  --icon-indigo: #a9b2ff;\n  --focus: #8cc4ff;\n  --scrim: rgba(0,0,0,0.6);\n  --shadow-sheet: 0 -8px 32px rgba(0,0,0,0.5);\n  --shadow-nav: 0 8px 24px rgba(0,0,0,0.5);\n}\n:root {\n  --space-6: 6px;\n  --space-8: 8px;\n  --space-10: 10px;\n  --space-12: 12px;\n  --space-14: 14px;\n  --space-16: 16px;\n  --space-18: 18px;\n  --space-28: 28px;\n  --space-48: 48px;\n  --radius-sm: 14px;\n  --radius-tile: 22px;\n  --radius-lg: 28px;\n  --radius-pill: 999px;\n  --size-icon-circle: 38px;\n  --size-icon-sm: 32px;\n  --size-tile-s: 64px;\n  --size-ring: 180px;\n  --size-avatar: 40px;\n  --size-tile-min: 96px;\n  --size-nav: 60px;\n  --size-tap: 44px;\n  --size-sidebar: 210px;\n  --duration-press: 150ms;\n  --duration-state: 250ms;\n  --duration-sheet: 450ms;\n  --duration-drift: 90s;\n  --ease-out: cubic-bezier(0.2, 0.9, 0.2, 1);\n  --ease-inout: ease-in-out;\n  --font-sans: Inter, system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n}\n@import url(\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap\");\n/* Calm Home components. Every value comes from tokens.css; class prefix ch- */\n.ch-stage { padding: var(--space-16); display: flex; flex-wrap: wrap; gap: var(--space-10); align-items: flex-start; }\n:where(button, a, [tabindex]):focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }\n\n/* Icon circle */\n.ch-icon { width: var(--size-icon-circle); height: var(--size-icon-circle); border-radius: var(--radius-pill); display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--tint-neutral); color: var(--icon-neutral); transition: background var(--duration-state) var(--ease-out), color var(--duration-state) var(--ease-out); }\n.ch-icon svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }\n.ch-icon[data-hue=\"amber\"]  { background: var(--tint-amber);  color: var(--icon-amber); }\n.ch-icon[data-hue=\"violet\"] { background: var(--tint-violet); color: var(--icon-violet); }\n.ch-icon[data-hue=\"coral\"]  { background: var(--tint-coral);  color: var(--icon-coral); }\n.ch-icon[data-hue=\"blue\"]   { background: var(--tint-blue);   color: var(--icon-blue); }\n.ch-icon[data-hue=\"green\"]  { background: var(--tint-green);  color: var(--icon-green); }\n.ch-icon[data-hue=\"orange\"] { background: var(--tint-orange); color: var(--icon-orange); }\n.ch-icon[data-hue=\"indigo\"] { background: var(--tint-indigo); color: var(--icon-indigo); }\n.ch-icon--lg { width: 64px; height: 64px; }\n.ch-icon--lg svg { width: 28px; height: 28px; }\n\n/* Status chip */\n.ch-chips { display: flex; flex-wrap: wrap; gap: var(--space-8); }\n.ch-chip { background: var(--surface); color: var(--ink-2); border-radius: var(--radius-pill); padding: 7px 12px; font-size: 12px; line-height: 16px; font-weight: 500; display: inline-flex; align-items: center; gap: var(--space-6); white-space: nowrap; }\n.ch-dot { width: 8px; height: 8px; border-radius: 4px; background: var(--faint); flex: none; }\n.ch-dot--ok { background: var(--ok); } .ch-dot--warn { background: var(--warn); } .ch-dot--alert { background: var(--alert); }\n\n/* Room pills */\n.ch-pills { display: flex; gap: var(--space-8); overflow-x: auto; scrollbar-width: none; }\n.ch-pill { border: 0; font: inherit; cursor: pointer; background: var(--surface); color: var(--ink-2); border-radius: var(--radius-pill); padding: 9px 16px; min-height: 36px; font-size: 13px; line-height: 16px; font-weight: 500; white-space: nowrap; transition: background var(--duration-state) var(--ease-out), color var(--duration-state) var(--ease-out); }\n.ch-pill[aria-pressed=\"true\"], .ch-pill[aria-current=\"page\"] { background: var(--accent); color: var(--on-accent); font-weight: 600; }\n\n/* Device tile */\n.ch-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-10); }\n.ch-grid--tablet { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-12); }\n.ch-tile { border: 0; font: inherit; text-align: left; color: var(--ink); cursor: pointer; background: var(--surface); border-radius: var(--radius-tile); padding: var(--space-14); min-height: var(--size-tile-min); box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-10); transition: transform var(--duration-press) var(--ease-out), background var(--duration-state) var(--ease-out); }\n.ch-tile:active { transform: scale(0.96); }\n.ch-tile__name { display: block; font-size: 14px; line-height: 18px; font-weight: 600; color: var(--ink); }\n.ch-tile__state { display: block; font-size: 12px; line-height: 16px; color: var(--muted); }\n.ch-tile.is-off { background: var(--surface-off); }\n.ch-tile.is-unavailable { background: var(--surface-off); cursor: default; }\n.ch-tile.is-unavailable .ch-icon { background: var(--tint-neutral); color: var(--icon-neutral); }\n.ch-tile.is-unavailable .ch-tile__state, .ch-tile.is-alert .ch-tile__state { color: var(--alert); font-weight: 500; }\n.ch-tile.is-alert { background: var(--alert-tint); }\n.ch-tile.is-warn .ch-tile__state { color: var(--warn); font-weight: 500; }\n.ch-tile.is-running .ch-icon svg { animation: ch-spin 2.4s linear infinite; }\n@keyframes ch-spin { to { transform: rotate(360deg); } }\n\n/* Slider tile (lights): drag across the tile to dim */\n.ch-slider { position: relative; overflow: hidden; touch-action: none; user-select: none; }\n.ch-slider__fill { position: absolute; inset: 0 auto 0 0; width: calc(var(--level, 0) * 1%); background: var(--fill, var(--tint-amber)); transition: width var(--duration-state) var(--ease-out); }\n.ch-slider.is-dragging .ch-slider__fill { transition: none; }\n.ch-slider > *:not(.ch-slider__fill) { position: relative; }\n\n/* Room card (tablet) */\n.ch-room { background: var(--surface); border-radius: var(--radius-tile); padding: var(--space-16); box-sizing: border-box; border: 0; font: inherit; text-align: left; color: var(--ink); cursor: pointer; }\n.ch-room.is-current { outline: 2px solid var(--accent); outline-offset: -2px; }\n.ch-room__head { display: flex; justify-content: space-between; gap: var(--space-8); font-size: 15px; font-weight: 600; }\n.ch-room__head span:last-child { font-size: 12px; font-weight: 400; color: var(--muted); }\n.ch-room__value { margin-top: var(--space-10); font-size: 30px; line-height: 36px; font-weight: 700; letter-spacing: -0.5px; }\n.ch-room__meta { font-size: 12px; color: var(--muted); }\n\n/* Card + rows + stats */\n.ch-card { background: var(--surface); border-radius: var(--radius-tile); padding: var(--space-16); box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-12); }\n.ch-card__title { display: flex; justify-content: space-between; align-items: baseline; font-size: 15px; font-weight: 600; }\n.ch-card__title small { font-size: 12px; font-weight: 400; color: var(--muted); }\n.ch-row { display: flex; justify-content: space-between; gap: var(--space-12); font-size: 14px; line-height: 20px; }\n.ch-row > :first-child { color: var(--muted); }\n.ch-row > :last-child { font-weight: 600; text-align: right; }\n.ch-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-10); }\n.ch-stat__label { font-size: 12px; color: var(--muted); }\n.ch-stat__value { font-size: 20px; line-height: 26px; font-weight: 600; }\n.ch-text-ok { color: var(--ok); } .ch-text-warn { color: var(--warn); } .ch-text-alert { color: var(--alert); }\n.ch-big { font-size: 24px; line-height: 30px; font-weight: 700; letter-spacing: -0.5px; }\n\n/* Alert card */\n.ch-alert { background: var(--alert-tint); border-radius: var(--radius-tile); padding: var(--space-14) var(--space-16); display: flex; align-items: center; gap: var(--space-12); }\n.ch-alert__label { font-size: 12px; font-weight: 600; color: var(--alert); }\n.ch-alert__text { font-size: 14px; font-weight: 600; color: var(--ink); }\n\n/* Buttons and segmented control */\n.ch-btn { border: 0; font: inherit; cursor: pointer; min-height: var(--size-tap); padding: 0 var(--space-16); border-radius: var(--radius-sm); font-size: 14px; font-weight: 600; background: var(--surface-sunk); color: var(--ink); transition: transform var(--duration-press) var(--ease-out); }\n.ch-btn:active { transform: scale(0.97); }\n.ch-btn--primary { background: var(--accent); color: var(--on-accent); }\n.ch-btn--round { width: 56px; height: 56px; padding: 0; border-radius: var(--radius-pill); font-size: 24px; }\n.ch-seg { display: flex; gap: 4px; background: var(--surface-sunk); border-radius: var(--radius-sm); padding: 4px; }\n.ch-seg button { flex: 1; border: 0; font: inherit; cursor: pointer; min-height: 36px; border-radius: var(--radius-pill); background: transparent; color: var(--ink-2); font-size: 13px; font-weight: 600; transition: background var(--duration-state) var(--ease-out); }\n.ch-seg button[aria-pressed=\"true\"] { background: var(--surface); color: var(--ink); }\n\n/* Header */\n.ch-header { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-12); }\n.ch-header__date { font-size: 13px; color: var(--muted); }\n.ch-header__title { margin: 2px 0 0; font-size: 28px; line-height: 34px; font-weight: 700; letter-spacing: -0.5px; color: var(--ink); }\n.ch-avatar { width: var(--size-avatar); height: var(--size-avatar); border-radius: var(--radius-pill); background: var(--surface-sunk); color: var(--ink-2); display: inline-flex; align-items: center; justify-content: center; font-weight: 600; flex: none; }\n\n/* Bottom nav (phone) */\n.ch-nav { background: var(--nav); border-radius: var(--radius-lg); height: var(--size-nav); display: flex; align-items: center; justify-content: space-around; box-shadow: var(--shadow-nav); }\n.ch-nav a { color: var(--on-nav); opacity: .6; text-decoration: none; font-size: 12px; font-weight: 500; padding: 12px 10px; }\n.ch-nav a[aria-current=\"page\"] { opacity: 1; font-weight: 600; }\n\n/* Side nav (tablet) */\n.ch-side { width: var(--size-sidebar); background: var(--surface-sunk); padding: var(--space-28) var(--space-14); box-sizing: border-box; display: flex; flex-direction: column; gap: 4px; }\n.ch-side__title { font-size: 20px; font-weight: 700; padding: 0 var(--space-14) var(--space-16); }\n.ch-side a { padding: 11px 14px; border-radius: var(--radius-sm); font-size: 14px; font-weight: 500; color: var(--ink-2); text-decoration: none; }\n.ch-side a[aria-current=\"page\"] { background: var(--accent); color: var(--on-accent); }\n\n/* Pop-up sheet */\n.ch-scrim { position: absolute; inset: 0; background: var(--scrim); border: 0; padding: 0; opacity: 0; pointer-events: none; transition: opacity var(--duration-sheet) var(--ease-out); }\n.ch-scrim.is-open { opacity: 1; pointer-events: auto; }\n.ch-sheet { position: absolute; left: 0; right: 0; bottom: 0; background: var(--surface); border-radius: var(--radius-lg) var(--radius-lg) 0 0; padding: var(--space-14) var(--space-18) var(--space-28); box-shadow: var(--shadow-sheet); transform: translateY(105%); transition: transform var(--duration-sheet) var(--ease-out); box-sizing: border-box; }\n.ch-sheet.is-open { transform: translateY(0); }\n.ch-sheet__handle { width: 40px; height: 5px; border-radius: 3px; background: var(--surface-sunk); margin: 0 auto var(--space-16); }\n\n/* TV ambient */\n.ch-tv { font-size: 18px; }\n.ch-tv .ch-card { border-radius: var(--radius-lg); padding: 20px 22px; }\n.ch-tv__label { font-size: 18px; line-height: 24px; font-weight: 600; color: var(--muted); }\n.ch-tv__value { font-size: 28px; line-height: 34px; font-weight: 700; }\n.ch-tv__clock { margin: 0; font-size: 104px; line-height: .95; font-weight: 700; letter-spacing: -3px; }\n.ch-drift { animation: ch-drift var(--duration-drift) var(--ease-inout) infinite; }\n@keyframes ch-drift { 0%,100% { transform: translate(0,0); } 25% { transform: translate(6px,-4px); } 50% { transform: translate(-4px,5px); } 75% { transform: translate(-6px,-3px); } }\n\n@media (prefers-reduced-motion: reduce) {\n  .ch-tile, .ch-icon, .ch-pill, .ch-btn, .ch-seg button, .ch-sheet, .ch-scrim, .ch-slider__fill { transition: none; }\n  .ch-tile.is-running .ch-icon svg, .ch-drift { animation: none; }\n}\n\n/* Tile sizes: S (half, horizontal), M (half, vertical, default), L (full width, + control row), XL (full width, hero) */\n.ch-tile--s { flex-direction: row; align-items: center; min-height: var(--size-tile-s); padding: 12px; gap: var(--space-10); }\n.ch-tile--s .ch-icon { width: var(--size-icon-sm); height: var(--size-icon-sm); }\n.ch-tile--s .ch-icon svg { width: 18px; height: 18px; }\n.ch-tile--s .ch-tile__name, .ch-tile--s .ch-tile__state { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ch-tile--s > span:last-child { min-width: 0; }\n.ch-tile--l { grid-column: span 2; }\n.ch-tile--xl { grid-column: span 2; grid-row: span 2; padding: var(--space-18); }\n.ch-grid--tablet .ch-tile--l, .ch-grid--tablet .ch-tile--xl { grid-column: span 2; }\n.ch-tile__head { display: flex; align-items: center; gap: var(--space-10); min-width: 0; }\n.ch-tile__head > span:nth-child(2) { min-width: 0; flex: 1; }\n.ch-tile__action { margin-left: auto; }\n.ch-bar { height: 8px; border-radius: var(--radius-pill); background: var(--surface-sunk); overflow: hidden; }\n.ch-bar > i { display: block; height: 100%; width: calc(var(--p, 0) * 1%); background: var(--bar, var(--icon-blue)); border-radius: inherit; transition: width var(--duration-state) var(--ease-out); }\n.ch-tile.is-off .ch-bar, .ch-tile.is-off .ch-presets button { background: var(--surface-sunk); }\n\n/* Timer */\n.ch-ring { position: relative; flex: none; display: inline-flex; align-items: center; justify-content: center; }\n.ch-ring svg.ch-ring__svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); fill: none; stroke-linecap: round; }\n.ch-ring__track { stroke: var(--surface-sunk); }\n.ch-ring__arc { stroke: var(--ring, var(--icon-blue)); transition: stroke-dashoffset 600ms var(--ease-out); }\n.ch-ring__text { position: relative; text-align: center; }\n.ch-presets { display: flex; gap: var(--space-8); }\n.ch-presets button { flex: 1; border: 0; font: inherit; cursor: pointer; min-height: 40px; border-radius: var(--radius-pill); background: var(--bg); color: var(--ink-2); font-size: 13px; font-weight: 600; transition: background var(--duration-state) var(--ease-out), color var(--duration-state) var(--ease-out); }\n.ch-presets button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-chip--timer { padding: 4px 12px 4px 4px; }\n.ch-chip--timer .ch-ring { width: 24px; height: 24px; }\n.ch-label { font-size: 11px; line-height: 14px; font-weight: 600; letter-spacing: .4px; text-transform: uppercase; color: var(--muted); }\n@media (prefers-reduced-motion: reduce) { .ch-ring__arc, .ch-bar > i, .ch-presets button { transition: none; } }\n\n/* Water (timer): the tile fills with the device tint and drains; two wave layers slide on the surface */\n.ch-wet { position: relative; overflow: hidden; isolation: isolate; --water: var(--tint-blue); }\n.ch-wet > :not(.ch-water) { position: relative; z-index: 1; }\n.ch-water { position: absolute; left: 0; right: 0; bottom: 0; z-index: 0; pointer-events: none; transition: height 900ms var(--ease-out); }\n.ch-water__body { position: absolute; left: 0; right: 0; top: 10px; bottom: 0; background: var(--water); }\n.ch-water svg { position: absolute; left: 0; width: 200%; height: 14px; fill: var(--water); }\n.ch-water__back { top: -3px; opacity: .55; animation: ch-wave 7s linear infinite; }\n.ch-water__front { top: 0; animation: ch-wave 4.5s linear infinite reverse; }\n@keyframes ch-wave { from { transform: translateX(0); } to { transform: translateX(-50%); } }\n.ch-wet .ch-icon { background: var(--surface); }\n.ch-wet .ch-presets button:not([aria-pressed=\"true\"]), .ch-wet .ch-btn:not(.ch-btn--primary), .ch-wet .ch-seg { background: var(--surface); }\n.ch-wet .ch-seg button[aria-pressed=\"true\"] { background: var(--bg); }\n.ch-cup { position: relative; width: 24px; height: 24px; border-radius: var(--radius-sm); overflow: hidden; background: var(--surface-sunk); flex: none; }\n.ch-cup .ch-water svg { height: 6px; }\n.ch-cup .ch-water__body { top: 4px; }\n.ch-cup .ch-water { --water: var(--icon-blue); }\n@media (prefers-reduced-motion: reduce) { .ch-water { transition: none; } .ch-water svg { animation: none; } }\n\n/* Free-size grid. Kit cell = 2 Home Assistant section columns x 1 HA row (56px), so a phone section is 6 near-square cells wide.\n   Tiles span any w x h from 2x2 up to 6 x 6 and show more parts as they grow (container queries). */\n.ch-cells { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-auto-rows: 56px; gap: 8px; grid-auto-flow: dense; }\n.ch-ft { grid-column: span var(--w, 3); grid-row: span var(--h, 2); container-type: size; position: relative; overflow: hidden; background: var(--surface); border-radius: var(--radius-tile); color: var(--ink); text-align: left; transition: background var(--duration-state) var(--ease-out); }\n.ch-ft.is-off { background: var(--surface-off); }\n.ch-ft.ch-wet > .ch-ft__in { position: absolute; }\n.ch-ft.ch-wet > .ch-ft__size, .ch-ft > .ch-ft__size { position: absolute; }\n.ch-ft__in { position: absolute; inset: 0; z-index: 1; padding: 12px; display: flex; flex-direction: column; gap: 6px; box-sizing: border-box; }\n.ch-ft__head { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; min-width: 0; }\n.ch-ft__head > span:last-child { min-width: 0; max-width: 100%; }\n.ch-ft .ch-icon { width: var(--size-icon-sm); height: var(--size-icon-sm); }\n.ch-ft .ch-icon svg { width: 18px; height: 18px; }\n.ch-ft__name { display: block; font-size: 13px; line-height: 17px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ch-ft__state, .ch-ft__end, .ch-ft__long, .ch-ft__status { display: block; font-size: 11px; line-height: 15px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ch-ft__end, .ch-ft__long { display: none; }\n.ch-ft__fill { flex: 1; }\n.ch-ft__big { display: none; align-items: baseline; gap: 6px; font-variant-numeric: tabular-nums; }\n.ch-ft__big b { font-size: 38px; line-height: 1; font-weight: 700; letter-spacing: -1px; }\n.ch-ft__big span { font-size: 12px; color: var(--muted); white-space: nowrap; }\n.ch-ft:not(.is-timer) .ch-ft__long { display: block; }\n@container (max-width: 169px) { .ch-ft:not(.is-timer) .ch-ft__big span { display: none; } }\n.ch-ft__ctl, .ch-ft__act { display: none; gap: 8px; }\n.ch-ft__ctl > *, .ch-ft__act > * { flex: 1; }\n.ch-ft__act .ch-btn { min-height: 40px; }\n.ch-ft__size { position: absolute; top: 8px; right: 8px; z-index: 2; font-size: 10px; font-weight: 600; color: var(--muted); background: var(--surface); border-radius: var(--radius-pill); padding: 2px 7px; }\n/* Each tile has two state lines: __long (full, when there is no big value) and __end (the rest, when the big value shows). Never repeat the big value in text.\n   timer: at 2x2 the minutes replace the state line */\n.ch-ft.is-timer .ch-ft__big { display: flex; }\n.ch-ft.is-timer .ch-ft__big b { font-size: 28px; }\n.ch-ft.is-timer .ch-ft__state { display: none; }\n@container (min-width: 170px) {\n  .ch-ft__name { font-size: 14px; line-height: 18px; }\n  .ch-ft__state, .ch-ft__end, .ch-ft__long, .ch-ft__status { font-size: 12px; line-height: 16px; }\n  .ch-ft .ch-icon { width: var(--size-icon-circle); height: var(--size-icon-circle); }\n  .ch-ft .ch-icon svg { width: 20px; height: 20px; }\n  .ch-ft__in { padding: 14px; }\n}\n@container (min-width: 170px) and (max-height: 179px) {\n  .ch-ft.is-timer .ch-ft__big { display: none; }\n  .ch-ft.is-timer .ch-ft__long { display: block; }\n}\n@container (min-height: 180px) {\n  .ch-ft__big { display: flex; }\n  .ch-ft .ch-ft__long, .ch-ft:not(.is-timer) .ch-ft__long { display: none; }\n  .ch-ft__end { display: block; }\n  .ch-ft.is-timer .ch-ft__big b { font-size: 38px; }\n  .ch-ft.is-timer .ch-ft__end { display: block; }\n}\n@container (min-width: 230px) and (min-height: 180px) {\n  .ch-ft__head { flex-direction: row; align-items: center; gap: 10px; }\n  .ch-ft__ctl { display: flex; }\n}\n@container (min-width: 230px) and (min-height: 240px) {\n  .ch-ft__act { display: flex; }\n  .ch-ft__big b, .ch-ft.is-timer .ch-ft__big b { font-size: 56px; letter-spacing: -2px; }\n}\n@container (min-height: 300px) and (min-width: 230px) {\n  .ch-ft__big { justify-content: center; padding: 8px 0; }\n  .ch-ft__big b, .ch-ft.is-timer .ch-ft__big b { font-size: 76px; letter-spacing: -3px; }\n}\n/* full width, 2 rows: one horizontal line with the value on the right */\n@container (min-width: 340px) and (max-height: 179px) {\n  .ch-ft__in { flex-direction: row; align-items: center; gap: 12px; }\n  .ch-ft__head { flex-direction: row; align-items: center; gap: 10px; flex: 1; }\n  .ch-ft__fill { display: none; }\n  .ch-ft__big { display: flex; }\n  .ch-ft.is-timer .ch-ft__big { display: flex; }\n  .ch-ft.is-timer .ch-ft__big b { font-size: 38px; }\n  .ch-ft.is-timer .ch-ft__long, .ch-ft:not(.is-timer) .ch-ft__long { display: none; }\n  .ch-ft__end { display: block; }\n}\n\n/* Playground: a 6x6 board; drag the tile's corner to resize (snaps to cells, 2x2 min) */\n.ch-pg { display: flex; flex-direction: column; gap: 10px; }\n.ch-pg__bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }\n.ch-pg__info { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); }\n.ch-pg__info b { color: var(--ink); font-size: 15px; margin-right: 6px; }\n.ch-pg__board { position: relative; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-template-rows: repeat(6, 56px); gap: 8px; padding: 8px; margin: -8px; border-radius: var(--radius-lg); touch-action: none; }\n.ch-pg__cell { border-radius: var(--radius-sm); border: 1.5px dashed var(--surface-sunk); }\n.ch-pg__slot { position: relative; z-index: 1; display: grid; min-width: 0; min-height: 0; }\n.ch-pg__slot > .ch-ft { grid-column: 1 / -1 !important; grid-row: 1 / -1 !important; }\n.ch-pg__slot.is-resizing > .ch-ft { outline: 0; } .ch-pg__slot.is-resizing { outline: 2px solid var(--focus); outline-offset: 2px; border-radius: var(--radius-tile); }\n.ch-pg__handle { position: absolute; right: -10px; bottom: -10px; z-index: 3; width: 34px; height: 34px; border-radius: var(--radius-pill); border: 0; padding: 0; background: var(--accent); color: var(--on-accent); display: flex; align-items: center; justify-content: center; cursor: nwse-resize; touch-action: none; box-shadow: var(--shadow-nav); }\n.ch-pg__handle svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }\n.ch-pg__hint { font-size: 12px; color: var(--muted); text-align: center; }\n\n/* Card states, shared by every card. data-state on .ch-ft: loading \u00b7 unavailable \u00b7 noresp \u00b7 attention \u00b7 finished \u00b7 stuck.\n   A state replaces the tile's state line with __status (never repeats the big value). */\n.ch-ft__status { display: none; }\n.ch-ft[data-state] .ch-ft__long, .ch-ft[data-state] .ch-ft__end { display: none !important; }\n.ch-ft[data-state] .ch-ft__status { display: block; }\n@container (max-height: 179px) { .ch-ft[data-state]:not([data-state=\"noresp\"]):not([data-state=\"attention\"]) .ch-ft__big { display: none !important; } }\n.ch-ft[data-state=\"loading\"] { cursor: progress; }\n.ch-ft[data-state=\"noresp\"] .ch-ft__status, .ch-ft[data-state=\"attention\"] .ch-ft__status { color: var(--warn); font-weight: 600; }\n.ch-ft[data-state=\"stuck\"] .ch-ft__status { color: var(--alert); font-weight: 600; }\n.ch-ft[data-state=\"finished\"] .ch-ft__status { color: var(--ink-2); }\n/* unavailable: grey, crossed icon, controls asleep, timer waves frozen (end time stays in the status line) */\n.ch-ft[data-state=\"unavailable\"] { background: var(--surface-off); }\n.ch-ft[data-state=\"unavailable\"] .ch-icon { background: var(--surface-sunk) !important; color: var(--muted) !important; position: relative; }\n.ch-ft[data-state=\"unavailable\"] .ch-ft__big { color: var(--muted); }\n.ch-ft[data-state=\"unavailable\"] .ch-ft__ctl, .ch-ft[data-state=\"unavailable\"] .ch-ft__act { opacity: .4; pointer-events: none; }\n.ch-ft[data-state=\"unavailable\"] .ch-water { filter: grayscale(1); opacity: .55; }\n.ch-ft[data-state=\"unavailable\"] .ch-water svg { animation-play-state: paused; }\n.ch-ft[data-state=\"unavailable\"] .ch-ft__in { cursor: not-allowed; }\n/* needs attention: a warn dot on the icon */\n.ch-ft[data-state=\"attention\"] .ch-icon { position: relative; }\n/* finished / couldn't turn off (timer) */\n.ch-ft[data-state=\"finished\"] .ch-water, .ch-ft[data-state=\"stuck\"] .ch-water { height: 0 !important; }\n.ch-ft[data-state=\"stuck\"] { background: var(--alert-tint); }\n.ch-ft[data-state=\"stuck\"] .ch-icon { color: var(--alert) !important; }\n\n/* Loading = one continuous motion from tap to confirmed state (no keyframes restarting).\n   Timer: the water pours up / drains over 2.4 s from the tap (JS sets the height); waves get taller while waiting. */\n.ch-water svg { transform-origin: 50% 100%; transition: scale 600ms var(--ease-out); }\n.ch-ft[data-state=\"loading\"] .ch-water svg { scale: 1 1.9; }\n/* Other cards: warm-up. A glow in the device colour grows from the icon while waiting, then flows out into the lit card.\n   Turning off: the light gathers back into the icon while the card dims. */\n.ch-fx { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }\n.ch-fx::before { content: \"\"; position: absolute; left: 32px; top: 32px; width: 60px; height: 60px; margin: -30px; border-radius: 50%;\n  background: radial-gradient(circle, color-mix(in srgb, var(--glow-ink) 55%, transparent) 0, color-mix(in srgb, var(--glow-ink) 22%, transparent) 40%, transparent 70%);\n  transform: scale(.5); opacity: 0; transition: transform 1.6s cubic-bezier(.25,.6,.35,1), opacity .5s var(--ease-out); }\n.ch-ft { --glow: var(--tint-blue); --glow-ink: var(--icon-blue); }\n.ch-ft.is-light { --glow: var(--tint-amber); --glow-ink: var(--icon-amber); }\n.ch-ft.is-light.is-on { background: var(--tint-amber); }\n.ch-ft.is-light.is-on .ch-icon { background: var(--surface); }\n.ch-ft.is-light.is-on .ch-seg { background: color-mix(in srgb, var(--surface) 55%, transparent); }\n.ch-ft.is-light.is-on .ch-btn { background: var(--surface); }\n.ch-ft .ch-icon { transition: background 700ms var(--ease-out), color 700ms var(--ease-out); }\n.ch-ft.is-warming .ch-fx::before { transform: scale(6); opacity: 1; }\n.ch-ft.is-filled { transition: background 800ms var(--ease-out); }\n.ch-ft.is-timer { transition: background 1.2s var(--ease-out); }\n.ch-ft.is-filled .ch-fx::before { transform: scale(18); opacity: 0; transition: transform 900ms var(--ease-out), opacity 900ms ease-in; }\n.ch-ft.is-gather-start .ch-fx::before { transform: scale(18); opacity: 0; transition: none; }\n.ch-ft.is-dimming { transition: background 1.6s var(--ease-out); }\n.ch-ft.is-light.is-dimming, .ch-ft.is-dimming { background: var(--surface-off); }\n.ch-ft.is-dimming .ch-fx::before { transform: scale(2); opacity: .9; }\n.ch-ft.is-done-off .ch-fx::before { transform: scale(.4); opacity: 0; transition: transform 700ms var(--ease-out), opacity 700ms ease-in; }\n@media (prefers-reduced-motion: reduce) { .ch-fx::before, .ch-water svg, .ch-ft { transition: none !important; } }\n.ch-pg__row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }\n.ch-pg__row .ch-pill { min-height: 32px; padding: 6px 12px; font-size: 12px; }\n.ch-pg__row .ch-pill[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-pg__lbl { font-size: 12px; color: var(--muted); width: 100%; }\n.ch-s-short { display: none; }\n@container (max-width: 169px) { .ch-s-full { display: none; } .ch-s-short { display: inline; } }\n.ch-ft.is-light[data-state=\"unavailable\"] { background: var(--surface-off); }\n\n/* ===== Timer card (Waves), one layout per size class =====\n   Size classes by the card's own size (container queries), so it works on phone and tablet grids:\n   width  W2 < 150px \u00b7 W3 150-205 \u00b7 W4+ >= 206        height H2 < 150 \u00b7 H3 150-215 \u00b7 H4 216-280 \u00b7 H5+ >= 281\n   Parts: icon \u00b7 text (name + one line) \u00b7 big (value, or a word for Done / Still on) \u00b7 presets \u00b7 actions.\n   State changes never rebuild or hide-and-show: texts sit stacked in one cell and crossfade, colours fade. */\n.ch-tm { position: absolute; inset: 0; z-index: 1; box-sizing: border-box; padding: 12px; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr);\n  grid-template-areas: \"icon\" \"text\" \"big\"; row-gap: 6px; column-gap: 10px; }\n.ch-tm__icon { grid-area: icon; width: 30px !important; height: 30px !important; align-self: start; position: relative; }\n.ch-tm__icon svg { width: 17px !important; height: 17px !important; }\n.ch-tm__text { grid-area: text; min-width: 0; align-self: center; }\n.ch-tm__name { display: block; font-size: 13px; line-height: 17px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ch-tm__line { display: none; font-size: 12px; line-height: 16px; color: var(--muted); }\n.ch-tm__line > * { grid-area: 1 / 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: opacity 350ms var(--ease-out), transform 350ms var(--ease-out), color 350ms var(--ease-out); }\n.ch-tm__stat { opacity: 0; transform: translateY(4px); font-weight: 600; }\n.ch-tm__big { grid-area: big; display: grid; align-self: end; min-width: 0; }\n.ch-tm__big > * { grid-area: 1 / 1; align-self: end; min-width: 0; transition: opacity 350ms var(--ease-out), transform 350ms var(--ease-out), color 600ms var(--ease-out); }\n.ch-tm__val { display: flex; align-items: baseline; gap: 4px; white-space: nowrap; font-variant-numeric: tabular-nums; }\n.ch-tm__val b { --bs: 28px; font-size: min(var(--bs), 30cqw); line-height: 1; font-weight: 700; letter-spacing: -1px; }\n.ch-tm__val span { font-size: 12px; color: var(--muted); }\n.ch-tm__alt { opacity: 0; transform: translateY(4px); }\n.ch-tm__altbig { display: none; --bs: 28px; font-size: min(var(--bs), 18cqw); line-height: 1; font-weight: 700; letter-spacing: -1px; white-space: nowrap; }\n.ch-tm__altsm { display: block; font-size: 12px; line-height: 15px; font-weight: 600; }\n.ch-tm__presets { grid-area: presets; display: none; }\n.ch-tm__presets button { min-height: 36px; padding: 0; font-size: 13px; }\n.ch-tm__act { grid-area: act; display: none; gap: 8px; }\n.ch-tm__act .ch-btn { flex: 1; min-height: 40px; padding: 0 8px; background: var(--surface); transition: opacity 350ms var(--ease-out), background 350ms var(--ease-out); }\n.ch-ft .ch-tm__act .ch-btn[data-go] { background: var(--accent); color: var(--on-accent); }\n.ch-tm__act [data-plus] { display: none; }\n.ch-ft.is-timer.is-off .ch-tm__act [data-plus] { opacity: .4; pointer-events: none; }\n.ch-ft.is-tm.is-off .ch-tm__val b { color: var(--muted); }\n.ch-ft.is-tm.is-off .ch-tm__val span { display: none; }\n\n/* W3+: icon beside the text; the line shows */\n@container (min-width: 150px) {\n  .ch-tm { padding: 14px; grid-template-columns: auto minmax(0, 1fr); grid-template-areas: \"icon text\" \"big big\"; grid-template-rows: auto minmax(0, 1fr); row-gap: 8px; }\n  .ch-tm__icon { width: 36px !important; height: 36px !important; }\n  .ch-tm__icon svg { width: 19px !important; height: 19px !important; }\n  .ch-tm__name { font-size: 14px; line-height: 18px; }\n  .ch-tm__line { display: grid; }\n  .ch-tm__altsm { display: none; }\n  .ch-tm__altbig { display: block; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 30px; }\n}\n/* W4+ x H2: one row (icon, text, value on the right) + presets underneath */\n@container (min-width: 270px) and (max-height: 149px) {\n  .ch-tm { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: auto auto; grid-template-areas: \"icon text big\" \"presets presets presets\"; row-gap: 10px; align-content: space-between; }\n  .ch-tm__big { align-self: center; justify-items: end; }\n  .ch-tm__big > * { align-self: center; justify-self: end; }\n  .ch-tm__presets { display: flex; gap: 6px; }\n}\n/* H3+: value gets its own band; presets from W4 */\n@container (min-height: 150px) {\n  .ch-tm__val b, .ch-tm__altbig { --bs: 36px; }\n}\n@container (min-width: 206px) and (min-height: 150px) {\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"presets presets\"; grid-template-rows: auto minmax(0, 1fr) auto; }\n  .ch-tm__presets { display: flex; gap: 6px; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 44px; letter-spacing: -1.5px; }\n}\n/* W2 x H3: just a bigger value */\n@container (max-width: 149px) and (min-height: 150px) {\n  .ch-tm__line { display: grid; }\n  .ch-tm__altsm { display: none; }\n  .ch-tm__altbig { display: block; --bs: 26px; }\n  .ch-tm__val b { --bs: 34px; }\n}\n/* H4+: actions. W2: one Start/Stop button. W3: presets 2x2. W4+: presets row + (+15, Stop) */\n@container (min-height: 216px) {\n  .ch-tm__act { display: flex; }\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"act act\"; grid-template-rows: auto minmax(0, 1fr) auto; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 44px; }\n}\n@container (max-width: 149px) and (min-height: 216px) {\n  .ch-tm { grid-template-columns: minmax(0, 1fr); grid-template-areas: \"icon\" \"text\" \"big\" \"act\"; grid-template-rows: auto auto minmax(0, 1fr) auto; }\n  .ch-tm__val b { --bs: 40px; }\n  .ch-tm__altbig { --bs: 26px; }\n}\n@container (min-width: 150px) and (max-width: 205px) and (min-height: 216px) {\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"presets presets\"; }\n  .ch-tm__act { display: none; }\n  .ch-tm__presets { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 48px; }\n}\n@container (min-width: 206px) and (min-height: 216px) {\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"presets presets\" \"act act\"; grid-template-rows: auto minmax(0, 1fr) auto auto; }\n  .ch-tm__act [data-plus] { display: block; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 56px; letter-spacing: -2px; }\n}\n/* H5+: room for everything; the value sits centred in the free space */\n@container (min-height: 281px) {\n  .ch-tm__big { align-self: center; }\n  .ch-tm__big > * { align-self: center; }\n}\n@container (max-width: 149px) and (min-height: 281px) {\n  .ch-tm { grid-template-areas: \"icon\" \"text\" \"big\" \"presets\" \"act\"; grid-template-rows: auto auto minmax(0, 1fr) auto auto; }\n  .ch-tm__presets { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }\n  .ch-tm__presets button { min-height: 34px; font-size: 12px; }\n}\n@container (min-width: 150px) and (max-width: 205px) and (min-height: 281px) {\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"presets presets\" \"act act\"; grid-template-rows: auto minmax(0, 1fr) auto auto; }\n  .ch-tm__act { display: flex; }\n  .ch-tm__act [data-plus] { display: block; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 56px; letter-spacing: -2px; }\n}\n@container (min-width: 206px) and (min-height: 281px) {\n  .ch-tm__val b, .ch-tm__altbig { --bs: 72px; letter-spacing: -3px; }\n  .ch-tm__big { justify-items: center; }\n  .ch-tm__big > * { justify-self: center; }\n}\n@container (min-width: 206px) and (min-height: 345px) {\n  .ch-tm__val b, .ch-tm__altbig { --bs: 88px; }\n  .ch-tm__val span { font-size: 14px; }\n}\n\n/* Timer states: crossfade, never jump */\n.ch-ft.is-timer { transition: background 1.2s var(--ease-out); }\n.ch-ft.is-timer .ch-water { transition: height 1.4s var(--ease-out), filter 600ms var(--ease-out), opacity 600ms var(--ease-out); }\n.ch-ft.is-tm[data-state] .ch-tm__norm { opacity: 0; transform: translateY(-4px); }\n.ch-ft.is-tm[data-state] .ch-tm__stat { opacity: 1; transform: none; }\n.ch-ft.is-tm[data-state=\"loading\"] .ch-tm__stat { font-weight: 400; color: var(--ink-2); }\n.ch-ft.is-tm[data-state=\"noresp\"] .ch-tm__stat, .ch-ft.is-tm[data-state=\"attention\"] .ch-tm__stat, .ch-ft.is-tm[data-state=\"noresp\"] .ch-tm__altsm, .ch-ft.is-tm[data-state=\"attention\"] .ch-tm__altsm { color: var(--warn); }\n.ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__stat, .ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__altsm { color: var(--muted); }\n.ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__val b { color: var(--muted); }\n.ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__presets, .ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__act { opacity: .4; pointer-events: none; }\n.ch-tm__presets, .ch-tm__act { transition: opacity 400ms var(--ease-out); }\n/* the big word (Done / Still on) replaces the value; on 2x2 the short status does, for any state but loading */\n@container (max-width: 149px) and (max-height: 149px) {\n  .ch-ft.is-tm[data-state]:not([data-state=\"loading\"]) .ch-tm__val { opacity: 0; transform: translateY(-4px); }\n  .ch-ft.is-tm[data-state]:not([data-state=\"loading\"]) .ch-tm__alt { opacity: 1; transform: none; }\n}\n/* icon marks fade too: a slash when unavailable, a dot when it needs attention */\n.ch-ft .ch-icon { position: relative; }\n.ch-ft .ch-icon::after { content: \"\"; position: absolute; left: calc(50% - 1px); top: 18%; width: 2px; height: 64%; border-radius: 1px; background: currentColor; transform: rotate(45deg) scaleY(0); box-shadow: 0 0 0 1.5px var(--surface-sunk); transition: transform 400ms var(--ease-out); }\n.ch-ft[data-state=\"unavailable\"] .ch-icon::after { transform: rotate(45deg) scaleY(1); }\n.ch-ft .ch-icon::before { content: \"\"; position: absolute; right: -1px; top: -1px; width: 10px; height: 10px; border-radius: 5px; background: var(--warn); box-shadow: 0 0 0 2px var(--surface); transform: scale(0); transition: transform 400ms var(--ease-out); }\n.ch-ft[data-state=\"attention\"] .ch-icon::before { transform: scale(1); }\n/* a quiet note (e.g. low clean water): shown like attention, without the warning colour or dot */\n.ch-ft.is-note[data-state=\"attention\"] .ch-icon::before { transform: scale(0); }\n.ch-ft.is-note[data-state=\"attention\"] .ch-ft__status, .ch-ft.is-note[data-state=\"attention\"] .ch-tm__stat, .ch-ft.is-note[data-state=\"attention\"] .ch-tm__altsm { color: var(--muted); font-weight: 500; }\n.ch-ft[data-state=\"attention\"] .ch-icon::after { transform: rotate(45deg) scaleY(0); }\n@media (prefers-reduced-motion: reduce) { .ch-tm *, .ch-ft .ch-icon::before, .ch-ft .ch-icon::after { transition: none !important; } }\n.ch-ft.ch-wet > .ch-tm { position: absolute; }\n\n/* status text length tiers: short on 2-wide, medium on 3-4 wide and on 2-row cards, long from 5 wide */\n.ch-tm__stat > span { display: none; }\n.ch-tm__stat > .t-s { display: inline; }\n@container (min-width: 150px) { .ch-tm__stat > .t-s { display: none; } .ch-tm__stat > .t-m { display: inline; } }\n@container (min-width: 270px) and (min-height: 150px) { .ch-tm__stat > .t-m { display: none; } .ch-tm__stat > .t-l { display: inline; } }\n.ch-tm__presets button, .ch-tm__act .ch-btn { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n@container (max-width: 205px) { .ch-tm__act .ch-btn { padding: 0 4px; font-size: 12px; } }\n.ch-ft.is-timer[data-state=\"unavailable\"] .ch-water { filter: grayscale(1); opacity: .8; }\n\n\n/* ===== Light card (Glow). Same size classes as the timer (.ch-tm). One hero: lit bulb, name, brightness.\n   Tap = switch \u00b7 drag sideways anywhere = dim \u00b7 press and hold = sheet (moods, white, colour).\n   Bigger cards add, in order: quiet moods \u2192 glowing vertical slider \u2192 white tones + colour. ===== */\n.ch-ft.lx { --c: #ffb547; --lv: .7; touch-action: pan-y; user-select: none; -webkit-user-select: none; background: var(--surface);\n  transition: background 800ms var(--ease-out), transform 200ms var(--ease-out); }\n.ch-ft.lx:active { transform: scale(.985); }\n/* same family as the timer: a flat tile, tinted by the light's own colour; more light, more tint */\n.ch-ft.lx.is-on { background: color-mix(in srgb, var(--surface) calc(92% - var(--lv) * 14%), var(--c)); }\n[data-theme=\"dark\"] .ch-ft.lx.is-on { background: color-mix(in srgb, var(--surface) calc(94% - var(--lv) * 10%), var(--c)); }\n.lx__glow { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 800ms var(--ease-out);\n  background: radial-gradient(circle at var(--gx, 34px) var(--gy, 34px), color-mix(in srgb, var(--c) 70%, transparent) 0, color-mix(in srgb, var(--c) 25%, transparent) calc(12% + var(--lv) * 20%), transparent calc(30% + var(--lv) * 60%)); }\n.ch-ft.lx.is-on .lx__glow { opacity: calc(.2 + var(--lv) * .6); }\n[data-theme=\"dark\"] .ch-ft.lx.is-on .lx__glow { opacity: calc(.15 + var(--lv) * .4); }\n.ch-ft.lx.is-drag, .ch-ft.lx.is-drag .lx__glow, .ch-ft.lx.is-drag .lx__vs i { transition: none; }\n.lx__grain { position: absolute; inset: 0; pointer-events: none; opacity: .05; mix-blend-mode: overlay;\n  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\"); }\n/* the bulb: same size and place as the timer's icon; lit when on */\n.ch-ft.lx .ch-tm__icon, .lx__bulb { background: var(--surface) !important; color: var(--muted) !important; box-shadow: inset 0 -3px 7px transparent, 0 0 0 transparent; transition: background-color 800ms var(--ease-out), color 800ms var(--ease-out), box-shadow 800ms var(--ease-out); }\n/* lit: colour + inner warmth + bloom, all as colours and shadows so it fades in and out (gradients would snap) */\n.ch-ft.lx.is-on .ch-tm__icon, .lx-sheet.is-on .lx__bulb { color: color-mix(in srgb, var(--c) 40%, #3a2500) !important; background: color-mix(in srgb, var(--c) 45%, #fff) !important;\n  box-shadow: inset 0 -3px 7px color-mix(in srgb, var(--c) 80%, transparent), 0 0 calc(6px + var(--lv) * 18px) color-mix(in srgb, var(--c) 70%, transparent); }\n.ch-ft.lx .ch-tm__val b { transition: color 600ms var(--ease-out); }\n.ch-ft.lx:not(.is-on) .ch-tm__val b { color: var(--muted); }\n/* moods use the timer's preset pills; white tones + colour use its action row */\n.ch-ft.lx .lx__m button { min-width: 0; background: var(--surface); }\n.ch-ft.lx .lx__m button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-ft.lx .lx__tn .ch-btn { min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 0 6px; font-size: 13px; }\n.ch-ft.lx .lx__tn [data-tone] { background: color-mix(in srgb, var(--surface) 55%, var(--d)); color: #3a2a10; }\n.ch-ft.lx .lx__tn .ch-btn[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-ft.lx .lx__tn [data-more] { flex: 0 0 40px; padding: 0; border-radius: var(--radius-pill); background: conic-gradient(#ff6f4f, #ff5fa2, #9b6bff, #3d8bff, #2fbf71, #ffb547, #ff6f4f); box-shadow: inset 0 0 0 3px var(--surface); }\n@container (max-width: 205px) { .ch-ft.lx .lx__tn { display: none !important; } }\n/* vertical slider: a pill like the buttons, filled with the light */\n.lx__vs { grid-area: vs; display: none; position: relative; width: 52px; border-radius: var(--radius-tile); overflow: hidden; touch-action: none; cursor: ns-resize; background: var(--surface); }\n.lx__vs i { position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--lv) * 100%); background: linear-gradient(0deg, var(--c), color-mix(in srgb, var(--c) 45%, #fff)); transition: height 600ms var(--ease-out), background 600ms; }\n.ch-ft.lx:not(.is-on) .lx__vs i { height: 0; }\n/* states */\n.ch-ft.lx[data-state=\"unavailable\"] .lx__glow { opacity: 0; }\n.ch-ft.lx[data-state=\"unavailable\"] .lx__vs { opacity: .4; pointer-events: none; }\n.ch-ft.lx[data-state=\"unavailable\"] .ch-tm__icon { color: var(--muted) !important; background: var(--surface) !important; box-shadow: inset 0 -3px 7px transparent, 0 0 0 transparent; }\n.lx__vs { transition: opacity 400ms var(--ease-out); }\n/* big cards: the slider stands beside the number, in the band the timer gives its value */\n@container (min-width: 206px) and (min-height: 281px) {\n  .ch-tm--lx { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: \"icon text text\" \"big big vs\" \"presets presets presets\" \"act act act\"; }\n  .ch-tm--lx .lx__vs { display: block; }\n}\n@container (min-width: 270px) and (min-height: 216px) and (max-height: 280px) {\n  .ch-tm--lx { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: \"icon text text\" \"big big vs\" \"presets presets presets\" \"act act act\"; }\n  .ch-tm--lx .lx__vs { display: block; }\n}\n\n/* Hold sheet (shared; one per page) */\n.lx-sheet { position: fixed; inset: 0; z-index: 50; display: grid; align-items: end; justify-items: center; background: rgb(0 0 0 / 0); pointer-events: none; visibility: hidden; transition: background 300ms, visibility 0s 420ms; font-family: inherit; }\n.lx-sheet.open { background: rgb(0 0 0 / .35); pointer-events: auto; visibility: visible; transition: background 300ms; }\n.lx-sheet__p { width: min(430px, 100%); border-radius: var(--radius-lg) var(--radius-lg) 0 0; background: var(--surface); color: var(--ink); padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); transform: translateY(105%); transition: transform 420ms cubic-bezier(.2, .8, .2, 1); box-shadow: 0 -10px 40px rgb(0 0 0 / .15); box-sizing: border-box; }\n.lx-sheet.open .lx-sheet__p { transform: none; }\n.lx-sheet__p { touch-action: none; }\n.lx-sheet__grab { width: 36px; height: 5px; border-radius: 3px; background: var(--surface-sunk); margin: 0 auto 14px; }\n.lx-sheet__h { display: flex; align-items: center; gap: 12px; }\n.lx__bulb { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; color: var(--muted); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 10%, transparent); transition: all 600ms var(--ease-out); }\n.lx__bulb svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\n.lx-sheet__h b { font-size: 17px; display: block; } .lx-sheet__h span { color: var(--muted); font-size: 13px; }\n.lx-sheet__body { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 18px; margin-top: 18px; }\n.lx-sheet .lx__vs { grid-area: auto; display: block; width: auto; height: 250px; border-radius: var(--radius-lg); background: var(--surface-sunk); }\n.lx-sheet .lx__vs b { position: absolute; left: 0; right: 0; bottom: 14px; text-align: center; font-size: 17px; font-weight: 600; color: #2a1a00; font-variant-numeric: tabular-nums; }\n.lx-sheet:not(.is-on) .lx__vs b { color: var(--muted); }\n.lx-sheet__sec { font-size: 12px; color: var(--muted); margin: 0 0 8px; }\n.lx-sheet__moods { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; }\n.lx-sheet__moods button { height: 58px; border: 0; border-radius: var(--radius-sm); text-align: left; padding: 10px 12px; font: inherit; font-size: 14px; font-weight: 600; line-height: 1.2; color: #241a0c; cursor: pointer;\n  background: linear-gradient(135deg, color-mix(in srgb, var(--mc) 70%, #fff), color-mix(in srgb, var(--mc) 25%, #fff)); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .06); }\n.lx-sheet__moods button span { display: block; font-weight: 400; font-size: 12px; opacity: .75; }\n.lx-sheet__moods button[aria-pressed=\"true\"], .lx-sheet__row button[aria-pressed=\"true\"] { box-shadow: inset 0 0 0 2px var(--surface), 0 0 0 2px var(--ink); }\n.lx-sheet__row { display: flex; gap: 8px; margin-bottom: 16px; }\n.lx-sheet__row button { flex: 1; height: 36px; border: 0; border-radius: var(--radius-sm); cursor: pointer; background: var(--d); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .06); font: inherit; font-size: 12px; font-weight: 500; color: #3a2a10; }\n.lx-sheet__row.cols button { border-radius: var(--radius-pill); }\n@media (prefers-reduced-motion: reduce) { .ch-ft.lx, .ch-ft.lx *, .lx-sheet, .lx-sheet * { transition: none !important; } }\n[data-theme=\"dark\"] .ch-ft.lx.is-on .ch-tm__norm { color: var(--ink-2); }\n@container (max-width: 269px) { .ch-ft.lx .lx__tn { gap: 6px; } .ch-ft.lx .lx__tn .ch-btn { padding: 0 2px; font-size: 12px; } .ch-ft.lx .lx__tn [data-more] { flex-basis: 36px; } }\n[data-theme=\"dark\"] .ch-ft.lx .lx__tn [data-tone]:not([aria-pressed=\"true\"]) { background: color-mix(in srgb, var(--surface) 78%, var(--d)); color: var(--ink); }\n\n/* Line under the name: three lengths, the card shows the one that fits (like the status line) */\n.ch-tm__norm > span { display: none; }\n.ch-tm__norm > .t-s { display: inline; }\n@container (min-width: 206px) { .ch-tm__norm > .t-s { display: none; } .ch-tm__norm > .t-m { display: inline; } }\n@container (min-width: 300px) and (min-height: 150px) { .ch-tm__norm > .t-m { display: none; } .ch-tm__norm > .t-l { display: inline; } }\n\n/* Switch-only lights (no dimming): the preset row becomes a sleep timer, \"Off in 15m 30m 1h 2h\" */\n.ch-ft.lx .lx__sl > span { flex: 0 0 auto; align-self: center; font-size: 12px; font-weight: 500; color: var(--muted); padding: 0 4px 0 2px; white-space: nowrap; }\n@container (max-width: 205px) { .ch-ft.lx .lx__sl > span { display: none; } }\n/* colour-only lights: the white tones become colour swatches */\n.ch-ft.lx .lx__tn .lx__sw { flex: 1 1 0; padding: 0; border-radius: var(--radius-pill); background: var(--d); box-shadow: inset 0 0 0 3px var(--surface); }\n.ch-ft.lx .lx__tn .lx__sw[aria-pressed=\"true\"] { background: var(--d); box-shadow: inset 0 0 0 3px var(--surface), 0 0 0 2px var(--ink); }\n\n/* Room card: each light glows in its own corner, in its own colour; chips switch one light */\n.ch-ft.lx.rm .rm__g { opacity: var(--o, 0); }\n[data-theme=\"dark\"] .ch-ft.lx.rm .rm__g { opacity: calc(var(--o, 0) * .7); }\n.ch-ft.lx.rm[data-state=\"unavailable\"] .rm__g { opacity: 0; }\n.ch-ft.lx .rm__l button { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-width: 0; padding: 0 10px; background: var(--surface); overflow: hidden; }\n.ch-ft.lx .rm__l button span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n/* each light gets a small lamp: grey when off, its own colour and a soft glow when on */\n.ch-ft.lx .rm__l .rm__ic { flex: 0 0 auto; width: 14px; height: 14px; fill: none; stroke: var(--muted); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; opacity: .55; transition: stroke 600ms var(--ease-out), opacity 600ms var(--ease-out), filter 600ms var(--ease-out); }\n.ch-ft.lx .rm__l button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-ft.lx .rm__l button[aria-pressed=\"true\"] .rm__ic { stroke: var(--d); opacity: 1; filter: drop-shadow(0 0 4px var(--d)); }\n/* pills share the row evenly; with 4 or more lights they keep a fixed width and the row swipes sideways, showing half of the next one as a hint */\n.ch-ft.lx .rm__l { overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x pan-y; overscroll-behavior-x: contain; margin-inline: -14px; padding-inline: 14px; --fl: 0px; --fr: 0px;\n  -webkit-mask: linear-gradient(90deg, transparent, #000 var(--fl), #000 calc(100% - var(--fr)), transparent); mask: linear-gradient(90deg, transparent, #000 var(--fl), #000 calc(100% - var(--fr)), transparent); }\n.ch-ft.lx .rm__l::-webkit-scrollbar { display: none; }\n.ch-ft.lx .rm__l button { flex: 1 1 0; }\n.ch-ft.lx .rm__l[data-many] button { flex: 0 0 calc((100% - 3 * var(--space-8)) / 3.3); }\n/* free swipe; a soft fade on whichever side still has lights past the edge */\n.ch-ft.lx .rm__l.more-l { --fl: 28px; }\n.ch-ft.lx .rm__l.more-r { --fr: 28px; }\n.ch-ft.lx .rm__m .ch-btn { min-width: 0; padding: 0 4px; font-size: 13px; }\n.ch-ft.lx .rm__m .ch-btn[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n@container (max-width: 205px) { .ch-ft.lx .rm__m { display: none !important; } .ch-ft.lx .rm__l .rm__ic { display: none; } }\n@container (max-width: 269px) { .ch-ft.lx .rm__m { gap: 6px; } .ch-ft.lx .rm__m .ch-btn { font-size: 12px; padding: 0 2px; } }\n.ch-ft.is-tm[data-state=\"unavailable\"] .rm__l, .ch-ft.is-tm[data-state=\"unavailable\"] .rm__m { opacity: .4; pointer-events: none; }\n\n/* Sheet: only what this light can do */\n.lx-sheet [data-ssleep] { background: var(--surface-sunk); color: var(--ink); }\n.lx-sheet [data-ssleep][aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); box-shadow: none; }\n.lx-sheet.no-dim .lx-sheet__dim, .lx-sheet.no-temp .lx-sheet__temp, .lx-sheet.no-col .lx-sheet__col { display: none; }\n.lx-sheet.no-dim .lx-sheet__body { grid-template-columns: 1fr; }\n.lx-sheet.no-dim .lx-sheet__body > .lx__vs { display: none; }\n\n/* Lock card: same skeleton as the timer. The tint says the state at a glance: locked green, unlocked amber, door open coral. */\n@property --hp { syntax: '<number>'; inherits: true; initial-value: 0; }\n.ch-ft.lk { --c: #2f9e5b; --hp: 0; touch-action: pan-y; user-select: none; -webkit-user-select: none; background: color-mix(in srgb, var(--surface) 86%, var(--c));\n  transition: background 800ms var(--ease-out), --hp 250ms var(--ease-out), transform 200ms var(--ease-out); }\n[data-theme=\"dark\"] .ch-ft.lk { background: color-mix(in srgb, var(--surface) 88%, var(--c)); }\n.ch-ft.lk.is-pouring { transition: background 1.6s var(--ease-out), --hp 250ms var(--ease-out); }\n.ch-ft.lk.is-holding { --hp: 1; transition: background 800ms var(--ease-out), --hp 700ms linear; }\n.ch-ft.lk .ch-tm__icon { background: var(--surface) !important; color: color-mix(in srgb, var(--c) 75%, var(--ink)) !important; transition: color 800ms var(--ease-out); overflow: visible; }\n.ch-ft.lk .ch-tm__icon svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }\n.lk__sh { transform-box: view-box; transition: transform 600ms var(--ease-out); }\n.ch-ft.lk.is-pouring .lk__sh { transition-duration: 1.4s; }\n.ch-ft.lk:not(.is-locked) .lk__sh { transform: translate(0, -3px); }\n/* hold ring around the icon */\n.lk__ring { position: absolute; inset: -4px; border-radius: 50%; pointer-events: none; opacity: min(1, calc(var(--hp) * 6));\n  background: conic-gradient(color-mix(in srgb, var(--c) 75%, var(--ink)) calc(var(--hp) * 360deg), transparent 0);\n  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px)); mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px)); }\n.ch-ft.lk .ch-tm__val b { font-size: min(var(--bs), 17cqw); transition: color 600ms var(--ease-out); }\n/* the one action: one wide button. Holding fills it from the left. */\n.ch-ft.lk .lk__p { display: none; }\n.ch-ft.lk .lk__p button { grid-column: 1 / -1; position: relative; overflow: hidden; isolation: isolate; background: var(--accent); color: var(--on-accent); min-width: 0; }\n.ch-ft.lk .lk__p button::before { content: \"\"; position: absolute; inset: 0; z-index: -1; background: color-mix(in srgb, #ffb547 55%, transparent); transform-origin: left; transform: scaleX(var(--hp)); }\n.ch-ft.lk .lk__p button:disabled { background: var(--surface); color: var(--muted); cursor: default; }\n.ch-ft.lk.is-nudge .lk__p button, .ch-ft.lk.is-nudge .ch-tm__icon { animation: lk-nudge 420ms var(--ease-out); }\n@keyframes lk-nudge { 0%, 100% { transform: none; } 25% { transform: translateX(-3px); } 50% { transform: translateX(3px); } 75% { transform: translateX(-1.5px); } }\n/* door + battery */\n.ch-ft.lk .lk__i { gap: 6px; }\n.lk__chip { flex: 1 1 0; min-width: 0; display: flex; align-items: center; justify-content: center; min-height: 34px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--surface) 70%, transparent); color: var(--ink-2); font-size: 12px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 6px; }\n@container (max-width: 205px) { .ch-ft.lk .lk__i { display: none !important; } }\n/* where the timer shows presets, the lock shows its button */\n@container (min-width: 270px) and (max-height: 149px) { .ch-ft.lk .lk__p { display: flex; } }\n@container (min-width: 206px) and (min-height: 150px) { .ch-ft.lk .lk__p { display: flex; } }\n.ch-ft.lk .lk__p .b-s { display: none; }\n@container (max-width: 205px) { .ch-ft.lk .lk__p .b-l { display: none; } .ch-ft.lk .lk__p .b-s { display: inline; } }\n@container (max-width: 205px) and (min-height: 216px) { .ch-ft.lk .lk__p { display: flex; } .ch-tm--lk { grid-template-areas: \"icon text\" \"big big\" \"presets presets\"; grid-template-rows: auto minmax(0, 1fr) auto; } }\n@container (max-width: 149px) and (min-height: 216px) { .ch-tm--lk { grid-template-columns: minmax(0, 1fr); grid-template-areas: \"icon\" \"text\" \"big\" \"presets\"; grid-template-rows: auto auto minmax(0, 1fr) auto; } .ch-ft.lk .lk__p button { font-size: 12px; padding: 0 2px; } }\n@container (max-width: 205px) { .ch-ft.lk .lk__p button { font-size: 12px; } }\n.ch-ft.lk[data-state=\"unavailable\"] { background: var(--surface-off); }\n.ch-ft.lk[data-state=\"unavailable\"] .lk__p, .ch-ft.lk[data-state=\"unavailable\"] .lk__i { opacity: .4; pointer-events: none; }\n.ch-ft.lk[data-state=\"attention\"] { --c: #ff6f4f; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.lk, .ch-ft.lk * { transition: none !important; animation: none !important; } }\n\n/* Lock v2: the padlock itself is the material (like the timer's water): a big faint padlock behind the content.\n   Unlocking, its shackle springs up and swings open and the keyhole turns; locking, it drops back with a small thunk.\n   Holding to unlock already lifts the shackle with your finger (--hp), so the motion carries straight on. */\n.lk__art { position: absolute; z-index: 0; right: -6%; bottom: -8%; height: min(96%, 150cqw); width: auto; aspect-ratio: 24 / 26; pointer-events: none; overflow: visible;\n  fill: none; stroke: color-mix(in srgb, var(--c) 70%, var(--ink)); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; opacity: .16; transition: stroke 800ms var(--ease-out), opacity 800ms var(--ease-out); }\n[data-theme=\"dark\"] .lk__art { opacity: .22; stroke: var(--c); }\n.lk__art .lk__body rect { fill: color-mix(in srgb, var(--c) 25%, transparent); transition: fill 800ms var(--ease-out); }\n.lk__art .lk__sh { transform-box: view-box; transform-origin: 16.5px 12px; transform: translateY(calc(var(--hp) * -1.6px)) rotate(calc(var(--hp) * -6deg)); transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1); }\n.ch-ft.lk:not(.is-locked) .lk__art .lk__sh { transform: translateY(-3.4px) rotate(-24deg); transition: transform 700ms cubic-bezier(.3, 1.6, .5, 1); }\n.lk__art .lk__key { transform-box: view-box; transform-origin: 12px 17.6px; transition: transform 600ms cubic-bezier(.3, 1.4, .5, 1); }\n.ch-ft.lk:not(.is-locked) .lk__art .lk__key { transform: rotate(90deg); }\n.lk__art .lk__body { transform-box: view-box; transform-origin: 12px 24px; }\n.ch-ft.lk.is-locked .lk__art .lk__body { animation: lk-thunk 520ms var(--ease-out); }\n@keyframes lk-thunk { 0% { transform: none; } 35% { transform: scale(1.04, .96); } 70% { transform: scale(.99, 1.01); } 100% { transform: none; } }\n.ch-ft.lk.is-pouring:not(.is-locked) .lk__art .lk__sh { transition-duration: 1.2s; }\n.ch-ft.lk .ch-tm { z-index: 1; }\n\n/* the icon: a filled disc in the state colour, and a padlock that clearly opens */\n.ch-ft.lk .ch-tm__icon { background: color-mix(in srgb, var(--surface) 55%, var(--c)) !important; color: color-mix(in srgb, var(--c) 35%, #10241a) !important; transition: background-color 800ms var(--ease-out), color 800ms var(--ease-out); }\n[data-theme=\"dark\"] .ch-ft.lk .ch-tm__icon { background: color-mix(in srgb, var(--surface) 50%, var(--c)) !important; color: #fff !important; }\n.ch-ft.lk .ch-tm__icon .lk__sh { transform-origin: 16px 11px; transform: none; transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1); }\n.ch-ft.lk:not(.is-locked) .ch-tm__icon .lk__sh { transform: translateY(-3px) rotate(-28deg); transition: transform 650ms cubic-bezier(.3, 1.6, .5, 1); }\n.ch-ft.lk .ch-tm__icon .lk__kh { transform-box: view-box; transform-origin: 12px 16px; transition: transform 500ms var(--ease-out); }\n.ch-ft.lk:not(.is-locked) .ch-tm__icon .lk__kh { transform: rotate(90deg); }\n.ch-ft.lk.is-locked .ch-tm__icon { animation: lk-pop 520ms var(--ease-out); }\n@keyframes lk-pop { 0% { transform: scale(1); } 40% { transform: scale(1.12); } 100% { transform: scale(1); } }\n/* a soft ripple from the icon when it locks */\n.ch-ft.lk.is-locked .lk__ring { animation: lk-ripple 700ms var(--ease-out); }\n@keyframes lk-ripple { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--c) 55%, transparent); } 100% { box-shadow: 0 0 0 16px transparent; } }\n.ch-ft.lk[data-state=\"attention\"] .lk__art { animation: lk-jam 1.6s ease-in-out infinite; }\n@keyframes lk-jam { 0%, 80%, 100% { transform: none; } 84% { transform: translateX(-2px); } 88% { transform: translateX(2px); } 92% { transform: translateX(-1px); } }\n.ch-ft.lk[data-state=\"unavailable\"] .lk__art { opacity: .08; filter: grayscale(1); }\n@media (prefers-reduced-motion: reduce) { .lk__art, .lk__art * { animation: none !important; } }\n\n/* AC card: same skeleton as the timer. The material is air in the mode's colour:\n   cool falls from the top, heat rises from the bottom, dry drifts sideways, fan only breezes. --pw = how hard it works. */\n.ch-ft.ac { --c: #3d8bff; --pw: 0; touch-action: pan-y; user-select: none; -webkit-user-select: none; background: var(--surface-off); transition: background 900ms var(--ease-out); }\n.ch-ft.ac.is-on { background: color-mix(in srgb, var(--surface) 86%, var(--c)); }\n[data-theme=\"dark\"] .ch-ft.ac.is-on { background: color-mix(in srgb, var(--surface) 88%, var(--c)); }\n.ac__haze { position: absolute; left: 0; right: 0; top: 0; height: 70%; pointer-events: none; opacity: 0; transition: opacity 1.2s var(--ease-out), top 1.2s var(--ease-out);\n  background: linear-gradient(180deg, color-mix(in srgb, var(--c) 24%, transparent), transparent); }\n.ch-ft.ac.is-on .ac__haze { opacity: calc(.35 + var(--pw) * .65); animation: ac-breathe 5s ease-in-out infinite; }\n.ch-ft.ac[data-mode=\"heat\"] .ac__haze { top: 30%; background: linear-gradient(0deg, color-mix(in srgb, var(--c) 24%, transparent), transparent); }\n@keyframes ac-breathe { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.12); } }\n.ac__haze { transform-origin: top; } .ch-ft.ac[data-mode=\"heat\"] .ac__haze { transform-origin: bottom; }\n.ac__wind { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; fill: none; stroke: color-mix(in srgb, var(--c) 60%, transparent); stroke-width: 1.4; stroke-linecap: round; vector-effect: non-scaling-stroke; opacity: 0; transition: opacity 1.2s var(--ease-out); }\n.ac__wind path { stroke-dasharray: 26 60; vector-effect: non-scaling-stroke; animation: ac-flow calc(7s - var(--pw) * 3s) linear infinite; }\n.ac__wind path:nth-child(2) { animation-delay: -2.4s; } .ac__wind path:nth-child(3) { animation-delay: -4.6s; }\n@keyframes ac-flow { from { stroke-dashoffset: 86; } to { stroke-dashoffset: -86; } }\n.ch-ft.ac.is-on .ac__wind { opacity: calc(.25 + var(--pw) * .5); }\n/* cool: the air drifts down; heat: up; dry and fan: sideways */\n.ch-ft.ac[data-mode=\"cool\"] .ac__wind { transform: rotate(8deg) scale(1.2); }\n.ch-ft.ac[data-mode=\"heat\"] .ac__wind { transform: rotate(-8deg) scale(1.2) scaleX(-1); }\n[data-theme=\"dark\"] .ch-ft.ac .ac__wind { stroke: color-mix(in srgb, var(--c) 70%, transparent); }\n/* the icon: a fan that spins with the work it is doing */\n.ch-ft.ac .ch-tm__icon { background: var(--surface) !important; color: var(--muted) !important; transition: color 800ms var(--ease-out); }\n.ch-ft.ac.is-on .ch-tm__icon { color: color-mix(in srgb, var(--c) 80%, var(--ink)) !important; }\n.ch-ft.ac .ch-tm__icon svg { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\n.ac__fan { transform-box: view-box; transform-origin: 12px 12px; }\n.ch-ft.ac.is-on .ac__fan { animation: ac-spin calc(3.2s - var(--pw) * 2s) linear infinite; }\n@keyframes ac-spin { to { transform: rotate(360deg); } }\n.ch-ft.ac .ch-tm__val b { transition: color 600ms var(--ease-out); }\n.ch-ft.ac:not(.is-on) .ch-tm__val b { color: var(--muted); }\n/* controls: modes use the timer's preset pills; \u2212/+ use its action row */\n.ch-ft.ac .ac__m button { min-width: 0; background: var(--surface); }\n.ch-ft.ac .ac__m button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-ft.ac .ac__t .ch-btn { font-size: 20px; font-weight: 500; line-height: 1; }\n.ch-ft.ac .ac__t .ch-btn:disabled { opacity: .4; cursor: default; }\n.ch-ft.ac .ch-tm__act [data-plus] { display: block; }\n.ch-ft.ac.is-drag, .ch-ft.ac.is-drag * { transition: none !important; }\n.ch-ft.ac[data-state=\"unavailable\"] { background: var(--surface-off); }\n.ch-ft.ac[data-state=\"unavailable\"] .ac__wind, .ch-ft.ac[data-state=\"unavailable\"] .ac__haze { opacity: 0; }\n.ch-ft.ac[data-state=\"unavailable\"] .ac__fan { animation-play-state: paused; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.ac *, .ch-ft.ac { animation: none !important; } }\n\n/* Value roll (light %, AC \u00b0, lock word): out 170 ms, in 260 ms, no in-between numbers */\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val { transition: opacity 260ms var(--ease-out), transform 260ms var(--ease-out), filter 260ms var(--ease-out); }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-out-up { opacity: 0; transform: translateY(-28%); transition-duration: 170ms; transition-timing-function: ease-in; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-out-down { opacity: 0; transform: translateY(28%); transition-duration: 170ms; transition-timing-function: ease-in; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-out { opacity: 0; transform: scale(.96); filter: blur(2px); transition-duration: 170ms; transition-timing-function: ease-in; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-in-up { opacity: 0; transform: translateY(28%); transition: none; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-in-down { opacity: 0; transform: translateY(-28%); transition: none; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-in { opacity: 0; transform: scale(1.04); filter: blur(2px); transition: none; }\n\n\n/* No iPhone long-press menu, magnifier or text selection on cards and sheets: the long press is ours. */\n.ch-ft, .ch-ft *, .lx-sheet, .lx-sheet * { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }\n.ch-ft img, .ch-ft svg { -webkit-user-drag: none; }\n\n/* AC sheet: the light's panel, in the mode's colour */\n.ac-sheet .lx__bulb svg { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\n.ac-sheet.is-on .lx__bulb { color: #fff !important; background: var(--c) !important; box-shadow: 0 0 18px color-mix(in srgb, var(--c) 55%, transparent); }\n.ac-sheet.is-on .ac__fan { transform-box: view-box; transform-origin: 12px 12px; animation: ac-spin 2.4s linear infinite; }\n.ac-sheet .lx-sheet__h > div { flex: 1; min-width: 0; }\n.ac-sheet__pw { border: 0; font: inherit; font-size: 13px; font-weight: 600; min-height: 36px; padding: 0 14px; border-radius: var(--radius-pill); cursor: pointer; background: var(--surface-sunk); color: var(--ink); white-space: nowrap; }\n.ac-sheet__pw[aria-pressed=\"false\"] { background: var(--accent); color: var(--on-accent); }\n.ac-sheet .lx__vs b { color: #fff; text-shadow: 0 1px 2px rgb(0 0 0 / .2); }\n.ac-sheet:not(.is-on) .lx__vs b { color: var(--muted); text-shadow: none; }\n.ac-sheet .lx__vs i { background: linear-gradient(0deg, var(--c), color-mix(in srgb, var(--c) 55%, #fff)); }\n.ac-sheet .lx-sheet__moods button { color: #10202a; }\n.ac-sheet .lx-sheet__row button { background: var(--surface-sunk); color: var(--ink); }\n.ac-sheet .lx-sheet__row button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); box-shadow: none; }\n.ac-sheet .lx-sheet__moods { margin-bottom: 14px; } .ac-sheet .lx-sheet__row { margin-bottom: 14px; }\n@media (max-height: 760px) { .ac-sheet .lx-sheet__moods button { height: 50px; } .ac-sheet .lx-sheet .lx__vs, .ac-sheet .lx__vs { height: 230px; } }\n\n/* ---------- Long-press sheets v3: ruler + rolling number (shared by light and AC) ---------- */\n.lx-sheet.rs .lx-sheet__h > div { flex: 1; min-width: 0; } .lx-sheet.rs .lx-sheet__h > div > span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.rs__pw { width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center; background: var(--surface-sunk); color: var(--ink); flex: none; transition: background 300ms, color 300ms; }\n.rs__pw svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }\n.lx-sheet.rs:not(.is-on) .rs__pw { background: var(--accent); color: var(--on-accent); }\n.rs__big { text-align: center; margin-top: 10px; }\n.rs__wheel { position: relative; height: 84px; overflow: hidden; -webkit-mask: linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent); mask: linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent); }\n.rs__wl { will-change: transform; transition: opacity 300ms ease; }\n.rs__wl span { display: block; height: 84px; line-height: 84px; font-size: 76px; font-weight: 700; letter-spacing: -3px; font-variant-numeric: tabular-nums; text-align: center; transform-origin: 50% 50%; }\n.rs__wtxt { position: absolute; inset: 0; display: grid; place-items: center; font-size: 76px; font-weight: 700; letter-spacing: -3px; color: var(--muted); opacity: 0; transition: opacity 300ms ease; }\n.rs__wheel.txt .rs__wl { opacity: 0; } .rs__wheel.txt .rs__wtxt { opacity: 1; }\n.rs__sub { font-size: 13px; color: var(--muted); margin-top: 4px; min-height: 18px; }\n.rs__ruler { position: relative; height: 78px; margin: 10px -20px 0; overflow: hidden; touch-action: none; cursor: grab; transition: opacity 400ms; -webkit-mask: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); mask: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); }\n.rs__ruler.drag { cursor: grabbing; }\n.rs__tape { position: absolute; top: 10px; left: 0; height: 60px; will-change: transform; }\n.rs__t { position: absolute; top: 0; width: 0; height: 100%; --k: 0; }\n.rs__t::before { content: \"\"; position: absolute; left: -.75px; top: calc(4px - var(--k) * 4px); width: 1.5px; border-radius: 1px; height: calc(10px + var(--k) * 8px); background: color-mix(in srgb, var(--ink) calc(18% + var(--k) * 40%), transparent); }\n.rs__t.h::before { height: calc(14px + var(--k) * 10px); background: color-mix(in srgb, var(--ink) calc(26% + var(--k) * 44%), transparent); }\n.rs__t.m::before { width: 2px; left: -1px; height: calc(20px + var(--k) * 12px); background: color-mix(in srgb, var(--ink) calc(45% + var(--k) * 45%), transparent); }\n.rs__t em { position: absolute; top: 38px; left: 0; transform: translateX(-50%) scale(calc(1 + var(--k) * .22)); font-style: normal; font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; color: color-mix(in srgb, var(--ink) calc(40% + var(--k) * 60%), transparent); padding: 4px 6px; cursor: pointer; }\n.rs__needle { position: absolute; left: 50%; top: 4px; width: 3px; height: 38px; margin-left: -1.5px; border-radius: 2px; background: var(--nc, var(--c)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--surface) 90%, transparent), 0 0 14px color-mix(in srgb, var(--c) 70%, transparent); transition: background 600ms; transform-origin: 50% 0; }\n.rs__needle::after { content: \"\"; position: absolute; left: 50%; top: -5px; width: 9px; height: 9px; margin-left: -4.5px; border-radius: 50%; background: var(--nc, var(--c)); transition: background 600ms; }\n.rs__needle.tk { animation: rs-tk 140ms ease-out; } @keyframes rs-tk { 40% { transform: scaleY(1.12); } }\n.lx-sheet.rs:not(.is-on) .rs__ruler, .lx-sheet.rs.rs--fixed .rs__ruler { opacity: .4; pointer-events: none; }\n.lx-sheet.rs .lx-sheet__sec { margin: 16px 0 8px; }\n.rs__tiles { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; }\n.rs__tile { border: 0; font: inherit; display: grid; justify-items: center; gap: 6px; padding: 12px 4px 10px; border-radius: var(--radius-sm); background: var(--surface-sunk); color: var(--ink-2); cursor: pointer; font-size: 12px; font-weight: 600; transition: background 400ms, color 400ms, transform 200ms, box-shadow 400ms; }\n.rs__tile[aria-pressed=\"true\"] { background: var(--mc); color: #fff; box-shadow: 0 6px 16px -6px var(--mc); }\n.rs__tile:active { transform: scale(.96); }\n.rs__ti { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\n.rs__tone i { width: 22px; height: 22px; border-radius: 50%; background: var(--mc); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .08); }\n.rs__tone[aria-pressed=\"true\"] { background: var(--ink); color: var(--surface); box-shadow: none; }\n.rs__sws { display: flex; justify-content: space-between; gap: 6px; padding: 2px 2px 4px; }\n.rs__sws button { width: 40px; height: 40px; border-radius: 50%; border: 0; background: var(--mc); cursor: pointer; box-shadow: 0 0 0 0 var(--surface), 0 0 0 0 var(--ink); transition: box-shadow 260ms, transform 200ms; }\n.rs__sws button[aria-pressed=\"true\"] { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); transform: scale(1.04); }\n.rs__sws button:active { transform: scale(.92); }\n.rs__sw { display: none; margin: 22px auto 6px; width: 132px; height: 200px; border: 0; border-radius: var(--radius-lg); background: var(--surface-sunk); position: relative; cursor: pointer; transition: background 400ms; }\n.rs__sw[aria-pressed=\"true\"] { background: color-mix(in srgb, var(--c) 40%, var(--surface-sunk)); }\n.rs__sw span { position: absolute; left: 10px; right: 10px; height: 86px; bottom: 10px; border-radius: calc(var(--radius-lg) - 10px); background: var(--surface); box-shadow: 0 6px 18px -6px rgb(0 0 0 / .25); transition: transform 420ms cubic-bezier(.3, 1.4, .5, 1); }\n.rs__sw[aria-pressed=\"true\"] span { transform: translateY(-94px); }\n.lx-sheet.rs.no-dim .rs__dim { display: none; } .lx-sheet.rs.no-dim .rs__sw { display: block; }\n.lx-sheet.rs.no-temp .rs__temp, .lx-sheet.rs.no-col .rs__col { display: none; }\n.lx-sheet.rs:not(.ac-sheet) { --nc: color-mix(in srgb, var(--c) 70%, var(--ink)); }\n.ac-sheet.rs.is-on .ac__bulb { background: var(--c); color: #fff; box-shadow: 0 0 18px color-mix(in srgb, var(--c) 50%, transparent); }\n@media (prefers-reduced-motion: reduce) { .rs__needle.tk { animation: none; } }\n\n/* sheet polish v3.1 */\n.rs__wl span small, .rs__wtxt small { font-size: .5em; font-weight: 600; letter-spacing: 0; margin-left: 2px; vertical-align: .62em; color: var(--ink-2); }\n.lx-sheet.rs:not(.ac-sheet) { --nc: var(--ink); }\n.lx-sheet.rs:not(.ac-sheet) .rs__needle { box-shadow: 0 0 0 3px color-mix(in srgb, var(--surface) 90%, transparent); }\n.lx-sheet.rs:not(.ac-sheet) .rs__needle::after { background: var(--c); box-shadow: 0 0 0 2px var(--surface), 0 0 0 3px color-mix(in srgb, var(--ink) 20%, transparent), 0 0 12px var(--c); width: 11px; height: 11px; margin-left: -5.5px; top: -6px; }\n.rs__sws { display: flex; align-items: flex-start; justify-content: space-between; gap: 0; padding: 0; }\n.rs__sws button { width: auto; height: auto; border-radius: 0; background: none; box-shadow: none; display: grid; justify-items: center; gap: 6px; padding: 0; border: 0; font: inherit; cursor: pointer; transform: none; }\n.rs__sws button i { width: 34px; height: 34px; border-radius: 50%; background: var(--mc); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .07), 0 0 0 0 var(--surface), 0 0 0 0 var(--ink); transition: box-shadow 260ms var(--ease-out), transform 260ms var(--ease-out); }\n.rs__sws button span { font-size: 10.5px; font-weight: 500; color: var(--muted); transition: color 260ms; }\n.rs__sws button[aria-pressed=\"true\"] { box-shadow: none; transform: none; }\n.rs__sws button[aria-pressed=\"true\"] i { box-shadow: inset 0 0 0 1px rgb(0 0 0 / .07), 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }\n.rs__sws button[aria-pressed=\"true\"] span { color: var(--ink); font-weight: 600; }\n.rs__sws button:active i { transform: scale(.9); }\n.rs__sep { width: 1px; align-self: stretch; margin: 4px 0 20px; background: color-mix(in srgb, var(--ink) 12%, transparent); }\n.lx-sheet.rs.no-temp .rs__temp, .lx-sheet.rs.no-col .rs__hue { display: none; }\n.lx-sheet.rs.no-temp.no-col .rs__col { display: none; }\n.lx-sheet.rs.no-col .rs__sws, .lx-sheet.rs.no-temp .rs__sws { justify-content: flex-start; gap: 22px; }\n.lx-sheet.rs .lx-sheet__p { padding-bottom: calc(18px + env(safe-area-inset-bottom)); }\n/* press-and-hold feedback on cards */\n.ch-ft { transform: translateZ(0); transition: background var(--duration-state) var(--ease-out), transform 300ms cubic-bezier(.3, 1.4, .5, 1); }\n.ch-ft::before { content: \"\"; position: absolute; left: var(--px, 50%); top: var(--py, 50%); width: 260%; aspect-ratio: 1; border-radius: 50%; pointer-events: none; z-index: 0; translate: -50% -50%; scale: 0; opacity: 0; background: radial-gradient(closest-side, color-mix(in srgb, var(--ink) 10%, transparent), color-mix(in srgb, var(--ink) 4%, transparent) 70%, transparent); transition: scale 250ms ease-out, opacity 250ms ease-out; }\n.ch-ft.is-pressing { transform: scale(.955); transition: background var(--duration-state) var(--ease-out), transform 470ms cubic-bezier(.4, 0, .2, 1); }\n.ch-ft.is-pressing::before { scale: 1; opacity: 1; transition: scale 470ms cubic-bezier(.4, 0, .2, 1), opacity 120ms ease-out; }\n.ch-ft.is-held { animation: ch-held 420ms cubic-bezier(.3, 1.5, .5, 1); }\n@keyframes ch-held { 0% { transform: scale(.955); } 55% { transform: scale(1.03); } 100% { transform: scale(1); } }\n@media (prefers-reduced-motion: reduce) { .ch-ft.is-pressing { transform: none; } .ch-ft.is-held { animation: none; } }\n\n/* One radius system (strict): cards --radius-tile 22 \u00b7 sheets and boards --radius-lg 28 \u00b7 blocks inside them --radius-sm 14 \u00b7 pills and round buttons fully round.\n   clip-path makes iOS Safari clip the corners even while something inside is animating (overflow:hidden alone can leak square corners there). */\n.ch-ft, .ch-tile, .ch-card, .ch-room, .ch-alert { clip-path: inset(0 round var(--radius-tile)); }\n.ch-tv .ch-card { clip-path: inset(0 round var(--radius-lg)); }\n\n/* ---------- Humidifier card: AC skeleton, mist material ---------- */\n.ch-ft.hm { --c: #22a9d4; }\n.hm__mist { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 1.2s var(--ease-out); }\n.ch-ft.hm.is-on .hm__mist { opacity: calc(.35 + var(--pw) * .65); }\n.hm__mist::before { content: \"\"; position: absolute; left: 0; right: 0; bottom: 0; height: 60%; background: linear-gradient(0deg, color-mix(in srgb, var(--c) 22%, transparent), transparent); animation: ac-breathe 6s ease-in-out infinite; transform-origin: bottom; }\n.hm__mist i { position: absolute; bottom: -24%; width: 34%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 30%, #fff 20%), transparent); filter: blur(6px); opacity: 0;\n  animation: hm-rise calc(9s - var(--pw) * 4.5s) linear infinite; }\n.hm__mist i:nth-child(1) { left: 6%; animation-delay: 0s; } .hm__mist i:nth-child(2) { left: 30%; width: 26%; animation-delay: -1.8s; } .hm__mist i:nth-child(3) { left: 52%; width: 40%; animation-delay: -3.6s; }\n.hm__mist i:nth-child(4) { left: 72%; width: 24%; animation-delay: -5.4s; } .hm__mist i:nth-child(5) { left: 18%; width: 30%; animation-delay: -7.2s; }\n@keyframes hm-rise { 0% { transform: translate3d(0, 0, 0) scale(.6); opacity: 0; } 20% { opacity: .9; } 70% { opacity: .5; } 100% { transform: translate3d(8%, -230%, 0) scale(1.35); opacity: 0; } }\n[data-theme=\"dark\"] .hm__mist i { background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 45%, transparent), transparent); }\n.ch-ft.hm.is-on .hm__w { animation: hm-wave 2.6s ease-in-out infinite; transform-box: view-box; transform-origin: 12px 14.6px; }\n@keyframes hm-wave { 50% { transform: translateY(-1px) scaleX(1.12); } }\n.ch-ft.hm[data-state=\"unavailable\"] .hm__mist { opacity: 0; }\n.ch-ft.hm[data-state=\"attention\"] .hm__mist i { animation-play-state: paused; }\n@media (prefers-reduced-motion: reduce) { .hm__mist i, .hm__mist::before { animation: none !important; } }\n.ch-ft:is(.hm) .ch-tm__val.nv-in { filter: blur(2px); }\n.hm-sheet.is-on .lx__bulb svg path:first-child { fill: color-mix(in srgb, #fff 25%, transparent); }\n.ch-ft.hm.is-dry .hm__mist { opacity: 0; } .ch-ft.hm.is-dry .hm__w { animation: none; }\n/* three modes: always one row of three, never a lonely third pill */\n.ch-ft.hm .ch-tm__presets.ac__m { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n@container (max-width: 205px) { .ch-ft.hm .ac__m button { padding-inline: 0; font-size: 12px; letter-spacing: -.1px; } }\n@container (max-width: 149px) { .ch-ft.hm .ch-tm__presets.ac__m { display: none; } } /* 2 wide: \u2212/+ only; mode lives in the hold sheet */\n.ch-ft.hm.is-dry { background: var(--surface-off); } .ch-ft.hm.is-dry .ch-tm__icon { color: var(--warn) !important; }\n\n/* ---------- Robot vacuum card: AC skeleton, path material ---------- */\n.ch-ft.vc { --c: #8b6cf0; --vp: 0; --bx: 8%; --by: 86.6%; touch-action: manipulation; }\n.ch-ft.vc[data-mode=\"docked\"] { background: var(--surface-off); }\n.vc__fx { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }\n.vc__brush { --bs: max(130px, 115cqmin); position: absolute; right: calc(var(--bs) * -.36); bottom: calc(var(--bs) * -.36); width: var(--bs); height: var(--bs); opacity: 0; transform: scale(.6); transition: opacity 700ms var(--ease-out), transform 900ms cubic-bezier(.2, .8, .2, 1); }\n.ch-ft.vc.is-on .vc__brush { opacity: 1; transform: scale(1); }\n.vc__spin { display: block; width: 100%; height: 100%; }\n.vc__brush svg { display: block; width: 100%; height: 100%; fill: none; stroke: color-mix(in srgb, var(--c) 45%, transparent); stroke-width: 2.4; stroke-linecap: round; }\n.vc__dust i { position: absolute; width: max(3px, 1.6cqmin); height: max(3px, 1.6cqmin); border-radius: 50%; background: color-mix(in srgb, var(--c) 55%, var(--ink)); opacity: 0; }\n.ch-ft.vc[data-mode=\"cleaning\"]:not([data-state=\"unavailable\"], [data-state=\"noresp\"]) .vc__dust i { animation: vc-dust 2.4s cubic-bezier(.5, 0, .9, .4) infinite; }\n@keyframes vc-dust { 0% { opacity: 0; transform: translate(0, 0) scale(1); } 15% { opacity: .9; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.3); } }\n.ch-ft.vc[data-mode=\"stuck\"] .vc__brush { animation: vc-stuck 1.6s ease-in-out infinite; }\n@keyframes vc-stuck { 0%, 100% { translate: 0 0; } 20% { translate: -2px 0; } 40% { translate: 2px 0; } 60% { translate: -1px 0; } }\n.ch-ft.vc[data-state=\"unavailable\"] .vc__fx { opacity: 0; }\n.ch-ft.vc .vc__eye { fill: currentColor; stroke: none; }\n.ch-ft.vc.is-on .ch-tm__icon { color: color-mix(in srgb, var(--c) 80%, var(--ink)) !important; }\n.ch-ft.vc[data-mode=\"docked\"] .ch-tm__icon { color: var(--muted) !important; }\n.ch-ft.vc .ch-tm__icon { position: relative; }\n.ch-ft.vc .ch-tm__val b { color: var(--ink); }\n.ch-ft.vc[data-mode=\"docked\"] .ch-tm__val b { color: var(--ink-2); }\n.ch-ft.vc[data-mode=\"stuck\"] .ch-tm__val b { color: color-mix(in srgb, var(--c) 70%, var(--ink)); }\n.ch-ft.vc .vc__a .ch-btn { font-size: 14px; }\n.ch-ft.vc .vc__a .ch-btn:disabled { opacity: .4; cursor: default; }\n.ch-ft.vc .ch-tm__presets.vc__r { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n@container (max-width: 205px) { .ch-ft.vc .ch-tm__presets.vc__r { display: none; } } /* rooms need room: 4+ wide, else the hold sheet */\n@container (max-width: 149px) { .ch-ft.vc .ch-tm__presets.vc__r { display: none; } }\n@media (prefers-reduced-motion: reduce) { .ch-ft.vc *, .ch-ft.vc *::after { animation: none !important; transition-duration: 0ms !important; } }\n.ch-ft.vc .ch-tm__val b { font-size: min(var(--bs), 16cqw); letter-spacing: -.02em; }\n/* vacuum sheet */\n.vc-sheet__bat { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: 13px; color: var(--muted); }\n.vc-sheet__bat i { flex: 1; height: 6px; border-radius: var(--radius-pill); background: linear-gradient(90deg, var(--c) calc(var(--bat) * 100%), var(--surface-sunk) 0); transition: background 600ms; }\n.vc-sheet__rooms { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n.vc-sheet__room { justify-items: start; text-align: left; padding: 12px; gap: 2px; }\n.vc-sheet__room b { font-size: 13px; } .vc-sheet__room small { font-size: 11px; font-weight: 500; opacity: .7; }\n.vc-sheet__room:disabled { opacity: .5; cursor: default; }\n.vc-sheet__lv { display: flex; align-items: flex-end; gap: 2px; height: 16px; }\n.vc-sheet__lv i { width: 4px; border-radius: 2px; background: currentColor; opacity: .3; } .vc-sheet__lv i.on { opacity: 1; }\n.vc-sheet__lv i:nth-child(1) { height: 5px; } .vc-sheet__lv i:nth-child(2) { height: 8px; } .vc-sheet__lv i:nth-child(3) { height: 12px; } .vc-sheet__lv i:nth-child(4) { height: 16px; }\n.vc-parts { display: flex; flex-direction: column; gap: 8px; }\n.vc-part { display: grid; gap: 8px; padding: 12px 14px; border-radius: var(--radius-sm); background: var(--surface-sunk); }\n.vc-part__t { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 13px; }\n.vc-part__t b { font-weight: 600; } .vc-part__t span { color: var(--muted); font-variant-numeric: tabular-nums; }\n.vc-part i { height: 5px; border-radius: var(--radius-pill); background: linear-gradient(90deg, var(--c) calc(var(--p) * 100%), color-mix(in srgb, var(--muted) 18%, transparent) 0); }\n.vc-part.is-worn .vc-part__t span { color: var(--warn); font-weight: 600; }\n.vc-part.is-worn i { background: linear-gradient(90deg, var(--warn) calc(var(--p) * 100%), color-mix(in srgb, var(--muted) 18%, transparent) 0); }\n.vc-part__reset { justify-self: start; border: 0; border-radius: var(--radius-pill); padding: 8px 14px; font: inherit; font-size: 13px; font-weight: 600; background: var(--ink); color: var(--surface); cursor: pointer; }\n.vc-part__reset:active { transform: scale(.97); }\n.vc-sheet__go { display: flex; gap: 8px; margin-top: 18px; }\n.vc-sheet__main { flex: 1; min-height: 52px; border: 0; border-radius: var(--radius-pill); background: var(--accent); color: var(--on-accent); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; transition: transform 200ms; }\n.vc-sheet__home { min-height: 52px; padding: 0 18px; border: 0; border-radius: var(--radius-pill); background: var(--surface-sunk); color: var(--ink); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }\n.vc-sheet__main:active, .vc-sheet__home:active { transform: scale(.97); }\n.vc-sheet .vc__eye { fill: currentColor; stroke: none; }\n.ch-ft.vc .vc__a .ch-btn.ch-btn--primary { background: var(--accent); color: var(--on-accent); }\n@container (max-width: 149px) { .ch-ft.vc .vc__a [data-vdock] { display: none; } }\n\n/* ---------- Pet feeder card: AC skeleton, kibble material ---------- */\n.ch-ft.fd { --c: #e8964a; }\n.ch-ft.fd.is-on { background: color-mix(in srgb, var(--surface) 90%, var(--c)); }\n[data-theme=\"dark\"] .ch-ft.fd.is-on { background: color-mix(in srgb, var(--surface) 90%, var(--c)); }\n.ch-ft.fd.is-empty { background: var(--surface-off); } .ch-ft.fd.is-empty .ch-tm__icon { color: var(--warn) !important; }\n.ch-ft.fd .ch-tm__icon svg circle { fill: currentColor; stroke: none; }\n.fd__fx { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }\n.fd__fx { --ink-c: color-mix(in srgb, var(--c) 55%, #5a3410); --w: max(54px, 40cqmin); }\n[data-theme=\"dark\"] .fd__fx { --ink-c: color-mix(in srgb, var(--c) 85%, #000); }\n.fd__kib { position: absolute; right: calc(var(--w) * .5 + 4cqmin); top: calc(50% + var(--w) * .2); width: 0; height: 0; }\n.fd__kib i { position: absolute; left: var(--x); top: var(--y); width: max(6px, 3.4cqmin); aspect-ratio: 1.3; margin: calc(max(6px, 3.4cqmin) / -2); border-radius: 45%; background: var(--ink-c); opacity: 0; transform: rotate(var(--r)); }\n.fd__kib i:nth-child(3n) { background: color-mix(in srgb, var(--ink-c) 80%, #fff); }\n.ch-ft.fd.is-feeding .fd__kib i { animation: fd-kb 5.2s both; }\n@keyframes fd-kb { 0% { opacity: 0; transform: translateY(-70cqh) rotate(0); } 9% { opacity: 1; transform: translateY(0) rotate(var(--r)); } 11% { transform: translateY(-3px) rotate(var(--r)); } 13% { transform: translateY(0) rotate(var(--r)); } 82% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--r)); } }\n.fd__cat { position: absolute; right: 0; top: calc(50% - var(--w) * .45); width: var(--w); height: calc(var(--w) * .9); transform: translateX(105%); color: var(--ink-c); }\n.fd__cat svg { width: 100%; height: 100%; overflow: visible; transform: rotate(-90deg); }\n.fd__head { fill: color-mix(in srgb, var(--c) 34%, transparent); }\n.fd__ear { transform-box: fill-box; transform-origin: 0% 100%; }\n.fd__eye { fill: var(--ink-c); transform-box: fill-box; transform-origin: center; }\n.fd__nose { fill: none; stroke: var(--ink-c); stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; opacity: .7; }\n.ch-ft.fd.is-feeding .fd__cat { animation: fd-peek 5.2s cubic-bezier(.3, 1.3, .5, 1) both; }\n@keyframes fd-peek { 0%, 16% { transform: translateX(105%); } 30% { transform: translateX(42%); } 84% { transform: translateX(42%); } 100% { transform: translateX(105%); } }\n.ch-ft.fd.is-feeding .fd__eye { animation: fd-blink 5.2s both; }\n@keyframes fd-blink { 0%, 46%, 51%, 100% { transform: none; } 48.5% { transform: scaleY(.1); } }\n.ch-ft.fd.is-feeding .fd__ear { animation: fd-ear 5.2s both; }\n@keyframes fd-ear { 0%, 60%, 70%, 100% { transform: none; } 65% { transform: rotate(14deg); } }\n.ch-ft.fd.is-feeding .ch-tm__icon svg { animation: fd-shake .5s ease-in-out 3; transform-origin: 50% 70%; }\n@keyframes fd-shake { 25% { transform: rotate(-6deg); } 75% { transform: rotate(6deg); } }\n.ch-ft.fd .ch-tm__presets.fd__m { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n.ch-ft.fd .fd__m button { font-variant-numeric: tabular-nums; position: relative; }\n.ch-ft.fd .fd__m button.is-done { color: var(--muted); }\n.ch-ft.fd .fd__m button.is-done::after { content: \"\"; display: inline-block; width: .35em; height: .65em; margin-left: .4em; border: solid currentColor; border-width: 0 2px 2px 0; transform: translateY(-.1em) rotate(45deg); }\n.ch-ft.fd .fd__m button.is-skip { text-decoration: line-through; color: var(--muted); }\n@container (max-width: 205px) { .ch-ft.fd .ch-tm__presets.fd__m { display: none; } }\n@container (max-width: 149px) { .ch-ft.fd .ch-tm__presets.fd__m { display: none; } .ch-ft.fd .fd__a [data-fskip] { display: none; } }\n.ch-ft.fd .fd__a .ch-btn.ch-btn--primary { background: var(--accent); color: var(--on-accent); }\n.ch-ft.fd .fd__a .ch-btn:disabled { opacity: .4; cursor: default; }\n.ch-ft.fd.is-nudge { animation: fd-nudge 380ms ease-in-out; } @keyframes fd-nudge { 30% { transform: translateX(-3px); } 60% { transform: translateX(3px); } }\n.ch-ft.fd[data-state=\"unavailable\"] .fd__fx { opacity: .4; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.fd *, .ch-ft.fd { animation: none !important; } }\n/* feeder sheet */\n.fd-sheet .lx__bulb svg circle { fill: currentColor; stroke: none; }\n.fd-sheet .rs__wl span small, .fd-sheet .rs__wtxt small { font-size: .3em; vertical-align: .9em; }\n.fd-sheet .rs__wl span { font-size: 64px; }\n.fd-sheet__go { width: 100%; margin-top: 16px; }\n.fd-sheet__go:disabled { opacity: .45; cursor: default; }\n.fd-sheet__food { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: 13px; color: var(--muted); }\n.fd-sheet__food[hidden] { display: none; }\n.fd-sheet__food.is-text i { display: none; }   /* a level like \"Normal\" isn't an amount, so no bar */\n.fd-sheet__food i { flex: 1; height: 6px; border-radius: var(--radius-pill); background: linear-gradient(90deg, var(--c) calc(var(--food) * 100%), var(--surface-sunk) 0); }\n.fd-sheet__meals { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n.fd-sheet__meal { justify-items: start; text-align: left; padding: 12px; gap: 2px; }\n.fd-sheet__meal b { font-size: 17px; font-variant-numeric: tabular-nums; } .fd-sheet__meal small { font-size: 11px; font-weight: 500; opacity: .75; }\n.fd-sheet__meal.is-skip b { text-decoration: line-through; }\n.fd-sheet__meal:disabled { opacity: .55; cursor: default; }\n.fd-sheet.rs .rs__needle { --nc: var(--ink); }\n@container (max-width: 149px) { .fd__kib { right: calc(var(--w) * .3); top: calc(50% + var(--w) * .42); } .fd__kib i { width: 5px; margin: -2.5px; } }\n\n/* ---------- Presence card: AC skeleton, home-halo material ---------- */\n.ch-ft.pr { --c: #3fae7a; }\n.ch-ft.pr.is-on { background: color-mix(in srgb, var(--surface) 91%, var(--c)); }\n.ch-ft.pr .ch-tm__icon svg circle { fill: currentColor; stroke: none; }\n.ch-ft.pr .ch-tm__big { grid-template-columns: auto auto; column-gap: max(14px, 7cqmin); }\n.ch-ft.pr .ch-tm__big > .pr__map { grid-area: 1 / 2; align-self: center; justify-self: start; }\n.pr__map { --w: clamp(36px, 30cqmin, 112px); position: relative; width: var(--w); height: var(--w); pointer-events: none; margin: calc(var(--w) * .12) calc(var(--w) * .12) 0 calc(var(--w) * .2); }\n.pr__halo { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--c) 30%, transparent) 0 45%, color-mix(in srgb, var(--c) 0%, transparent) 71%); transition: background 900ms var(--ease-out), transform 900ms var(--ease-out); animation: pr-breathe 6s ease-in-out infinite; }\n@keyframes pr-breathe { 50% { transform: scale(1.06); } }\n.pr__ring { position: absolute; inset: 14%; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--c) 45%, transparent); transition: border-color 900ms; }\n.ch-ft.pr.is-off .pr__halo { animation: none; transform: scale(.9); background: radial-gradient(circle, color-mix(in srgb, var(--ink) 6%, transparent) 0 45%, transparent 71%); }\n.ch-ft.pr.is-off .pr__ring { border-style: dashed; border-color: color-mix(in srgb, var(--ink) 20%, transparent); }\n.ch-ft.pr.is-away .pr__ring { border-color: color-mix(in srgb, var(--ink) 35%, transparent); }\n.pr__av { --s: max(15px, calc(var(--w) * .3)); --k: 1; position: absolute; left: calc(50% + var(--ax, 0) * var(--k) * var(--w) - var(--s) / 2); top: calc(50% + var(--ay, 0) * var(--k) * var(--w) - var(--s) / 2); width: var(--s); height: var(--s); border-radius: 50%;\n  display: grid; place-items: center; background: var(--pc); color: #fff; font-weight: 700; font-size: calc(var(--s) * .46); line-height: 1; box-shadow: 0 0 0 2px var(--surface), 0 4px 10px -4px var(--pc);\n  transition: left 1400ms cubic-bezier(.3, .9, .3, 1), top 1400ms cubic-bezier(.3, .9, .3, 1), opacity 700ms, filter 700ms; }\n.pr__av.is-out { opacity: .55; filter: saturate(.55); }\n.pr__av.is-coming { opacity: 1; filter: none; animation: pr-bob 1.6s ease-in-out infinite; }\n@keyframes pr-bob { 50% { translate: 0 -2px; } }\n.pr__trail { position: absolute; left: 50%; top: 50%; height: 2px; margin-top: -1px; width: calc(var(--len, 0) * var(--w)); transform-origin: 0 50%; transform: rotate(var(--ang)) translateX(calc(var(--w) * .38)); opacity: 0;\n  background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--c) 70%, var(--ink)) 0 4px, transparent 4px 8px); background-size: 8px 2px; transition: opacity 500ms, width 1400ms cubic-bezier(.3, .9, .3, 1); }\n.pr__trail.is-on { opacity: .7; animation: pr-march .7s linear infinite; }\n@keyframes pr-march { to { background-position: -8px 0; } }\n.ch-ft.pr.is-arrive .pr__ring { animation: pr-ripple 1.6s var(--ease-out); }\n.ch-ft.pr.is-arrive .pr__halo { animation: pr-glow 1.6s var(--ease-out); }\n@keyframes pr-ripple { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.7); opacity: 0; } }\n@keyframes pr-glow { 30% { transform: scale(1.18); } }\n.ch-ft.pr .ch-tm__presets.pr__p { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n.ch-ft.pr .pr__p button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 0; }\n.ch-ft.pr .pr__p button span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.ch-ft.pr .pr__p button i { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--pc); }\n.ch-ft.pr .pr__p button.is-out i { background: transparent; box-shadow: inset 0 0 0 1.5px var(--pc); }\n.ch-ft.pr .pr__p button[aria-pressed] { background: var(--surface); color: var(--ink-2); }\n@container (max-width: 205px) { .ch-ft.pr .ch-tm__presets.pr__p { display: none; } }\n@container (max-width: 149px) { .ch-ft.pr .pr__a [data-pmode=\"guests\"] { display: none; } }\n.ch-ft.pr .pr__a .ch-btn { font-size: 14px; }\n.ch-ft.pr .pr__a .ch-btn.ch-btn--primary { background: var(--accent); color: var(--on-accent); }\n.ch-ft.pr[data-state=\"unavailable\"] .pr__map { opacity: .4; }\n.ch-ft.pr[data-state=\"unavailable\"] .pr__av, .ch-ft.pr[data-state=\"unavailable\"] .pr__halo { animation: none; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.pr *, .ch-ft.pr { animation: none !important; transition-duration: 0ms !important; } }\n/* presence sheet */\n.pr-sheet .lx__bulb svg circle { fill: currentColor; stroke: none; }\n.pr-sheet__ppl { display: grid; gap: 8px; margin: 18px 0; }\n.pr-sheet__row { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: var(--radius-sm); background: var(--surface-sunk); }\n.pr-sheet__row .pr__av { position: static; --s: 40px; flex: none; transition: none; }\n.pr-sheet__row.is-out .pr__av { opacity: .6; filter: saturate(.6); }\n.pr-sheet__row > div:nth-child(2) { flex: 1; min-width: 0; }\n.pr-sheet__row b { display: block; font-size: 15px; } .pr-sheet__row span:not(.pr__av) { display: block; font-size: 13px; color: var(--ink-2); }\n.pr-sheet__r { display: grid; justify-items: end; gap: 2px; text-align: right; } .pr-sheet__r small { font-size: 11px; color: var(--muted); white-space: nowrap; }\n.pr-sheet__modes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }\n.pr-sheet__mode { justify-items: start; text-align: left; padding: 12px; gap: 2px; }\n.pr-sheet__mode b { font-size: 14px; } .pr-sheet__mode small { font-size: 11px; font-weight: 500; opacity: .75; line-height: 1.3; }\n.ch-ft.pr .pr__p em { font-style: normal; }\n@container (max-width: 269px) { .ch-ft.pr .pr__p em { display: none; } }\n@container (max-width: 149px) { .ch-ft.pr .ch-tm__val span { display: none; } }\n@container (max-height: 149px) { .ch-ft.pr .pr__av.is-out { --k: .66; } .ch-ft.pr .pr__trail { display: none; } }\n\n/* ---------- TV card: AC skeleton, ambilight material ---------- */\n.ch-ft.tv { --c: #ff4b4b; --c2: #ff9d5c; }\n.ch-ft.tv.is-on { background: color-mix(in srgb, var(--surface) 93%, var(--c)); }\n.ch-ft.tv.is-off { background: var(--surface-off); }\n.tv__fx { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }\n/* floating notes: they rise beside the volume and sway away; louder = more of them */\n.tv__nt { position: absolute; left: var(--x0); top: var(--y0); font-size: var(--s); line-height: 1; font-weight: 700; color: var(--c); opacity: 0; animation: tv-note var(--d) ease-out both; }\n@keyframes tv-note { 0% { opacity: 0; transform: translate(0, 0) scale(.6) rotate(0); } 15% { opacity: .9; } 50% { transform: translate(calc(var(--dx) * .5 + 6px), calc(var(--h) * -.5)) scale(1) rotate(8deg); } 100% { opacity: 0; transform: translate(var(--dx), calc(var(--h) * -1)) scale(1) rotate(-6deg); } }\n.tv__mute { position: absolute; right: 14%; top: 42%; font-size: max(15px, 12cqmin); line-height: 1; font-weight: 700; color: var(--muted); opacity: 0; transition: opacity 400ms; }\n.tv__mute::after { content: \"\"; position: absolute; left: -3px; right: -3px; top: 50%; height: 2px; border-radius: 2px; background: currentColor; transform: rotate(-35deg); }\n.ch-ft.tv.is-on.is-mute .tv__mute { opacity: .8; }\n.ch-ft.tv .ch-tm__icon svg rect { transition: fill 600ms; }\n.ch-ft.tv.is-on .ch-tm__icon { color: var(--c) !important; }\n.ch-ft.tv .ch-tm__presets.tv__p { display: flex; }\n/* carousels: TV apps on the card and in the sheet (the room's light row has its own rules) */\n.ch-car { display: flex; gap: var(--space-8); overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x pan-y; overscroll-behavior-x: contain; margin-inline: -14px; padding-inline: 14px; --fl: 0px; --fr: 0px;\n  -webkit-mask: linear-gradient(90deg, transparent, #000 var(--fl), #000 calc(100% - var(--fr)), transparent); mask: linear-gradient(90deg, transparent, #000 var(--fl), #000 calc(100% - var(--fr)), transparent); }\n.ch-car::-webkit-scrollbar { display: none; }\n.ch-car.more-l { --fl: 28px; } .ch-car.more-r { --fr: 28px; }\n.ch-car > button { flex: 1 1 0; min-width: 0; }\n.ch-ft.tv .tv__p[data-many] > button { flex: 0 0 calc((100% - 3 * var(--space-8)) / 3.3); }\n.tv-sheet__apps.ch-car { margin-inline: -20px; padding-inline: 20px; }\n.tv-sheet__apps[data-many] > button { flex: 0 0 calc((100% - 3 * var(--space-8)) / 4.3); }\n@container (max-width: 205px) { .ch-ft.tv .ch-tm__presets.tv__p { display: none; } }\n.ch-ft.tv .ac__t .ch-btn:disabled { opacity: .4; cursor: default; }\n.ch-ft.tv[data-state=\"unavailable\"] .tv__fx { opacity: 0; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.tv *, .ch-ft.tv { animation: none !important; } }\n/* TV sheet: ruler for volume, then a remote: round d-pad with OK, and Back, Home, Play/Pause, Mute keys */\n.tv-rm { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: center; margin: 18px 0 18px; }\n.tv-rm__pad { position: relative; width: 168px; height: 168px; border-radius: 50%; background: var(--surface-sunk); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 6%, transparent); }\n.tv-rm__d { position: absolute; width: 56px; height: 56px; border: 0; border-radius: 50%; background: transparent; color: var(--ink-2); display: grid; place-items: center; cursor: pointer; -webkit-tap-highlight-color: transparent; }\n.tv-rm__d svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }\n.tv-rm__up { left: 56px; top: 2px; } .tv-rm__down { left: 56px; bottom: 2px; } .tv-rm__left { left: 2px; top: 56px; } .tv-rm__right { right: 2px; top: 56px; }\n.tv-rm__ok { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; margin: -32px; border: 0; border-radius: 50%; background: var(--surface); color: var(--ink); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 14px -6px rgb(0 0 0 / .25), 0 0 0 1px color-mix(in srgb, var(--ink) 6%, transparent); transition: transform 160ms; }\n.tv-rm__keys { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n.tv-rm__k { border: 0; border-radius: var(--radius-sm); background: var(--surface-sunk); color: var(--ink); min-height: 72px; display: grid; place-items: center; align-content: center; gap: 4px; font: inherit; cursor: pointer; transition: transform 160ms, background 300ms; }\n.tv-rm__k svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }\n.tv-rm__k[data-stplay] svg path { fill: currentColor; }\n.tv-rm__k small { font-size: 11px; font-weight: 600; color: var(--muted); }\n.tv-rm__k[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); } .tv-rm__k[aria-pressed=\"true\"] small { color: inherit; opacity: .8; }\n.tv-rm button:active { transform: scale(.94); }\n.tv-rm button:disabled { opacity: .4; cursor: default; }\n.tv-rm__d.is-hit::before, .tv-rm__ok.is-hit::after, .tv-rm__k.is-hit::after { content: \"\"; position: absolute; inset: 0; border-radius: inherit; background: color-mix(in srgb, var(--c) 30%, transparent); animation: tv-hit 380ms ease-out both; pointer-events: none; }\n.tv-rm__k { position: relative; }\n@keyframes tv-hit { from { opacity: 1; } to { opacity: 0; } }\n@media (max-width: 360px) { .tv-rm { grid-template-columns: 1fr; justify-items: center; } .tv-rm__keys { grid-template-columns: repeat(4, 1fr); width: 100%; } }\n.tv-ic { width: 22px; height: 22px; fill: var(--ac, currentColor); display: block; transition: fill 300ms var(--ease-out), color 300ms var(--ease-out); }\n.tv-ic--mono { width: auto; height: auto; font-weight: 800; font-size: 16px; letter-spacing: -.02em; color: var(--ac, currentColor); line-height: 1; }\n.tv-ic--line { fill: none; stroke: var(--ac, currentColor); stroke-width: 2.6; }\n.tv-ic--img { object-fit: contain; border-radius: 6px; }\n.ch-ft.tv .tv__p button[aria-pressed=\"true\"] .tv-ic--line, .tv-sheet .rs__tile[aria-pressed=\"true\"] .tv-ic--line { fill: none; stroke: currentColor; }\n.tv-ic--txt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.ch-ft.tv .tv__p button { display: inline-flex; align-items: center; justify-content: center; }\n.ch-ft.tv .tv__p button[aria-pressed=\"true\"] .tv-ic, .tv-sheet .rs__tile[aria-pressed=\"true\"] .tv-ic { fill: currentColor; color: currentColor; }\n/* the sheet's apps: a dock of icons, four to a row */\n.tv-sheet__app { min-height: 58px; display: flex; align-items: center; justify-content: center; padding: 0; }\n.tv-sheet__app .tv-ic { width: 26px; height: 26px; }\n.tv-sheet__app .tv-ic--mono { font-size: 19px; }\n.tv-sheet .rs__wl span small, .tv-sheet .rs__wtxt small { font-size: .3em; vertical-align: .9em; }\n.tv-sheet .rs__wl span { font-size: 64px; }\n\n/* Room sheet: one light card per row. The list scrolls in JS (rsSwipe), so a pull down at the top can close the sheet like iOS. */\n.rm-sheet .lx-sheet__p { max-height: 90vh; display: flex; flex-direction: column; background: var(--bg); }   /* page colour, so off cards stand out like on the dashboard */\n.rm-sheet.is-on .lx__bulb { background: color-mix(in srgb, var(--c, #ffb547) 30%, var(--surface)); color: color-mix(in srgb, var(--c, #ffb547) 70%, var(--ink)); }\n.rm-sheet__grid { display: flex; flex-direction: column; gap: 8px; margin: 16px -20px 0; padding: 0 20px 4px; overflow: hidden; min-height: 0; overscroll-behavior: contain; }\n.rm-sheet__grid > div { flex: none; min-width: 0; height: 120px; border-radius: var(--radius-tile); }\n.rm-sheet__grid calm-home-card { touch-action: none; }\n", CSS_GLOBAL = "/* Calm Home UI kit \u2014 generated from tokens.json */\n.lx-sheet, .lx-sheet[data-theme=\"light\"] {\n  --bg: #eef0f3;\n  --surface: #ffffff;\n  --surface-off: #f6f7f9;\n  --surface-sunk: #e4e7eb;\n  --ink: #1c1c1e;\n  --ink-2: #2a2b30;\n  --muted: #5f6168;\n  --faint: #b0b4bb;\n  --accent: #1c1c1e;\n  --on-accent: #ffffff;\n  --nav: #1c1c1e;\n  --on-nav: #ffffff;\n  --ok: #2f9e5b;\n  --warn: #b85c00;\n  --alert: #b23a1e;\n  --alert-tint: #fde8e3;\n  --tint-amber: #fff1cc;\n  --icon-amber: #b7791f;\n  --tint-violet: #f1e6ff;\n  --icon-violet: #7c4dbd;\n  --tint-coral: #ffe4dc;\n  --icon-coral: #c2512e;\n  --tint-neutral: #e4e7eb;\n  --icon-neutral: #6b6f76;\n  --tint-blue: #dff1ff;\n  --icon-blue: #2b6cb0;\n  --tint-green: #dcf5e6;\n  --icon-green: #2f855a;\n  --tint-orange: #ffeacc;\n  --icon-orange: #b8650b;\n  --tint-indigo: #e6e9ff;\n  --icon-indigo: #4553b8;\n  --focus: #2b6cb0;\n  --scrim: rgba(17,18,20,0.45);\n  --shadow-none: none;\n  --shadow-sheet: 0 -8px 32px rgba(17,18,20,0.12);\n  --shadow-nav: 0 8px 24px rgba(17,18,20,0.18);\n}\n.lx-sheet[data-theme=\"dark\"] {\n  --bg: #111214;\n  --surface: #1c1d21;\n  --surface-off: #17181b;\n  --surface-sunk: #26282d;\n  --ink: #f2f3f5;\n  --ink-2: #d9dbe0;\n  --muted: #a3a6ad;\n  --faint: #5c5f66;\n  --accent: #f2f3f5;\n  --on-accent: #111214;\n  --nav: #2a2c31;\n  --on-nav: #f2f3f5;\n  --ok: #5fd08f;\n  --warn: #ffb35c;\n  --alert: #ff8a73;\n  --alert-tint: #3a2320;\n  --tint-amber: #3b2f16;\n  --icon-amber: #f2c46b;\n  --tint-violet: #2f2445;\n  --icon-violet: #c9a8ff;\n  --tint-coral: #40241d;\n  --icon-coral: #ff9f80;\n  --tint-neutral: #2a2c31;\n  --icon-neutral: #a3a6ad;\n  --tint-blue: #1a2c40;\n  --icon-blue: #8cc4ff;\n  --tint-green: #193326;\n  --icon-green: #7fd6a4;\n  --tint-orange: #3d2a14;\n  --icon-orange: #ffb866;\n  --tint-indigo: #23274a;\n  --icon-indigo: #a9b2ff;\n  --focus: #8cc4ff;\n  --scrim: rgba(0,0,0,0.6);\n  --shadow-sheet: 0 -8px 32px rgba(0,0,0,0.5);\n  --shadow-nav: 0 8px 24px rgba(0,0,0,0.5);\n}\n:root {\n  --space-6: 6px;\n  --space-8: 8px;\n  --space-10: 10px;\n  --space-12: 12px;\n  --space-14: 14px;\n  --space-16: 16px;\n  --space-18: 18px;\n  --space-28: 28px;\n  --space-48: 48px;\n  --radius-sm: 14px;\n  --radius-tile: 22px;\n  --radius-lg: 28px;\n  --radius-pill: 999px;\n  --size-icon-circle: 38px;\n  --size-icon-sm: 32px;\n  --size-tile-s: 64px;\n  --size-ring: 180px;\n  --size-avatar: 40px;\n  --size-tile-min: 96px;\n  --size-nav: 60px;\n  --size-tap: 44px;\n  --size-sidebar: 210px;\n  --duration-press: 150ms;\n  --duration-state: 250ms;\n  --duration-sheet: 450ms;\n  --duration-drift: 90s;\n  --ease-out: cubic-bezier(0.2, 0.9, 0.2, 1);\n  --ease-inout: ease-in-out;\n  --font-sans: Inter, system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif;\n}\n@import url(\"https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap\");\n/* Calm Home components. Every value comes from tokens.css; class prefix ch- */\n.ch-stage { padding: var(--space-16); display: flex; flex-wrap: wrap; gap: var(--space-10); align-items: flex-start; }\n:where(button, a, [tabindex]):focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }\n\n/* Icon circle */\n.ch-icon { width: var(--size-icon-circle); height: var(--size-icon-circle); border-radius: var(--radius-pill); display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--tint-neutral); color: var(--icon-neutral); transition: background var(--duration-state) var(--ease-out), color var(--duration-state) var(--ease-out); }\n.ch-icon svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }\n.ch-icon[data-hue=\"amber\"]  { background: var(--tint-amber);  color: var(--icon-amber); }\n.ch-icon[data-hue=\"violet\"] { background: var(--tint-violet); color: var(--icon-violet); }\n.ch-icon[data-hue=\"coral\"]  { background: var(--tint-coral);  color: var(--icon-coral); }\n.ch-icon[data-hue=\"blue\"]   { background: var(--tint-blue);   color: var(--icon-blue); }\n.ch-icon[data-hue=\"green\"]  { background: var(--tint-green);  color: var(--icon-green); }\n.ch-icon[data-hue=\"orange\"] { background: var(--tint-orange); color: var(--icon-orange); }\n.ch-icon[data-hue=\"indigo\"] { background: var(--tint-indigo); color: var(--icon-indigo); }\n.ch-icon--lg { width: 64px; height: 64px; }\n.ch-icon--lg svg { width: 28px; height: 28px; }\n\n/* Status chip */\n.ch-chips { display: flex; flex-wrap: wrap; gap: var(--space-8); }\n.ch-chip { background: var(--surface); color: var(--ink-2); border-radius: var(--radius-pill); padding: 7px 12px; font-size: 12px; line-height: 16px; font-weight: 500; display: inline-flex; align-items: center; gap: var(--space-6); white-space: nowrap; }\n.ch-dot { width: 8px; height: 8px; border-radius: 4px; background: var(--faint); flex: none; }\n.ch-dot--ok { background: var(--ok); } .ch-dot--warn { background: var(--warn); } .ch-dot--alert { background: var(--alert); }\n\n/* Room pills */\n.ch-pills { display: flex; gap: var(--space-8); overflow-x: auto; scrollbar-width: none; }\n.ch-pill { border: 0; font: inherit; cursor: pointer; background: var(--surface); color: var(--ink-2); border-radius: var(--radius-pill); padding: 9px 16px; min-height: 36px; font-size: 13px; line-height: 16px; font-weight: 500; white-space: nowrap; transition: background var(--duration-state) var(--ease-out), color var(--duration-state) var(--ease-out); }\n.ch-pill[aria-pressed=\"true\"], .ch-pill[aria-current=\"page\"] { background: var(--accent); color: var(--on-accent); font-weight: 600; }\n\n/* Device tile */\n.ch-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-10); }\n.ch-grid--tablet { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: var(--space-12); }\n.ch-tile { border: 0; font: inherit; text-align: left; color: var(--ink); cursor: pointer; background: var(--surface); border-radius: var(--radius-tile); padding: var(--space-14); min-height: var(--size-tile-min); box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-10); transition: transform var(--duration-press) var(--ease-out), background var(--duration-state) var(--ease-out); }\n.ch-tile:active { transform: scale(0.96); }\n.ch-tile__name { display: block; font-size: 14px; line-height: 18px; font-weight: 600; color: var(--ink); }\n.ch-tile__state { display: block; font-size: 12px; line-height: 16px; color: var(--muted); }\n.ch-tile.is-off { background: var(--surface-off); }\n.ch-tile.is-unavailable { background: var(--surface-off); cursor: default; }\n.ch-tile.is-unavailable .ch-icon { background: var(--tint-neutral); color: var(--icon-neutral); }\n.ch-tile.is-unavailable .ch-tile__state, .ch-tile.is-alert .ch-tile__state { color: var(--alert); font-weight: 500; }\n.ch-tile.is-alert { background: var(--alert-tint); }\n.ch-tile.is-warn .ch-tile__state { color: var(--warn); font-weight: 500; }\n.ch-tile.is-running .ch-icon svg { animation: ch-spin 2.4s linear infinite; }\n@keyframes ch-spin { to { transform: rotate(360deg); } }\n\n/* Slider tile (lights): drag across the tile to dim */\n.ch-slider { position: relative; overflow: hidden; touch-action: none; user-select: none; }\n.ch-slider__fill { position: absolute; inset: 0 auto 0 0; width: calc(var(--level, 0) * 1%); background: var(--fill, var(--tint-amber)); transition: width var(--duration-state) var(--ease-out); }\n.ch-slider.is-dragging .ch-slider__fill { transition: none; }\n.ch-slider > *:not(.ch-slider__fill) { position: relative; }\n\n/* Room card (tablet) */\n.ch-room { background: var(--surface); border-radius: var(--radius-tile); padding: var(--space-16); box-sizing: border-box; border: 0; font: inherit; text-align: left; color: var(--ink); cursor: pointer; }\n.ch-room.is-current { outline: 2px solid var(--accent); outline-offset: -2px; }\n.ch-room__head { display: flex; justify-content: space-between; gap: var(--space-8); font-size: 15px; font-weight: 600; }\n.ch-room__head span:last-child { font-size: 12px; font-weight: 400; color: var(--muted); }\n.ch-room__value { margin-top: var(--space-10); font-size: 30px; line-height: 36px; font-weight: 700; letter-spacing: -0.5px; }\n.ch-room__meta { font-size: 12px; color: var(--muted); }\n\n/* Card + rows + stats */\n.ch-card { background: var(--surface); border-radius: var(--radius-tile); padding: var(--space-16); box-sizing: border-box; display: flex; flex-direction: column; gap: var(--space-12); }\n.ch-card__title { display: flex; justify-content: space-between; align-items: baseline; font-size: 15px; font-weight: 600; }\n.ch-card__title small { font-size: 12px; font-weight: 400; color: var(--muted); }\n.ch-row { display: flex; justify-content: space-between; gap: var(--space-12); font-size: 14px; line-height: 20px; }\n.ch-row > :first-child { color: var(--muted); }\n.ch-row > :last-child { font-weight: 600; text-align: right; }\n.ch-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--space-10); }\n.ch-stat__label { font-size: 12px; color: var(--muted); }\n.ch-stat__value { font-size: 20px; line-height: 26px; font-weight: 600; }\n.ch-text-ok { color: var(--ok); } .ch-text-warn { color: var(--warn); } .ch-text-alert { color: var(--alert); }\n.ch-big { font-size: 24px; line-height: 30px; font-weight: 700; letter-spacing: -0.5px; }\n\n/* Alert card */\n.ch-alert { background: var(--alert-tint); border-radius: var(--radius-tile); padding: var(--space-14) var(--space-16); display: flex; align-items: center; gap: var(--space-12); }\n.ch-alert__label { font-size: 12px; font-weight: 600; color: var(--alert); }\n.ch-alert__text { font-size: 14px; font-weight: 600; color: var(--ink); }\n\n/* Buttons and segmented control */\n.ch-btn { border: 0; font: inherit; cursor: pointer; min-height: var(--size-tap); padding: 0 var(--space-16); border-radius: var(--radius-sm); font-size: 14px; font-weight: 600; background: var(--surface-sunk); color: var(--ink); transition: transform var(--duration-press) var(--ease-out); }\n.ch-btn:active { transform: scale(0.97); }\n.ch-btn--primary { background: var(--accent); color: var(--on-accent); }\n.ch-btn--round { width: 56px; height: 56px; padding: 0; border-radius: var(--radius-pill); font-size: 24px; }\n.ch-seg { display: flex; gap: 4px; background: var(--surface-sunk); border-radius: var(--radius-sm); padding: 4px; }\n.ch-seg button { flex: 1; border: 0; font: inherit; cursor: pointer; min-height: 36px; border-radius: var(--radius-pill); background: transparent; color: var(--ink-2); font-size: 13px; font-weight: 600; transition: background var(--duration-state) var(--ease-out); }\n.ch-seg button[aria-pressed=\"true\"] { background: var(--surface); color: var(--ink); }\n\n/* Header */\n.ch-header { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--space-12); }\n.ch-header__date { font-size: 13px; color: var(--muted); }\n.ch-header__title { margin: 2px 0 0; font-size: 28px; line-height: 34px; font-weight: 700; letter-spacing: -0.5px; color: var(--ink); }\n.ch-avatar { width: var(--size-avatar); height: var(--size-avatar); border-radius: var(--radius-pill); background: var(--surface-sunk); color: var(--ink-2); display: inline-flex; align-items: center; justify-content: center; font-weight: 600; flex: none; }\n\n/* Bottom nav (phone) */\n.ch-nav { background: var(--nav); border-radius: var(--radius-lg); height: var(--size-nav); display: flex; align-items: center; justify-content: space-around; box-shadow: var(--shadow-nav); }\n.ch-nav a { color: var(--on-nav); opacity: .6; text-decoration: none; font-size: 12px; font-weight: 500; padding: 12px 10px; }\n.ch-nav a[aria-current=\"page\"] { opacity: 1; font-weight: 600; }\n\n/* Side nav (tablet) */\n.ch-side { width: var(--size-sidebar); background: var(--surface-sunk); padding: var(--space-28) var(--space-14); box-sizing: border-box; display: flex; flex-direction: column; gap: 4px; }\n.ch-side__title { font-size: 20px; font-weight: 700; padding: 0 var(--space-14) var(--space-16); }\n.ch-side a { padding: 11px 14px; border-radius: var(--radius-sm); font-size: 14px; font-weight: 500; color: var(--ink-2); text-decoration: none; }\n.ch-side a[aria-current=\"page\"] { background: var(--accent); color: var(--on-accent); }\n\n/* Pop-up sheet */\n.ch-scrim { position: absolute; inset: 0; background: var(--scrim); border: 0; padding: 0; opacity: 0; pointer-events: none; transition: opacity var(--duration-sheet) var(--ease-out); }\n.ch-scrim.is-open { opacity: 1; pointer-events: auto; }\n.ch-sheet { position: absolute; left: 0; right: 0; bottom: 0; background: var(--surface); border-radius: var(--radius-lg) var(--radius-lg) 0 0; padding: var(--space-14) var(--space-18) var(--space-28); box-shadow: var(--shadow-sheet); transform: translateY(105%); transition: transform var(--duration-sheet) var(--ease-out); box-sizing: border-box; }\n.ch-sheet.is-open { transform: translateY(0); }\n.ch-sheet__handle { width: 40px; height: 5px; border-radius: 3px; background: var(--surface-sunk); margin: 0 auto var(--space-16); }\n\n/* TV ambient */\n.ch-tv { font-size: 18px; }\n.ch-tv .ch-card { border-radius: var(--radius-lg); padding: 20px 22px; }\n.ch-tv__label { font-size: 18px; line-height: 24px; font-weight: 600; color: var(--muted); }\n.ch-tv__value { font-size: 28px; line-height: 34px; font-weight: 700; }\n.ch-tv__clock { margin: 0; font-size: 104px; line-height: .95; font-weight: 700; letter-spacing: -3px; }\n.ch-drift { animation: ch-drift var(--duration-drift) var(--ease-inout) infinite; }\n@keyframes ch-drift { 0%,100% { transform: translate(0,0); } 25% { transform: translate(6px,-4px); } 50% { transform: translate(-4px,5px); } 75% { transform: translate(-6px,-3px); } }\n\n@media (prefers-reduced-motion: reduce) {\n  .ch-tile, .ch-icon, .ch-pill, .ch-btn, .ch-seg button, .ch-sheet, .ch-scrim, .ch-slider__fill { transition: none; }\n  .ch-tile.is-running .ch-icon svg, .ch-drift { animation: none; }\n}\n\n/* Tile sizes: S (half, horizontal), M (half, vertical, default), L (full width, + control row), XL (full width, hero) */\n.ch-tile--s { flex-direction: row; align-items: center; min-height: var(--size-tile-s); padding: 12px; gap: var(--space-10); }\n.ch-tile--s .ch-icon { width: var(--size-icon-sm); height: var(--size-icon-sm); }\n.ch-tile--s .ch-icon svg { width: 18px; height: 18px; }\n.ch-tile--s .ch-tile__name, .ch-tile--s .ch-tile__state { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ch-tile--s > span:last-child { min-width: 0; }\n.ch-tile--l { grid-column: span 2; }\n.ch-tile--xl { grid-column: span 2; grid-row: span 2; padding: var(--space-18); }\n.ch-grid--tablet .ch-tile--l, .ch-grid--tablet .ch-tile--xl { grid-column: span 2; }\n.ch-tile__head { display: flex; align-items: center; gap: var(--space-10); min-width: 0; }\n.ch-tile__head > span:nth-child(2) { min-width: 0; flex: 1; }\n.ch-tile__action { margin-left: auto; }\n.ch-bar { height: 8px; border-radius: var(--radius-pill); background: var(--surface-sunk); overflow: hidden; }\n.ch-bar > i { display: block; height: 100%; width: calc(var(--p, 0) * 1%); background: var(--bar, var(--icon-blue)); border-radius: inherit; transition: width var(--duration-state) var(--ease-out); }\n.ch-tile.is-off .ch-bar, .ch-tile.is-off .ch-presets button { background: var(--surface-sunk); }\n\n/* Timer */\n.ch-ring { position: relative; flex: none; display: inline-flex; align-items: center; justify-content: center; }\n.ch-ring svg.ch-ring__svg { position: absolute; inset: 0; width: 100%; height: 100%; transform: rotate(-90deg); fill: none; stroke-linecap: round; }\n.ch-ring__track { stroke: var(--surface-sunk); }\n.ch-ring__arc { stroke: var(--ring, var(--icon-blue)); transition: stroke-dashoffset 600ms var(--ease-out); }\n.ch-ring__text { position: relative; text-align: center; }\n.ch-presets { display: flex; gap: var(--space-8); }\n.ch-presets button { flex: 1; border: 0; font: inherit; cursor: pointer; min-height: 40px; border-radius: var(--radius-pill); background: var(--bg); color: var(--ink-2); font-size: 13px; font-weight: 600; transition: background var(--duration-state) var(--ease-out), color var(--duration-state) var(--ease-out); }\n.ch-presets button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-chip--timer { padding: 4px 12px 4px 4px; }\n.ch-chip--timer .ch-ring { width: 24px; height: 24px; }\n.ch-label { font-size: 11px; line-height: 14px; font-weight: 600; letter-spacing: .4px; text-transform: uppercase; color: var(--muted); }\n@media (prefers-reduced-motion: reduce) { .ch-ring__arc, .ch-bar > i, .ch-presets button { transition: none; } }\n\n/* Water (timer): the tile fills with the device tint and drains; two wave layers slide on the surface */\n.ch-wet { position: relative; overflow: hidden; isolation: isolate; --water: var(--tint-blue); }\n.ch-wet > :not(.ch-water) { position: relative; z-index: 1; }\n.ch-water { position: absolute; left: 0; right: 0; bottom: 0; z-index: 0; pointer-events: none; transition: height 900ms var(--ease-out); }\n.ch-water__body { position: absolute; left: 0; right: 0; top: 10px; bottom: 0; background: var(--water); }\n.ch-water svg { position: absolute; left: 0; width: 200%; height: 14px; fill: var(--water); }\n.ch-water__back { top: -3px; opacity: .55; animation: ch-wave 7s linear infinite; }\n.ch-water__front { top: 0; animation: ch-wave 4.5s linear infinite reverse; }\n@keyframes ch-wave { from { transform: translateX(0); } to { transform: translateX(-50%); } }\n.ch-wet .ch-icon { background: var(--surface); }\n.ch-wet .ch-presets button:not([aria-pressed=\"true\"]), .ch-wet .ch-btn:not(.ch-btn--primary), .ch-wet .ch-seg { background: var(--surface); }\n.ch-wet .ch-seg button[aria-pressed=\"true\"] { background: var(--bg); }\n.ch-cup { position: relative; width: 24px; height: 24px; border-radius: var(--radius-sm); overflow: hidden; background: var(--surface-sunk); flex: none; }\n.ch-cup .ch-water svg { height: 6px; }\n.ch-cup .ch-water__body { top: 4px; }\n.ch-cup .ch-water { --water: var(--icon-blue); }\n@media (prefers-reduced-motion: reduce) { .ch-water { transition: none; } .ch-water svg { animation: none; } }\n\n/* Free-size grid. Kit cell = 2 Home Assistant section columns x 1 HA row (56px), so a phone section is 6 near-square cells wide.\n   Tiles span any w x h from 2x2 up to 6 x 6 and show more parts as they grow (container queries). */\n.ch-cells { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-auto-rows: 56px; gap: 8px; grid-auto-flow: dense; }\n.ch-ft { grid-column: span var(--w, 3); grid-row: span var(--h, 2); container-type: size; position: relative; overflow: hidden; background: var(--surface); border-radius: var(--radius-tile); color: var(--ink); text-align: left; transition: background var(--duration-state) var(--ease-out); }\n.ch-ft.is-off { background: var(--surface-off); }\n.ch-ft.ch-wet > .ch-ft__in { position: absolute; }\n.ch-ft.ch-wet > .ch-ft__size, .ch-ft > .ch-ft__size { position: absolute; }\n.ch-ft__in { position: absolute; inset: 0; z-index: 1; padding: 12px; display: flex; flex-direction: column; gap: 6px; box-sizing: border-box; }\n.ch-ft__head { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; min-width: 0; }\n.ch-ft__head > span:last-child { min-width: 0; max-width: 100%; }\n.ch-ft .ch-icon { width: var(--size-icon-sm); height: var(--size-icon-sm); }\n.ch-ft .ch-icon svg { width: 18px; height: 18px; }\n.ch-ft__name { display: block; font-size: 13px; line-height: 17px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ch-ft__state, .ch-ft__end, .ch-ft__long, .ch-ft__status { display: block; font-size: 11px; line-height: 15px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ch-ft__end, .ch-ft__long { display: none; }\n.ch-ft__fill { flex: 1; }\n.ch-ft__big { display: none; align-items: baseline; gap: 6px; font-variant-numeric: tabular-nums; }\n.ch-ft__big b { font-size: 38px; line-height: 1; font-weight: 700; letter-spacing: -1px; }\n.ch-ft__big span { font-size: 12px; color: var(--muted); white-space: nowrap; }\n.ch-ft:not(.is-timer) .ch-ft__long { display: block; }\n@container (max-width: 169px) { .ch-ft:not(.is-timer) .ch-ft__big span { display: none; } }\n.ch-ft__ctl, .ch-ft__act { display: none; gap: 8px; }\n.ch-ft__ctl > *, .ch-ft__act > * { flex: 1; }\n.ch-ft__act .ch-btn { min-height: 40px; }\n.ch-ft__size { position: absolute; top: 8px; right: 8px; z-index: 2; font-size: 10px; font-weight: 600; color: var(--muted); background: var(--surface); border-radius: var(--radius-pill); padding: 2px 7px; }\n/* Each tile has two state lines: __long (full, when there is no big value) and __end (the rest, when the big value shows). Never repeat the big value in text.\n   timer: at 2x2 the minutes replace the state line */\n.ch-ft.is-timer .ch-ft__big { display: flex; }\n.ch-ft.is-timer .ch-ft__big b { font-size: 28px; }\n.ch-ft.is-timer .ch-ft__state { display: none; }\n@container (min-width: 170px) {\n  .ch-ft__name { font-size: 14px; line-height: 18px; }\n  .ch-ft__state, .ch-ft__end, .ch-ft__long, .ch-ft__status { font-size: 12px; line-height: 16px; }\n  .ch-ft .ch-icon { width: var(--size-icon-circle); height: var(--size-icon-circle); }\n  .ch-ft .ch-icon svg { width: 20px; height: 20px; }\n  .ch-ft__in { padding: 14px; }\n}\n@container (min-width: 170px) and (max-height: 179px) {\n  .ch-ft.is-timer .ch-ft__big { display: none; }\n  .ch-ft.is-timer .ch-ft__long { display: block; }\n}\n@container (min-height: 180px) {\n  .ch-ft__big { display: flex; }\n  .ch-ft .ch-ft__long, .ch-ft:not(.is-timer) .ch-ft__long { display: none; }\n  .ch-ft__end { display: block; }\n  .ch-ft.is-timer .ch-ft__big b { font-size: 38px; }\n  .ch-ft.is-timer .ch-ft__end { display: block; }\n}\n@container (min-width: 230px) and (min-height: 180px) {\n  .ch-ft__head { flex-direction: row; align-items: center; gap: 10px; }\n  .ch-ft__ctl { display: flex; }\n}\n@container (min-width: 230px) and (min-height: 240px) {\n  .ch-ft__act { display: flex; }\n  .ch-ft__big b, .ch-ft.is-timer .ch-ft__big b { font-size: 56px; letter-spacing: -2px; }\n}\n@container (min-height: 300px) and (min-width: 230px) {\n  .ch-ft__big { justify-content: center; padding: 8px 0; }\n  .ch-ft__big b, .ch-ft.is-timer .ch-ft__big b { font-size: 76px; letter-spacing: -3px; }\n}\n/* full width, 2 rows: one horizontal line with the value on the right */\n@container (min-width: 340px) and (max-height: 179px) {\n  .ch-ft__in { flex-direction: row; align-items: center; gap: 12px; }\n  .ch-ft__head { flex-direction: row; align-items: center; gap: 10px; flex: 1; }\n  .ch-ft__fill { display: none; }\n  .ch-ft__big { display: flex; }\n  .ch-ft.is-timer .ch-ft__big { display: flex; }\n  .ch-ft.is-timer .ch-ft__big b { font-size: 38px; }\n  .ch-ft.is-timer .ch-ft__long, .ch-ft:not(.is-timer) .ch-ft__long { display: none; }\n  .ch-ft__end { display: block; }\n}\n\n/* Playground: a 6x6 board; drag the tile's corner to resize (snaps to cells, 2x2 min) */\n.ch-pg { display: flex; flex-direction: column; gap: 10px; }\n.ch-pg__bar { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }\n.ch-pg__info { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--muted); }\n.ch-pg__info b { color: var(--ink); font-size: 15px; margin-right: 6px; }\n.ch-pg__board { position: relative; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); grid-template-rows: repeat(6, 56px); gap: 8px; padding: 8px; margin: -8px; border-radius: var(--radius-lg); touch-action: none; }\n.ch-pg__cell { border-radius: var(--radius-sm); border: 1.5px dashed var(--surface-sunk); }\n.ch-pg__slot { position: relative; z-index: 1; display: grid; min-width: 0; min-height: 0; }\n.ch-pg__slot > .ch-ft { grid-column: 1 / -1 !important; grid-row: 1 / -1 !important; }\n.ch-pg__slot.is-resizing > .ch-ft { outline: 0; } .ch-pg__slot.is-resizing { outline: 2px solid var(--focus); outline-offset: 2px; border-radius: var(--radius-tile); }\n.ch-pg__handle { position: absolute; right: -10px; bottom: -10px; z-index: 3; width: 34px; height: 34px; border-radius: var(--radius-pill); border: 0; padding: 0; background: var(--accent); color: var(--on-accent); display: flex; align-items: center; justify-content: center; cursor: nwse-resize; touch-action: none; box-shadow: var(--shadow-nav); }\n.ch-pg__handle svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }\n.ch-pg__hint { font-size: 12px; color: var(--muted); text-align: center; }\n\n/* Card states, shared by every card. data-state on .ch-ft: loading \u00b7 unavailable \u00b7 noresp \u00b7 attention \u00b7 finished \u00b7 stuck.\n   A state replaces the tile's state line with __status (never repeats the big value). */\n.ch-ft__status { display: none; }\n.ch-ft[data-state] .ch-ft__long, .ch-ft[data-state] .ch-ft__end { display: none !important; }\n.ch-ft[data-state] .ch-ft__status { display: block; }\n@container (max-height: 179px) { .ch-ft[data-state]:not([data-state=\"noresp\"]):not([data-state=\"attention\"]) .ch-ft__big { display: none !important; } }\n.ch-ft[data-state=\"loading\"] { cursor: progress; }\n.ch-ft[data-state=\"noresp\"] .ch-ft__status, .ch-ft[data-state=\"attention\"] .ch-ft__status { color: var(--warn); font-weight: 600; }\n.ch-ft[data-state=\"stuck\"] .ch-ft__status { color: var(--alert); font-weight: 600; }\n.ch-ft[data-state=\"finished\"] .ch-ft__status { color: var(--ink-2); }\n/* unavailable: grey, crossed icon, controls asleep, timer waves frozen (end time stays in the status line) */\n.ch-ft[data-state=\"unavailable\"] { background: var(--surface-off); }\n.ch-ft[data-state=\"unavailable\"] .ch-icon { background: var(--surface-sunk) !important; color: var(--muted) !important; position: relative; }\n.ch-ft[data-state=\"unavailable\"] .ch-ft__big { color: var(--muted); }\n.ch-ft[data-state=\"unavailable\"] .ch-ft__ctl, .ch-ft[data-state=\"unavailable\"] .ch-ft__act { opacity: .4; pointer-events: none; }\n.ch-ft[data-state=\"unavailable\"] .ch-water { filter: grayscale(1); opacity: .55; }\n.ch-ft[data-state=\"unavailable\"] .ch-water svg { animation-play-state: paused; }\n.ch-ft[data-state=\"unavailable\"] .ch-ft__in { cursor: not-allowed; }\n/* needs attention: a warn dot on the icon */\n.ch-ft[data-state=\"attention\"] .ch-icon { position: relative; }\n/* finished / couldn't turn off (timer) */\n.ch-ft[data-state=\"finished\"] .ch-water, .ch-ft[data-state=\"stuck\"] .ch-water { height: 0 !important; }\n.ch-ft[data-state=\"stuck\"] { background: var(--alert-tint); }\n.ch-ft[data-state=\"stuck\"] .ch-icon { color: var(--alert) !important; }\n\n/* Loading = one continuous motion from tap to confirmed state (no keyframes restarting).\n   Timer: the water pours up / drains over 2.4 s from the tap (JS sets the height); waves get taller while waiting. */\n.ch-water svg { transform-origin: 50% 100%; transition: scale 600ms var(--ease-out); }\n.ch-ft[data-state=\"loading\"] .ch-water svg { scale: 1 1.9; }\n/* Other cards: warm-up. A glow in the device colour grows from the icon while waiting, then flows out into the lit card.\n   Turning off: the light gathers back into the icon while the card dims. */\n.ch-fx { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }\n.ch-fx::before { content: \"\"; position: absolute; left: 32px; top: 32px; width: 60px; height: 60px; margin: -30px; border-radius: 50%;\n  background: radial-gradient(circle, color-mix(in srgb, var(--glow-ink) 55%, transparent) 0, color-mix(in srgb, var(--glow-ink) 22%, transparent) 40%, transparent 70%);\n  transform: scale(.5); opacity: 0; transition: transform 1.6s cubic-bezier(.25,.6,.35,1), opacity .5s var(--ease-out); }\n.ch-ft { --glow: var(--tint-blue); --glow-ink: var(--icon-blue); }\n.ch-ft.is-light { --glow: var(--tint-amber); --glow-ink: var(--icon-amber); }\n.ch-ft.is-light.is-on { background: var(--tint-amber); }\n.ch-ft.is-light.is-on .ch-icon { background: var(--surface); }\n.ch-ft.is-light.is-on .ch-seg { background: color-mix(in srgb, var(--surface) 55%, transparent); }\n.ch-ft.is-light.is-on .ch-btn { background: var(--surface); }\n.ch-ft .ch-icon { transition: background 700ms var(--ease-out), color 700ms var(--ease-out); }\n.ch-ft.is-warming .ch-fx::before { transform: scale(6); opacity: 1; }\n.ch-ft.is-filled { transition: background 800ms var(--ease-out); }\n.ch-ft.is-timer { transition: background 1.2s var(--ease-out); }\n.ch-ft.is-filled .ch-fx::before { transform: scale(18); opacity: 0; transition: transform 900ms var(--ease-out), opacity 900ms ease-in; }\n.ch-ft.is-gather-start .ch-fx::before { transform: scale(18); opacity: 0; transition: none; }\n.ch-ft.is-dimming { transition: background 1.6s var(--ease-out); }\n.ch-ft.is-light.is-dimming, .ch-ft.is-dimming { background: var(--surface-off); }\n.ch-ft.is-dimming .ch-fx::before { transform: scale(2); opacity: .9; }\n.ch-ft.is-done-off .ch-fx::before { transform: scale(.4); opacity: 0; transition: transform 700ms var(--ease-out), opacity 700ms ease-in; }\n@media (prefers-reduced-motion: reduce) { .ch-fx::before, .ch-water svg, .ch-ft { transition: none !important; } }\n.ch-pg__row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }\n.ch-pg__row .ch-pill { min-height: 32px; padding: 6px 12px; font-size: 12px; }\n.ch-pg__row .ch-pill[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-pg__lbl { font-size: 12px; color: var(--muted); width: 100%; }\n.ch-s-short { display: none; }\n@container (max-width: 169px) { .ch-s-full { display: none; } .ch-s-short { display: inline; } }\n.ch-ft.is-light[data-state=\"unavailable\"] { background: var(--surface-off); }\n\n/* ===== Timer card (Waves), one layout per size class =====\n   Size classes by the card's own size (container queries), so it works on phone and tablet grids:\n   width  W2 < 150px \u00b7 W3 150-205 \u00b7 W4+ >= 206        height H2 < 150 \u00b7 H3 150-215 \u00b7 H4 216-280 \u00b7 H5+ >= 281\n   Parts: icon \u00b7 text (name + one line) \u00b7 big (value, or a word for Done / Still on) \u00b7 presets \u00b7 actions.\n   State changes never rebuild or hide-and-show: texts sit stacked in one cell and crossfade, colours fade. */\n.ch-tm { position: absolute; inset: 0; z-index: 1; box-sizing: border-box; padding: 12px; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr);\n  grid-template-areas: \"icon\" \"text\" \"big\"; row-gap: 6px; column-gap: 10px; }\n.ch-tm__icon { grid-area: icon; width: 30px !important; height: 30px !important; align-self: start; position: relative; }\n.ch-tm__icon svg { width: 17px !important; height: 17px !important; }\n.ch-tm__text { grid-area: text; min-width: 0; align-self: center; }\n.ch-tm__name { display: block; font-size: 13px; line-height: 17px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.ch-tm__line { display: none; font-size: 12px; line-height: 16px; color: var(--muted); }\n.ch-tm__line > * { grid-area: 1 / 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: opacity 350ms var(--ease-out), transform 350ms var(--ease-out), color 350ms var(--ease-out); }\n.ch-tm__stat { opacity: 0; transform: translateY(4px); font-weight: 600; }\n.ch-tm__big { grid-area: big; display: grid; align-self: end; min-width: 0; }\n.ch-tm__big > * { grid-area: 1 / 1; align-self: end; min-width: 0; transition: opacity 350ms var(--ease-out), transform 350ms var(--ease-out), color 600ms var(--ease-out); }\n.ch-tm__val { display: flex; align-items: baseline; gap: 4px; white-space: nowrap; font-variant-numeric: tabular-nums; }\n.ch-tm__val b { --bs: 28px; font-size: min(var(--bs), 30cqw); line-height: 1; font-weight: 700; letter-spacing: -1px; }\n.ch-tm__val span { font-size: 12px; color: var(--muted); }\n.ch-tm__alt { opacity: 0; transform: translateY(4px); }\n.ch-tm__altbig { display: none; --bs: 28px; font-size: min(var(--bs), 18cqw); line-height: 1; font-weight: 700; letter-spacing: -1px; white-space: nowrap; }\n.ch-tm__altsm { display: block; font-size: 12px; line-height: 15px; font-weight: 600; }\n.ch-tm__presets { grid-area: presets; display: none; }\n.ch-tm__presets button { min-height: 36px; padding: 0; font-size: 13px; }\n.ch-tm__act { grid-area: act; display: none; gap: 8px; }\n.ch-tm__act .ch-btn { flex: 1; min-height: 40px; padding: 0 8px; background: var(--surface); transition: opacity 350ms var(--ease-out), background 350ms var(--ease-out); }\n.ch-ft .ch-tm__act .ch-btn[data-go] { background: var(--accent); color: var(--on-accent); }\n.ch-tm__act [data-plus] { display: none; }\n.ch-ft.is-timer.is-off .ch-tm__act [data-plus] { opacity: .4; pointer-events: none; }\n.ch-ft.is-tm.is-off .ch-tm__val b { color: var(--muted); }\n.ch-ft.is-tm.is-off .ch-tm__val span { display: none; }\n\n/* W3+: icon beside the text; the line shows */\n@container (min-width: 150px) {\n  .ch-tm { padding: 14px; grid-template-columns: auto minmax(0, 1fr); grid-template-areas: \"icon text\" \"big big\"; grid-template-rows: auto minmax(0, 1fr); row-gap: 8px; }\n  .ch-tm__icon { width: 36px !important; height: 36px !important; }\n  .ch-tm__icon svg { width: 19px !important; height: 19px !important; }\n  .ch-tm__name { font-size: 14px; line-height: 18px; }\n  .ch-tm__line { display: grid; }\n  .ch-tm__altsm { display: none; }\n  .ch-tm__altbig { display: block; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 30px; }\n}\n/* W4+ x H2: one row (icon, text, value on the right) + presets underneath */\n@container (min-width: 270px) and (max-height: 149px) {\n  .ch-tm { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-rows: auto auto; grid-template-areas: \"icon text big\" \"presets presets presets\"; row-gap: 10px; align-content: space-between; }\n  .ch-tm__big { align-self: center; justify-items: end; }\n  .ch-tm__big > * { align-self: center; justify-self: end; }\n  .ch-tm__presets { display: flex; gap: 6px; }\n}\n/* H3+: value gets its own band; presets from W4 */\n@container (min-height: 150px) {\n  .ch-tm__val b, .ch-tm__altbig { --bs: 36px; }\n}\n@container (min-width: 206px) and (min-height: 150px) {\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"presets presets\"; grid-template-rows: auto minmax(0, 1fr) auto; }\n  .ch-tm__presets { display: flex; gap: 6px; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 44px; letter-spacing: -1.5px; }\n}\n/* W2 x H3: just a bigger value */\n@container (max-width: 149px) and (min-height: 150px) {\n  .ch-tm__line { display: grid; }\n  .ch-tm__altsm { display: none; }\n  .ch-tm__altbig { display: block; --bs: 26px; }\n  .ch-tm__val b { --bs: 34px; }\n}\n/* H4+: actions. W2: one Start/Stop button. W3: presets 2x2. W4+: presets row + (+15, Stop) */\n@container (min-height: 216px) {\n  .ch-tm__act { display: flex; }\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"act act\"; grid-template-rows: auto minmax(0, 1fr) auto; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 44px; }\n}\n@container (max-width: 149px) and (min-height: 216px) {\n  .ch-tm { grid-template-columns: minmax(0, 1fr); grid-template-areas: \"icon\" \"text\" \"big\" \"act\"; grid-template-rows: auto auto minmax(0, 1fr) auto; }\n  .ch-tm__val b { --bs: 40px; }\n  .ch-tm__altbig { --bs: 26px; }\n}\n@container (min-width: 150px) and (max-width: 205px) and (min-height: 216px) {\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"presets presets\"; }\n  .ch-tm__act { display: none; }\n  .ch-tm__presets { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 48px; }\n}\n@container (min-width: 206px) and (min-height: 216px) {\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"presets presets\" \"act act\"; grid-template-rows: auto minmax(0, 1fr) auto auto; }\n  .ch-tm__act [data-plus] { display: block; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 56px; letter-spacing: -2px; }\n}\n/* H5+: room for everything; the value sits centred in the free space */\n@container (min-height: 281px) {\n  .ch-tm__big { align-self: center; }\n  .ch-tm__big > * { align-self: center; }\n}\n@container (max-width: 149px) and (min-height: 281px) {\n  .ch-tm { grid-template-areas: \"icon\" \"text\" \"big\" \"presets\" \"act\"; grid-template-rows: auto auto minmax(0, 1fr) auto auto; }\n  .ch-tm__presets { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }\n  .ch-tm__presets button { min-height: 34px; font-size: 12px; }\n}\n@container (min-width: 150px) and (max-width: 205px) and (min-height: 281px) {\n  .ch-tm { grid-template-areas: \"icon text\" \"big big\" \"presets presets\" \"act act\"; grid-template-rows: auto minmax(0, 1fr) auto auto; }\n  .ch-tm__act { display: flex; }\n  .ch-tm__act [data-plus] { display: block; }\n  .ch-tm__val b, .ch-tm__altbig { --bs: 56px; letter-spacing: -2px; }\n}\n@container (min-width: 206px) and (min-height: 281px) {\n  .ch-tm__val b, .ch-tm__altbig { --bs: 72px; letter-spacing: -3px; }\n  .ch-tm__big { justify-items: center; }\n  .ch-tm__big > * { justify-self: center; }\n}\n@container (min-width: 206px) and (min-height: 345px) {\n  .ch-tm__val b, .ch-tm__altbig { --bs: 88px; }\n  .ch-tm__val span { font-size: 14px; }\n}\n\n/* Timer states: crossfade, never jump */\n.ch-ft.is-timer { transition: background 1.2s var(--ease-out); }\n.ch-ft.is-timer .ch-water { transition: height 1.4s var(--ease-out), filter 600ms var(--ease-out), opacity 600ms var(--ease-out); }\n.ch-ft.is-tm[data-state] .ch-tm__norm { opacity: 0; transform: translateY(-4px); }\n.ch-ft.is-tm[data-state] .ch-tm__stat { opacity: 1; transform: none; }\n.ch-ft.is-tm[data-state=\"loading\"] .ch-tm__stat { font-weight: 400; color: var(--ink-2); }\n.ch-ft.is-tm[data-state=\"noresp\"] .ch-tm__stat, .ch-ft.is-tm[data-state=\"attention\"] .ch-tm__stat, .ch-ft.is-tm[data-state=\"noresp\"] .ch-tm__altsm, .ch-ft.is-tm[data-state=\"attention\"] .ch-tm__altsm { color: var(--warn); }\n.ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__stat, .ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__altsm { color: var(--muted); }\n.ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__val b { color: var(--muted); }\n.ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__presets, .ch-ft.is-tm[data-state=\"unavailable\"] .ch-tm__act { opacity: .4; pointer-events: none; }\n.ch-tm__presets, .ch-tm__act { transition: opacity 400ms var(--ease-out); }\n/* the big word (Done / Still on) replaces the value; on 2x2 the short status does, for any state but loading */\n@container (max-width: 149px) and (max-height: 149px) {\n  .ch-ft.is-tm[data-state]:not([data-state=\"loading\"]) .ch-tm__val { opacity: 0; transform: translateY(-4px); }\n  .ch-ft.is-tm[data-state]:not([data-state=\"loading\"]) .ch-tm__alt { opacity: 1; transform: none; }\n}\n/* icon marks fade too: a slash when unavailable, a dot when it needs attention */\n.ch-ft .ch-icon { position: relative; }\n.ch-ft .ch-icon::after { content: \"\"; position: absolute; left: calc(50% - 1px); top: 18%; width: 2px; height: 64%; border-radius: 1px; background: currentColor; transform: rotate(45deg) scaleY(0); box-shadow: 0 0 0 1.5px var(--surface-sunk); transition: transform 400ms var(--ease-out); }\n.ch-ft[data-state=\"unavailable\"] .ch-icon::after { transform: rotate(45deg) scaleY(1); }\n.ch-ft .ch-icon::before { content: \"\"; position: absolute; right: -1px; top: -1px; width: 10px; height: 10px; border-radius: 5px; background: var(--warn); box-shadow: 0 0 0 2px var(--surface); transform: scale(0); transition: transform 400ms var(--ease-out); }\n.ch-ft[data-state=\"attention\"] .ch-icon::before { transform: scale(1); }\n/* a quiet note (e.g. low clean water): shown like attention, without the warning colour or dot */\n.ch-ft.is-note[data-state=\"attention\"] .ch-icon::before { transform: scale(0); }\n.ch-ft.is-note[data-state=\"attention\"] .ch-ft__status, .ch-ft.is-note[data-state=\"attention\"] .ch-tm__stat, .ch-ft.is-note[data-state=\"attention\"] .ch-tm__altsm { color: var(--muted); font-weight: 500; }\n.ch-ft[data-state=\"attention\"] .ch-icon::after { transform: rotate(45deg) scaleY(0); }\n@media (prefers-reduced-motion: reduce) { .ch-tm *, .ch-ft .ch-icon::before, .ch-ft .ch-icon::after { transition: none !important; } }\n.ch-ft.ch-wet > .ch-tm { position: absolute; }\n\n/* status text length tiers: short on 2-wide, medium on 3-4 wide and on 2-row cards, long from 5 wide */\n.ch-tm__stat > span { display: none; }\n.ch-tm__stat > .t-s { display: inline; }\n@container (min-width: 150px) { .ch-tm__stat > .t-s { display: none; } .ch-tm__stat > .t-m { display: inline; } }\n@container (min-width: 270px) and (min-height: 150px) { .ch-tm__stat > .t-m { display: none; } .ch-tm__stat > .t-l { display: inline; } }\n.ch-tm__presets button, .ch-tm__act .ch-btn { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n@container (max-width: 205px) { .ch-tm__act .ch-btn { padding: 0 4px; font-size: 12px; } }\n.ch-ft.is-timer[data-state=\"unavailable\"] .ch-water { filter: grayscale(1); opacity: .8; }\n\n\n/* ===== Light card (Glow). Same size classes as the timer (.ch-tm). One hero: lit bulb, name, brightness.\n   Tap = switch \u00b7 drag sideways anywhere = dim \u00b7 press and hold = sheet (moods, white, colour).\n   Bigger cards add, in order: quiet moods \u2192 glowing vertical slider \u2192 white tones + colour. ===== */\n.ch-ft.lx { --c: #ffb547; --lv: .7; touch-action: pan-y; user-select: none; -webkit-user-select: none; background: var(--surface);\n  transition: background 800ms var(--ease-out), transform 200ms var(--ease-out); }\n.ch-ft.lx:active { transform: scale(.985); }\n/* same family as the timer: a flat tile, tinted by the light's own colour; more light, more tint */\n.ch-ft.lx.is-on { background: color-mix(in srgb, var(--surface) calc(92% - var(--lv) * 14%), var(--c)); }\n[data-theme=\"dark\"] .ch-ft.lx.is-on { background: color-mix(in srgb, var(--surface) calc(94% - var(--lv) * 10%), var(--c)); }\n.lx__glow { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 800ms var(--ease-out);\n  background: radial-gradient(circle at var(--gx, 34px) var(--gy, 34px), color-mix(in srgb, var(--c) 70%, transparent) 0, color-mix(in srgb, var(--c) 25%, transparent) calc(12% + var(--lv) * 20%), transparent calc(30% + var(--lv) * 60%)); }\n.ch-ft.lx.is-on .lx__glow { opacity: calc(.2 + var(--lv) * .6); }\n[data-theme=\"dark\"] .ch-ft.lx.is-on .lx__glow { opacity: calc(.15 + var(--lv) * .4); }\n.ch-ft.lx.is-drag, .ch-ft.lx.is-drag .lx__glow, .ch-ft.lx.is-drag .lx__vs i { transition: none; }\n.lx__grain { position: absolute; inset: 0; pointer-events: none; opacity: .05; mix-blend-mode: overlay;\n  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\"); }\n/* the bulb: same size and place as the timer's icon; lit when on */\n.ch-ft.lx .ch-tm__icon, .lx__bulb { background: var(--surface) !important; color: var(--muted) !important; box-shadow: inset 0 -3px 7px transparent, 0 0 0 transparent; transition: background-color 800ms var(--ease-out), color 800ms var(--ease-out), box-shadow 800ms var(--ease-out); }\n/* lit: colour + inner warmth + bloom, all as colours and shadows so it fades in and out (gradients would snap) */\n.ch-ft.lx.is-on .ch-tm__icon, .lx-sheet.is-on .lx__bulb { color: color-mix(in srgb, var(--c) 40%, #3a2500) !important; background: color-mix(in srgb, var(--c) 45%, #fff) !important;\n  box-shadow: inset 0 -3px 7px color-mix(in srgb, var(--c) 80%, transparent), 0 0 calc(6px + var(--lv) * 18px) color-mix(in srgb, var(--c) 70%, transparent); }\n.ch-ft.lx .ch-tm__val b { transition: color 600ms var(--ease-out); }\n.ch-ft.lx:not(.is-on) .ch-tm__val b { color: var(--muted); }\n/* moods use the timer's preset pills; white tones + colour use its action row */\n.ch-ft.lx .lx__m button { min-width: 0; background: var(--surface); }\n.ch-ft.lx .lx__m button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-ft.lx .lx__tn .ch-btn { min-width: 0; display: inline-flex; align-items: center; justify-content: center; gap: 6px; padding: 0 6px; font-size: 13px; }\n.ch-ft.lx .lx__tn [data-tone] { background: color-mix(in srgb, var(--surface) 55%, var(--d)); color: #3a2a10; }\n.ch-ft.lx .lx__tn .ch-btn[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-ft.lx .lx__tn [data-more] { flex: 0 0 40px; padding: 0; border-radius: var(--radius-pill); background: conic-gradient(#ff6f4f, #ff5fa2, #9b6bff, #3d8bff, #2fbf71, #ffb547, #ff6f4f); box-shadow: inset 0 0 0 3px var(--surface); }\n@container (max-width: 205px) { .ch-ft.lx .lx__tn { display: none !important; } }\n/* vertical slider: a pill like the buttons, filled with the light */\n.lx__vs { grid-area: vs; display: none; position: relative; width: 52px; border-radius: var(--radius-tile); overflow: hidden; touch-action: none; cursor: ns-resize; background: var(--surface); }\n.lx__vs i { position: absolute; left: 0; right: 0; bottom: 0; height: calc(var(--lv) * 100%); background: linear-gradient(0deg, var(--c), color-mix(in srgb, var(--c) 45%, #fff)); transition: height 600ms var(--ease-out), background 600ms; }\n.ch-ft.lx:not(.is-on) .lx__vs i { height: 0; }\n/* states */\n.ch-ft.lx[data-state=\"unavailable\"] .lx__glow { opacity: 0; }\n.ch-ft.lx[data-state=\"unavailable\"] .lx__vs { opacity: .4; pointer-events: none; }\n.ch-ft.lx[data-state=\"unavailable\"] .ch-tm__icon { color: var(--muted) !important; background: var(--surface) !important; box-shadow: inset 0 -3px 7px transparent, 0 0 0 transparent; }\n.lx__vs { transition: opacity 400ms var(--ease-out); }\n/* big cards: the slider stands beside the number, in the band the timer gives its value */\n@container (min-width: 206px) and (min-height: 281px) {\n  .ch-tm--lx { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: \"icon text text\" \"big big vs\" \"presets presets presets\" \"act act act\"; }\n  .ch-tm--lx .lx__vs { display: block; }\n}\n@container (min-width: 270px) and (min-height: 216px) and (max-height: 280px) {\n  .ch-tm--lx { grid-template-columns: auto minmax(0, 1fr) auto; grid-template-areas: \"icon text text\" \"big big vs\" \"presets presets presets\" \"act act act\"; }\n  .ch-tm--lx .lx__vs { display: block; }\n}\n\n/* Hold sheet (shared; one per page) */\n.lx-sheet { position: fixed; inset: 0; z-index: 50; display: grid; align-items: end; justify-items: center; background: rgb(0 0 0 / 0); pointer-events: none; visibility: hidden; transition: background 300ms, visibility 0s 420ms; font-family: inherit; }\n.lx-sheet.open { background: rgb(0 0 0 / .35); pointer-events: auto; visibility: visible; transition: background 300ms; }\n.lx-sheet__p { width: min(430px, 100%); border-radius: var(--radius-lg) var(--radius-lg) 0 0; background: var(--surface); color: var(--ink); padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); transform: translateY(105%); transition: transform 420ms cubic-bezier(.2, .8, .2, 1); box-shadow: 0 -10px 40px rgb(0 0 0 / .15); box-sizing: border-box; }\n.lx-sheet.open .lx-sheet__p { transform: none; }\n.lx-sheet__p { touch-action: none; }\n.lx-sheet__grab { width: 36px; height: 5px; border-radius: 3px; background: var(--surface-sunk); margin: 0 auto 14px; }\n.lx-sheet__h { display: flex; align-items: center; gap: 12px; }\n.lx__bulb { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; color: var(--muted); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 10%, transparent); transition: all 600ms var(--ease-out); }\n.lx__bulb svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\n.lx-sheet__h b { font-size: 17px; display: block; } .lx-sheet__h span { color: var(--muted); font-size: 13px; }\n.lx-sheet__body { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 18px; margin-top: 18px; }\n.lx-sheet .lx__vs { grid-area: auto; display: block; width: auto; height: 250px; border-radius: var(--radius-lg); background: var(--surface-sunk); }\n.lx-sheet .lx__vs b { position: absolute; left: 0; right: 0; bottom: 14px; text-align: center; font-size: 17px; font-weight: 600; color: #2a1a00; font-variant-numeric: tabular-nums; }\n.lx-sheet:not(.is-on) .lx__vs b { color: var(--muted); }\n.lx-sheet__sec { font-size: 12px; color: var(--muted); margin: 0 0 8px; }\n.lx-sheet__moods { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 16px; }\n.lx-sheet__moods button { height: 58px; border: 0; border-radius: var(--radius-sm); text-align: left; padding: 10px 12px; font: inherit; font-size: 14px; font-weight: 600; line-height: 1.2; color: #241a0c; cursor: pointer;\n  background: linear-gradient(135deg, color-mix(in srgb, var(--mc) 70%, #fff), color-mix(in srgb, var(--mc) 25%, #fff)); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .06); }\n.lx-sheet__moods button span { display: block; font-weight: 400; font-size: 12px; opacity: .75; }\n.lx-sheet__moods button[aria-pressed=\"true\"], .lx-sheet__row button[aria-pressed=\"true\"] { box-shadow: inset 0 0 0 2px var(--surface), 0 0 0 2px var(--ink); }\n.lx-sheet__row { display: flex; gap: 8px; margin-bottom: 16px; }\n.lx-sheet__row button { flex: 1; height: 36px; border: 0; border-radius: var(--radius-sm); cursor: pointer; background: var(--d); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .06); font: inherit; font-size: 12px; font-weight: 500; color: #3a2a10; }\n.lx-sheet__row.cols button { border-radius: var(--radius-pill); }\n@media (prefers-reduced-motion: reduce) { .ch-ft.lx, .ch-ft.lx *, .lx-sheet, .lx-sheet * { transition: none !important; } }\n[data-theme=\"dark\"] .ch-ft.lx.is-on .ch-tm__norm { color: var(--ink-2); }\n@container (max-width: 269px) { .ch-ft.lx .lx__tn { gap: 6px; } .ch-ft.lx .lx__tn .ch-btn { padding: 0 2px; font-size: 12px; } .ch-ft.lx .lx__tn [data-more] { flex-basis: 36px; } }\n[data-theme=\"dark\"] .ch-ft.lx .lx__tn [data-tone]:not([aria-pressed=\"true\"]) { background: color-mix(in srgb, var(--surface) 78%, var(--d)); color: var(--ink); }\n\n/* Line under the name: three lengths, the card shows the one that fits (like the status line) */\n.ch-tm__norm > span { display: none; }\n.ch-tm__norm > .t-s { display: inline; }\n@container (min-width: 206px) { .ch-tm__norm > .t-s { display: none; } .ch-tm__norm > .t-m { display: inline; } }\n@container (min-width: 300px) and (min-height: 150px) { .ch-tm__norm > .t-m { display: none; } .ch-tm__norm > .t-l { display: inline; } }\n\n/* Switch-only lights (no dimming): the preset row becomes a sleep timer, \"Off in 15m 30m 1h 2h\" */\n.ch-ft.lx .lx__sl > span { flex: 0 0 auto; align-self: center; font-size: 12px; font-weight: 500; color: var(--muted); padding: 0 4px 0 2px; white-space: nowrap; }\n@container (max-width: 205px) { .ch-ft.lx .lx__sl > span { display: none; } }\n/* colour-only lights: the white tones become colour swatches */\n.ch-ft.lx .lx__tn .lx__sw { flex: 1 1 0; padding: 0; border-radius: var(--radius-pill); background: var(--d); box-shadow: inset 0 0 0 3px var(--surface); }\n.ch-ft.lx .lx__tn .lx__sw[aria-pressed=\"true\"] { background: var(--d); box-shadow: inset 0 0 0 3px var(--surface), 0 0 0 2px var(--ink); }\n\n/* Room card: each light glows in its own corner, in its own colour; chips switch one light */\n.ch-ft.lx.rm .rm__g { opacity: var(--o, 0); }\n[data-theme=\"dark\"] .ch-ft.lx.rm .rm__g { opacity: calc(var(--o, 0) * .7); }\n.ch-ft.lx.rm[data-state=\"unavailable\"] .rm__g { opacity: 0; }\n.ch-ft.lx .rm__l button { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-width: 0; padding: 0 10px; background: var(--surface); overflow: hidden; }\n.ch-ft.lx .rm__l button span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n/* each light gets a small lamp: grey when off, its own colour and a soft glow when on */\n.ch-ft.lx .rm__l .rm__ic { flex: 0 0 auto; width: 14px; height: 14px; fill: none; stroke: var(--muted); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; opacity: .55; transition: stroke 600ms var(--ease-out), opacity 600ms var(--ease-out), filter 600ms var(--ease-out); }\n.ch-ft.lx .rm__l button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-ft.lx .rm__l button[aria-pressed=\"true\"] .rm__ic { stroke: var(--d); opacity: 1; filter: drop-shadow(0 0 4px var(--d)); }\n/* pills share the row evenly; with 4 or more lights they keep a fixed width and the row swipes sideways, showing half of the next one as a hint */\n.ch-ft.lx .rm__l { overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x pan-y; overscroll-behavior-x: contain; margin-inline: -14px; padding-inline: 14px; --fl: 0px; --fr: 0px;\n  -webkit-mask: linear-gradient(90deg, transparent, #000 var(--fl), #000 calc(100% - var(--fr)), transparent); mask: linear-gradient(90deg, transparent, #000 var(--fl), #000 calc(100% - var(--fr)), transparent); }\n.ch-ft.lx .rm__l::-webkit-scrollbar { display: none; }\n.ch-ft.lx .rm__l button { flex: 1 1 0; }\n.ch-ft.lx .rm__l[data-many] button { flex: 0 0 calc((100% - 3 * var(--space-8)) / 3.3); }\n/* free swipe; a soft fade on whichever side still has lights past the edge */\n.ch-ft.lx .rm__l.more-l { --fl: 28px; }\n.ch-ft.lx .rm__l.more-r { --fr: 28px; }\n.ch-ft.lx .rm__m .ch-btn { min-width: 0; padding: 0 4px; font-size: 13px; }\n.ch-ft.lx .rm__m .ch-btn[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n@container (max-width: 205px) { .ch-ft.lx .rm__m { display: none !important; } .ch-ft.lx .rm__l .rm__ic { display: none; } }\n@container (max-width: 269px) { .ch-ft.lx .rm__m { gap: 6px; } .ch-ft.lx .rm__m .ch-btn { font-size: 12px; padding: 0 2px; } }\n.ch-ft.is-tm[data-state=\"unavailable\"] .rm__l, .ch-ft.is-tm[data-state=\"unavailable\"] .rm__m { opacity: .4; pointer-events: none; }\n\n/* Sheet: only what this light can do */\n.lx-sheet [data-ssleep] { background: var(--surface-sunk); color: var(--ink); }\n.lx-sheet [data-ssleep][aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); box-shadow: none; }\n.lx-sheet.no-dim .lx-sheet__dim, .lx-sheet.no-temp .lx-sheet__temp, .lx-sheet.no-col .lx-sheet__col { display: none; }\n.lx-sheet.no-dim .lx-sheet__body { grid-template-columns: 1fr; }\n.lx-sheet.no-dim .lx-sheet__body > .lx__vs { display: none; }\n\n/* Lock card: same skeleton as the timer. The tint says the state at a glance: locked green, unlocked amber, door open coral. */\n@property --hp { syntax: '<number>'; inherits: true; initial-value: 0; }\n.ch-ft.lk { --c: #2f9e5b; --hp: 0; touch-action: pan-y; user-select: none; -webkit-user-select: none; background: color-mix(in srgb, var(--surface) 86%, var(--c));\n  transition: background 800ms var(--ease-out), --hp 250ms var(--ease-out), transform 200ms var(--ease-out); }\n[data-theme=\"dark\"] .ch-ft.lk { background: color-mix(in srgb, var(--surface) 88%, var(--c)); }\n.ch-ft.lk.is-pouring { transition: background 1.6s var(--ease-out), --hp 250ms var(--ease-out); }\n.ch-ft.lk.is-holding { --hp: 1; transition: background 800ms var(--ease-out), --hp 700ms linear; }\n.ch-ft.lk .ch-tm__icon { background: var(--surface) !important; color: color-mix(in srgb, var(--c) 75%, var(--ink)) !important; transition: color 800ms var(--ease-out); overflow: visible; }\n.ch-ft.lk .ch-tm__icon svg { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }\n.lk__sh { transform-box: view-box; transition: transform 600ms var(--ease-out); }\n.ch-ft.lk.is-pouring .lk__sh { transition-duration: 1.4s; }\n.ch-ft.lk:not(.is-locked) .lk__sh { transform: translate(0, -3px); }\n/* hold ring around the icon */\n.lk__ring { position: absolute; inset: -4px; border-radius: 50%; pointer-events: none; opacity: min(1, calc(var(--hp) * 6));\n  background: conic-gradient(color-mix(in srgb, var(--c) 75%, var(--ink)) calc(var(--hp) * 360deg), transparent 0);\n  -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px)); mask: radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2px)); }\n.ch-ft.lk .ch-tm__val b { font-size: min(var(--bs), 17cqw); transition: color 600ms var(--ease-out); }\n/* the one action: one wide button. Holding fills it from the left. */\n.ch-ft.lk .lk__p { display: none; }\n.ch-ft.lk .lk__p button { grid-column: 1 / -1; position: relative; overflow: hidden; isolation: isolate; background: var(--accent); color: var(--on-accent); min-width: 0; }\n.ch-ft.lk .lk__p button::before { content: \"\"; position: absolute; inset: 0; z-index: -1; background: color-mix(in srgb, #ffb547 55%, transparent); transform-origin: left; transform: scaleX(var(--hp)); }\n.ch-ft.lk .lk__p button:disabled { background: var(--surface); color: var(--muted); cursor: default; }\n.ch-ft.lk.is-nudge .lk__p button, .ch-ft.lk.is-nudge .ch-tm__icon { animation: lk-nudge 420ms var(--ease-out); }\n@keyframes lk-nudge { 0%, 100% { transform: none; } 25% { transform: translateX(-3px); } 50% { transform: translateX(3px); } 75% { transform: translateX(-1.5px); } }\n/* door + battery */\n.ch-ft.lk .lk__i { gap: 6px; }\n.lk__chip { flex: 1 1 0; min-width: 0; display: flex; align-items: center; justify-content: center; min-height: 34px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--surface) 70%, transparent); color: var(--ink-2); font-size: 12px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: 0 6px; }\n@container (max-width: 205px) { .ch-ft.lk .lk__i { display: none !important; } }\n/* where the timer shows presets, the lock shows its button */\n@container (min-width: 270px) and (max-height: 149px) { .ch-ft.lk .lk__p { display: flex; } }\n@container (min-width: 206px) and (min-height: 150px) { .ch-ft.lk .lk__p { display: flex; } }\n.ch-ft.lk .lk__p .b-s { display: none; }\n@container (max-width: 205px) { .ch-ft.lk .lk__p .b-l { display: none; } .ch-ft.lk .lk__p .b-s { display: inline; } }\n@container (max-width: 205px) and (min-height: 216px) { .ch-ft.lk .lk__p { display: flex; } .ch-tm--lk { grid-template-areas: \"icon text\" \"big big\" \"presets presets\"; grid-template-rows: auto minmax(0, 1fr) auto; } }\n@container (max-width: 149px) and (min-height: 216px) { .ch-tm--lk { grid-template-columns: minmax(0, 1fr); grid-template-areas: \"icon\" \"text\" \"big\" \"presets\"; grid-template-rows: auto auto minmax(0, 1fr) auto; } .ch-ft.lk .lk__p button { font-size: 12px; padding: 0 2px; } }\n@container (max-width: 205px) { .ch-ft.lk .lk__p button { font-size: 12px; } }\n.ch-ft.lk[data-state=\"unavailable\"] { background: var(--surface-off); }\n.ch-ft.lk[data-state=\"unavailable\"] .lk__p, .ch-ft.lk[data-state=\"unavailable\"] .lk__i { opacity: .4; pointer-events: none; }\n.ch-ft.lk[data-state=\"attention\"] { --c: #ff6f4f; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.lk, .ch-ft.lk * { transition: none !important; animation: none !important; } }\n\n/* Lock v2: the padlock itself is the material (like the timer's water): a big faint padlock behind the content.\n   Unlocking, its shackle springs up and swings open and the keyhole turns; locking, it drops back with a small thunk.\n   Holding to unlock already lifts the shackle with your finger (--hp), so the motion carries straight on. */\n.lk__art { position: absolute; z-index: 0; right: -6%; bottom: -8%; height: min(96%, 150cqw); width: auto; aspect-ratio: 24 / 26; pointer-events: none; overflow: visible;\n  fill: none; stroke: color-mix(in srgb, var(--c) 70%, var(--ink)); stroke-width: 1.6; stroke-linecap: round; stroke-linejoin: round; opacity: .16; transition: stroke 800ms var(--ease-out), opacity 800ms var(--ease-out); }\n[data-theme=\"dark\"] .lk__art { opacity: .22; stroke: var(--c); }\n.lk__art .lk__body rect { fill: color-mix(in srgb, var(--c) 25%, transparent); transition: fill 800ms var(--ease-out); }\n.lk__art .lk__sh { transform-box: view-box; transform-origin: 16.5px 12px; transform: translateY(calc(var(--hp) * -1.6px)) rotate(calc(var(--hp) * -6deg)); transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1); }\n.ch-ft.lk:not(.is-locked) .lk__art .lk__sh { transform: translateY(-3.4px) rotate(-24deg); transition: transform 700ms cubic-bezier(.3, 1.6, .5, 1); }\n.lk__art .lk__key { transform-box: view-box; transform-origin: 12px 17.6px; transition: transform 600ms cubic-bezier(.3, 1.4, .5, 1); }\n.ch-ft.lk:not(.is-locked) .lk__art .lk__key { transform: rotate(90deg); }\n.lk__art .lk__body { transform-box: view-box; transform-origin: 12px 24px; }\n.ch-ft.lk.is-locked .lk__art .lk__body { animation: lk-thunk 520ms var(--ease-out); }\n@keyframes lk-thunk { 0% { transform: none; } 35% { transform: scale(1.04, .96); } 70% { transform: scale(.99, 1.01); } 100% { transform: none; } }\n.ch-ft.lk.is-pouring:not(.is-locked) .lk__art .lk__sh { transition-duration: 1.2s; }\n.ch-ft.lk .ch-tm { z-index: 1; }\n\n/* the icon: a filled disc in the state colour, and a padlock that clearly opens */\n.ch-ft.lk .ch-tm__icon { background: color-mix(in srgb, var(--surface) 55%, var(--c)) !important; color: color-mix(in srgb, var(--c) 35%, #10241a) !important; transition: background-color 800ms var(--ease-out), color 800ms var(--ease-out); }\n[data-theme=\"dark\"] .ch-ft.lk .ch-tm__icon { background: color-mix(in srgb, var(--surface) 50%, var(--c)) !important; color: #fff !important; }\n.ch-ft.lk .ch-tm__icon .lk__sh { transform-origin: 16px 11px; transform: none; transition: transform 380ms cubic-bezier(.3, 1.5, .5, 1); }\n.ch-ft.lk:not(.is-locked) .ch-tm__icon .lk__sh { transform: translateY(-3px) rotate(-28deg); transition: transform 650ms cubic-bezier(.3, 1.6, .5, 1); }\n.ch-ft.lk .ch-tm__icon .lk__kh { transform-box: view-box; transform-origin: 12px 16px; transition: transform 500ms var(--ease-out); }\n.ch-ft.lk:not(.is-locked) .ch-tm__icon .lk__kh { transform: rotate(90deg); }\n.ch-ft.lk.is-locked .ch-tm__icon { animation: lk-pop 520ms var(--ease-out); }\n@keyframes lk-pop { 0% { transform: scale(1); } 40% { transform: scale(1.12); } 100% { transform: scale(1); } }\n/* a soft ripple from the icon when it locks */\n.ch-ft.lk.is-locked .lk__ring { animation: lk-ripple 700ms var(--ease-out); }\n@keyframes lk-ripple { 0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--c) 55%, transparent); } 100% { box-shadow: 0 0 0 16px transparent; } }\n.ch-ft.lk[data-state=\"attention\"] .lk__art { animation: lk-jam 1.6s ease-in-out infinite; }\n@keyframes lk-jam { 0%, 80%, 100% { transform: none; } 84% { transform: translateX(-2px); } 88% { transform: translateX(2px); } 92% { transform: translateX(-1px); } }\n.ch-ft.lk[data-state=\"unavailable\"] .lk__art { opacity: .08; filter: grayscale(1); }\n@media (prefers-reduced-motion: reduce) { .lk__art, .lk__art * { animation: none !important; } }\n\n/* AC card: same skeleton as the timer. The material is air in the mode's colour:\n   cool falls from the top, heat rises from the bottom, dry drifts sideways, fan only breezes. --pw = how hard it works. */\n.ch-ft.ac { --c: #3d8bff; --pw: 0; touch-action: pan-y; user-select: none; -webkit-user-select: none; background: var(--surface-off); transition: background 900ms var(--ease-out); }\n.ch-ft.ac.is-on { background: color-mix(in srgb, var(--surface) 86%, var(--c)); }\n[data-theme=\"dark\"] .ch-ft.ac.is-on { background: color-mix(in srgb, var(--surface) 88%, var(--c)); }\n.ac__haze { position: absolute; left: 0; right: 0; top: 0; height: 70%; pointer-events: none; opacity: 0; transition: opacity 1.2s var(--ease-out), top 1.2s var(--ease-out);\n  background: linear-gradient(180deg, color-mix(in srgb, var(--c) 24%, transparent), transparent); }\n.ch-ft.ac.is-on .ac__haze { opacity: calc(.35 + var(--pw) * .65); animation: ac-breathe 5s ease-in-out infinite; }\n.ch-ft.ac[data-mode=\"heat\"] .ac__haze { top: 30%; background: linear-gradient(0deg, color-mix(in srgb, var(--c) 24%, transparent), transparent); }\n@keyframes ac-breathe { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.12); } }\n.ac__haze { transform-origin: top; } .ch-ft.ac[data-mode=\"heat\"] .ac__haze { transform-origin: bottom; }\n.ac__wind { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; fill: none; stroke: color-mix(in srgb, var(--c) 60%, transparent); stroke-width: 1.4; stroke-linecap: round; vector-effect: non-scaling-stroke; opacity: 0; transition: opacity 1.2s var(--ease-out); }\n.ac__wind path { stroke-dasharray: 26 60; vector-effect: non-scaling-stroke; animation: ac-flow calc(7s - var(--pw) * 3s) linear infinite; }\n.ac__wind path:nth-child(2) { animation-delay: -2.4s; } .ac__wind path:nth-child(3) { animation-delay: -4.6s; }\n@keyframes ac-flow { from { stroke-dashoffset: 86; } to { stroke-dashoffset: -86; } }\n.ch-ft.ac.is-on .ac__wind { opacity: calc(.25 + var(--pw) * .5); }\n/* cool: the air drifts down; heat: up; dry and fan: sideways */\n.ch-ft.ac[data-mode=\"cool\"] .ac__wind { transform: rotate(8deg) scale(1.2); }\n.ch-ft.ac[data-mode=\"heat\"] .ac__wind { transform: rotate(-8deg) scale(1.2) scaleX(-1); }\n[data-theme=\"dark\"] .ch-ft.ac .ac__wind { stroke: color-mix(in srgb, var(--c) 70%, transparent); }\n/* the icon: a fan that spins with the work it is doing */\n.ch-ft.ac .ch-tm__icon { background: var(--surface) !important; color: var(--muted) !important; transition: color 800ms var(--ease-out); }\n.ch-ft.ac.is-on .ch-tm__icon { color: color-mix(in srgb, var(--c) 80%, var(--ink)) !important; }\n.ch-ft.ac .ch-tm__icon svg { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\n.ac__fan { transform-box: view-box; transform-origin: 12px 12px; }\n.ch-ft.ac.is-on .ac__fan { animation: ac-spin calc(3.2s - var(--pw) * 2s) linear infinite; }\n@keyframes ac-spin { to { transform: rotate(360deg); } }\n.ch-ft.ac .ch-tm__val b { transition: color 600ms var(--ease-out); }\n.ch-ft.ac:not(.is-on) .ch-tm__val b { color: var(--muted); }\n/* controls: modes use the timer's preset pills; \u2212/+ use its action row */\n.ch-ft.ac .ac__m button { min-width: 0; background: var(--surface); }\n.ch-ft.ac .ac__m button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); }\n.ch-ft.ac .ac__t .ch-btn { font-size: 20px; font-weight: 500; line-height: 1; }\n.ch-ft.ac .ac__t .ch-btn:disabled { opacity: .4; cursor: default; }\n.ch-ft.ac .ch-tm__act [data-plus] { display: block; }\n.ch-ft.ac.is-drag, .ch-ft.ac.is-drag * { transition: none !important; }\n.ch-ft.ac[data-state=\"unavailable\"] { background: var(--surface-off); }\n.ch-ft.ac[data-state=\"unavailable\"] .ac__wind, .ch-ft.ac[data-state=\"unavailable\"] .ac__haze { opacity: 0; }\n.ch-ft.ac[data-state=\"unavailable\"] .ac__fan { animation-play-state: paused; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.ac *, .ch-ft.ac { animation: none !important; } }\n\n/* Value roll (light %, AC \u00b0, lock word): out 170 ms, in 260 ms, no in-between numbers */\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val { transition: opacity 260ms var(--ease-out), transform 260ms var(--ease-out), filter 260ms var(--ease-out); }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-out-up { opacity: 0; transform: translateY(-28%); transition-duration: 170ms; transition-timing-function: ease-in; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-out-down { opacity: 0; transform: translateY(28%); transition-duration: 170ms; transition-timing-function: ease-in; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-out { opacity: 0; transform: scale(.96); filter: blur(2px); transition-duration: 170ms; transition-timing-function: ease-in; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-in-up { opacity: 0; transform: translateY(28%); transition: none; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-in-down { opacity: 0; transform: translateY(-28%); transition: none; }\n.ch-ft:is(.lx, .lk, .ac) .ch-tm__val.nv-in { opacity: 0; transform: scale(1.04); filter: blur(2px); transition: none; }\n\n\n/* No iPhone long-press menu, magnifier or text selection on cards and sheets: the long press is ours. */\n.ch-ft, .ch-ft *, .lx-sheet, .lx-sheet * { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; -webkit-tap-highlight-color: transparent; }\n.ch-ft img, .ch-ft svg { -webkit-user-drag: none; }\n\n/* AC sheet: the light's panel, in the mode's colour */\n.ac-sheet .lx__bulb svg { fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\n.ac-sheet.is-on .lx__bulb { color: #fff !important; background: var(--c) !important; box-shadow: 0 0 18px color-mix(in srgb, var(--c) 55%, transparent); }\n.ac-sheet.is-on .ac__fan { transform-box: view-box; transform-origin: 12px 12px; animation: ac-spin 2.4s linear infinite; }\n.ac-sheet .lx-sheet__h > div { flex: 1; min-width: 0; }\n.ac-sheet__pw { border: 0; font: inherit; font-size: 13px; font-weight: 600; min-height: 36px; padding: 0 14px; border-radius: var(--radius-pill); cursor: pointer; background: var(--surface-sunk); color: var(--ink); white-space: nowrap; }\n.ac-sheet__pw[aria-pressed=\"false\"] { background: var(--accent); color: var(--on-accent); }\n.ac-sheet .lx__vs b { color: #fff; text-shadow: 0 1px 2px rgb(0 0 0 / .2); }\n.ac-sheet:not(.is-on) .lx__vs b { color: var(--muted); text-shadow: none; }\n.ac-sheet .lx__vs i { background: linear-gradient(0deg, var(--c), color-mix(in srgb, var(--c) 55%, #fff)); }\n.ac-sheet .lx-sheet__moods button { color: #10202a; }\n.ac-sheet .lx-sheet__row button { background: var(--surface-sunk); color: var(--ink); }\n.ac-sheet .lx-sheet__row button[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); box-shadow: none; }\n.ac-sheet .lx-sheet__moods { margin-bottom: 14px; } .ac-sheet .lx-sheet__row { margin-bottom: 14px; }\n@media (max-height: 760px) { .ac-sheet .lx-sheet__moods button { height: 50px; } .ac-sheet .lx-sheet .lx__vs, .ac-sheet .lx__vs { height: 230px; } }\n\n/* ---------- Long-press sheets v3: ruler + rolling number (shared by light and AC) ---------- */\n.lx-sheet.rs .lx-sheet__h > div { flex: 1; min-width: 0; } .lx-sheet.rs .lx-sheet__h > div > span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.rs__pw { width: 44px; height: 44px; border-radius: 50%; border: 0; cursor: pointer; display: grid; place-items: center; background: var(--surface-sunk); color: var(--ink); flex: none; transition: background 300ms, color 300ms; }\n.rs__pw svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }\n.lx-sheet.rs:not(.is-on) .rs__pw { background: var(--accent); color: var(--on-accent); }\n.rs__big { text-align: center; margin-top: 10px; }\n.rs__wheel { position: relative; height: 84px; overflow: hidden; -webkit-mask: linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent); mask: linear-gradient(180deg, transparent, #000 22%, #000 78%, transparent); }\n.rs__wl { will-change: transform; transition: opacity 300ms ease; }\n.rs__wl span { display: block; height: 84px; line-height: 84px; font-size: 76px; font-weight: 700; letter-spacing: -3px; font-variant-numeric: tabular-nums; text-align: center; transform-origin: 50% 50%; }\n.rs__wtxt { position: absolute; inset: 0; display: grid; place-items: center; font-size: 76px; font-weight: 700; letter-spacing: -3px; color: var(--muted); opacity: 0; transition: opacity 300ms ease; }\n.rs__wheel.txt .rs__wl { opacity: 0; } .rs__wheel.txt .rs__wtxt { opacity: 1; }\n.rs__sub { font-size: 13px; color: var(--muted); margin-top: 4px; min-height: 18px; }\n.rs__ruler { position: relative; height: 78px; margin: 10px -20px 0; overflow: hidden; touch-action: none; cursor: grab; transition: opacity 400ms; -webkit-mask: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); mask: linear-gradient(90deg, transparent, #000 22%, #000 78%, transparent); }\n.rs__ruler.drag { cursor: grabbing; }\n.rs__tape { position: absolute; top: 10px; left: 0; height: 60px; will-change: transform; }\n.rs__t { position: absolute; top: 0; width: 0; height: 100%; --k: 0; }\n.rs__t::before { content: \"\"; position: absolute; left: -.75px; top: calc(4px - var(--k) * 4px); width: 1.5px; border-radius: 1px; height: calc(10px + var(--k) * 8px); background: color-mix(in srgb, var(--ink) calc(18% + var(--k) * 40%), transparent); }\n.rs__t.h::before { height: calc(14px + var(--k) * 10px); background: color-mix(in srgb, var(--ink) calc(26% + var(--k) * 44%), transparent); }\n.rs__t.m::before { width: 2px; left: -1px; height: calc(20px + var(--k) * 12px); background: color-mix(in srgb, var(--ink) calc(45% + var(--k) * 45%), transparent); }\n.rs__t em { position: absolute; top: 38px; left: 0; transform: translateX(-50%) scale(calc(1 + var(--k) * .22)); font-style: normal; font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; color: color-mix(in srgb, var(--ink) calc(40% + var(--k) * 60%), transparent); padding: 4px 6px; cursor: pointer; }\n.rs__needle { position: absolute; left: 50%; top: 4px; width: 3px; height: 38px; margin-left: -1.5px; border-radius: 2px; background: var(--nc, var(--c)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--surface) 90%, transparent), 0 0 14px color-mix(in srgb, var(--c) 70%, transparent); transition: background 600ms; transform-origin: 50% 0; }\n.rs__needle::after { content: \"\"; position: absolute; left: 50%; top: -5px; width: 9px; height: 9px; margin-left: -4.5px; border-radius: 50%; background: var(--nc, var(--c)); transition: background 600ms; }\n.rs__needle.tk { animation: rs-tk 140ms ease-out; } @keyframes rs-tk { 40% { transform: scaleY(1.12); } }\n.lx-sheet.rs:not(.is-on) .rs__ruler, .lx-sheet.rs.rs--fixed .rs__ruler { opacity: .4; pointer-events: none; }\n.lx-sheet.rs .lx-sheet__sec { margin: 16px 0 8px; }\n.rs__tiles { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 8px; }\n.rs__tile { border: 0; font: inherit; display: grid; justify-items: center; gap: 6px; padding: 12px 4px 10px; border-radius: var(--radius-sm); background: var(--surface-sunk); color: var(--ink-2); cursor: pointer; font-size: 12px; font-weight: 600; transition: background 400ms, color 400ms, transform 200ms, box-shadow 400ms; }\n.rs__tile[aria-pressed=\"true\"] { background: var(--mc); color: #fff; box-shadow: 0 6px 16px -6px var(--mc); }\n.rs__tile:active { transform: scale(.96); }\n.rs__ti { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }\n.rs__tone i { width: 22px; height: 22px; border-radius: 50%; background: var(--mc); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .08); }\n.rs__tone[aria-pressed=\"true\"] { background: var(--ink); color: var(--surface); box-shadow: none; }\n.rs__sws { display: flex; justify-content: space-between; gap: 6px; padding: 2px 2px 4px; }\n.rs__sws button { width: 40px; height: 40px; border-radius: 50%; border: 0; background: var(--mc); cursor: pointer; box-shadow: 0 0 0 0 var(--surface), 0 0 0 0 var(--ink); transition: box-shadow 260ms, transform 200ms; }\n.rs__sws button[aria-pressed=\"true\"] { box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); transform: scale(1.04); }\n.rs__sws button:active { transform: scale(.92); }\n.rs__sw { display: none; margin: 22px auto 6px; width: 132px; height: 200px; border: 0; border-radius: var(--radius-lg); background: var(--surface-sunk); position: relative; cursor: pointer; transition: background 400ms; }\n.rs__sw[aria-pressed=\"true\"] { background: color-mix(in srgb, var(--c) 40%, var(--surface-sunk)); }\n.rs__sw span { position: absolute; left: 10px; right: 10px; height: 86px; bottom: 10px; border-radius: calc(var(--radius-lg) - 10px); background: var(--surface); box-shadow: 0 6px 18px -6px rgb(0 0 0 / .25); transition: transform 420ms cubic-bezier(.3, 1.4, .5, 1); }\n.rs__sw[aria-pressed=\"true\"] span { transform: translateY(-94px); }\n.lx-sheet.rs.no-dim .rs__dim { display: none; } .lx-sheet.rs.no-dim .rs__sw { display: block; }\n.lx-sheet.rs.no-temp .rs__temp, .lx-sheet.rs.no-col .rs__col { display: none; }\n.lx-sheet.rs:not(.ac-sheet) { --nc: color-mix(in srgb, var(--c) 70%, var(--ink)); }\n.ac-sheet.rs.is-on .ac__bulb { background: var(--c); color: #fff; box-shadow: 0 0 18px color-mix(in srgb, var(--c) 50%, transparent); }\n@media (prefers-reduced-motion: reduce) { .rs__needle.tk { animation: none; } }\n\n/* sheet polish v3.1 */\n.rs__wl span small, .rs__wtxt small { font-size: .5em; font-weight: 600; letter-spacing: 0; margin-left: 2px; vertical-align: .62em; color: var(--ink-2); }\n.lx-sheet.rs:not(.ac-sheet) { --nc: var(--ink); }\n.lx-sheet.rs:not(.ac-sheet) .rs__needle { box-shadow: 0 0 0 3px color-mix(in srgb, var(--surface) 90%, transparent); }\n.lx-sheet.rs:not(.ac-sheet) .rs__needle::after { background: var(--c); box-shadow: 0 0 0 2px var(--surface), 0 0 0 3px color-mix(in srgb, var(--ink) 20%, transparent), 0 0 12px var(--c); width: 11px; height: 11px; margin-left: -5.5px; top: -6px; }\n.rs__sws { display: flex; align-items: flex-start; justify-content: space-between; gap: 0; padding: 0; }\n.rs__sws button { width: auto; height: auto; border-radius: 0; background: none; box-shadow: none; display: grid; justify-items: center; gap: 6px; padding: 0; border: 0; font: inherit; cursor: pointer; transform: none; }\n.rs__sws button i { width: 34px; height: 34px; border-radius: 50%; background: var(--mc); box-shadow: inset 0 0 0 1px rgb(0 0 0 / .07), 0 0 0 0 var(--surface), 0 0 0 0 var(--ink); transition: box-shadow 260ms var(--ease-out), transform 260ms var(--ease-out); }\n.rs__sws button span { font-size: 10.5px; font-weight: 500; color: var(--muted); transition: color 260ms; }\n.rs__sws button[aria-pressed=\"true\"] { box-shadow: none; transform: none; }\n.rs__sws button[aria-pressed=\"true\"] i { box-shadow: inset 0 0 0 1px rgb(0 0 0 / .07), 0 0 0 3px var(--surface), 0 0 0 5px var(--ink); }\n.rs__sws button[aria-pressed=\"true\"] span { color: var(--ink); font-weight: 600; }\n.rs__sws button:active i { transform: scale(.9); }\n.rs__sep { width: 1px; align-self: stretch; margin: 4px 0 20px; background: color-mix(in srgb, var(--ink) 12%, transparent); }\n.lx-sheet.rs.no-temp .rs__temp, .lx-sheet.rs.no-col .rs__hue { display: none; }\n.lx-sheet.rs.no-temp.no-col .rs__col { display: none; }\n.lx-sheet.rs.no-col .rs__sws, .lx-sheet.rs.no-temp .rs__sws { justify-content: flex-start; gap: 22px; }\n.lx-sheet.rs .lx-sheet__p { padding-bottom: calc(18px + env(safe-area-inset-bottom)); }\n/* press-and-hold feedback on cards */\n.ch-ft { transform: translateZ(0); transition: background var(--duration-state) var(--ease-out), transform 300ms cubic-bezier(.3, 1.4, .5, 1); }\n.ch-ft::before { content: \"\"; position: absolute; left: var(--px, 50%); top: var(--py, 50%); width: 260%; aspect-ratio: 1; border-radius: 50%; pointer-events: none; z-index: 0; translate: -50% -50%; scale: 0; opacity: 0; background: radial-gradient(closest-side, color-mix(in srgb, var(--ink) 10%, transparent), color-mix(in srgb, var(--ink) 4%, transparent) 70%, transparent); transition: scale 250ms ease-out, opacity 250ms ease-out; }\n.ch-ft.is-pressing { transform: scale(.955); transition: background var(--duration-state) var(--ease-out), transform 470ms cubic-bezier(.4, 0, .2, 1); }\n.ch-ft.is-pressing::before { scale: 1; opacity: 1; transition: scale 470ms cubic-bezier(.4, 0, .2, 1), opacity 120ms ease-out; }\n.ch-ft.is-held { animation: ch-held 420ms cubic-bezier(.3, 1.5, .5, 1); }\n@keyframes ch-held { 0% { transform: scale(.955); } 55% { transform: scale(1.03); } 100% { transform: scale(1); } }\n@media (prefers-reduced-motion: reduce) { .ch-ft.is-pressing { transform: none; } .ch-ft.is-held { animation: none; } }\n\n/* One radius system (strict): cards --radius-tile 22 \u00b7 sheets and boards --radius-lg 28 \u00b7 blocks inside them --radius-sm 14 \u00b7 pills and round buttons fully round.\n   clip-path makes iOS Safari clip the corners even while something inside is animating (overflow:hidden alone can leak square corners there). */\n.ch-ft, .ch-tile, .ch-card, .ch-room, .ch-alert { clip-path: inset(0 round var(--radius-tile)); }\n.ch-tv .ch-card { clip-path: inset(0 round var(--radius-lg)); }\n\n/* ---------- Humidifier card: AC skeleton, mist material ---------- */\n.ch-ft.hm { --c: #22a9d4; }\n.hm__mist { position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 1.2s var(--ease-out); }\n.ch-ft.hm.is-on .hm__mist { opacity: calc(.35 + var(--pw) * .65); }\n.hm__mist::before { content: \"\"; position: absolute; left: 0; right: 0; bottom: 0; height: 60%; background: linear-gradient(0deg, color-mix(in srgb, var(--c) 22%, transparent), transparent); animation: ac-breathe 6s ease-in-out infinite; transform-origin: bottom; }\n.hm__mist i { position: absolute; bottom: -24%; width: 34%; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 30%, #fff 20%), transparent); filter: blur(6px); opacity: 0;\n  animation: hm-rise calc(9s - var(--pw) * 4.5s) linear infinite; }\n.hm__mist i:nth-child(1) { left: 6%; animation-delay: 0s; } .hm__mist i:nth-child(2) { left: 30%; width: 26%; animation-delay: -1.8s; } .hm__mist i:nth-child(3) { left: 52%; width: 40%; animation-delay: -3.6s; }\n.hm__mist i:nth-child(4) { left: 72%; width: 24%; animation-delay: -5.4s; } .hm__mist i:nth-child(5) { left: 18%; width: 30%; animation-delay: -7.2s; }\n@keyframes hm-rise { 0% { transform: translate3d(0, 0, 0) scale(.6); opacity: 0; } 20% { opacity: .9; } 70% { opacity: .5; } 100% { transform: translate3d(8%, -230%, 0) scale(1.35); opacity: 0; } }\n[data-theme=\"dark\"] .hm__mist i { background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 45%, transparent), transparent); }\n.ch-ft.hm.is-on .hm__w { animation: hm-wave 2.6s ease-in-out infinite; transform-box: view-box; transform-origin: 12px 14.6px; }\n@keyframes hm-wave { 50% { transform: translateY(-1px) scaleX(1.12); } }\n.ch-ft.hm[data-state=\"unavailable\"] .hm__mist { opacity: 0; }\n.ch-ft.hm[data-state=\"attention\"] .hm__mist i { animation-play-state: paused; }\n@media (prefers-reduced-motion: reduce) { .hm__mist i, .hm__mist::before { animation: none !important; } }\n.ch-ft:is(.hm) .ch-tm__val.nv-in { filter: blur(2px); }\n.hm-sheet.is-on .lx__bulb svg path:first-child { fill: color-mix(in srgb, #fff 25%, transparent); }\n.ch-ft.hm.is-dry .hm__mist { opacity: 0; } .ch-ft.hm.is-dry .hm__w { animation: none; }\n/* three modes: always one row of three, never a lonely third pill */\n.ch-ft.hm .ch-tm__presets.ac__m { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n@container (max-width: 205px) { .ch-ft.hm .ac__m button { padding-inline: 0; font-size: 12px; letter-spacing: -.1px; } }\n@container (max-width: 149px) { .ch-ft.hm .ch-tm__presets.ac__m { display: none; } } /* 2 wide: \u2212/+ only; mode lives in the hold sheet */\n.ch-ft.hm.is-dry { background: var(--surface-off); } .ch-ft.hm.is-dry .ch-tm__icon { color: var(--warn) !important; }\n\n/* ---------- Robot vacuum card: AC skeleton, path material ---------- */\n.ch-ft.vc { --c: #8b6cf0; --vp: 0; --bx: 8%; --by: 86.6%; touch-action: manipulation; }\n.ch-ft.vc[data-mode=\"docked\"] { background: var(--surface-off); }\n.vc__fx { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }\n.vc__brush { --bs: max(130px, 115cqmin); position: absolute; right: calc(var(--bs) * -.36); bottom: calc(var(--bs) * -.36); width: var(--bs); height: var(--bs); opacity: 0; transform: scale(.6); transition: opacity 700ms var(--ease-out), transform 900ms cubic-bezier(.2, .8, .2, 1); }\n.ch-ft.vc.is-on .vc__brush { opacity: 1; transform: scale(1); }\n.vc__spin { display: block; width: 100%; height: 100%; }\n.vc__brush svg { display: block; width: 100%; height: 100%; fill: none; stroke: color-mix(in srgb, var(--c) 45%, transparent); stroke-width: 2.4; stroke-linecap: round; }\n.vc__dust i { position: absolute; width: max(3px, 1.6cqmin); height: max(3px, 1.6cqmin); border-radius: 50%; background: color-mix(in srgb, var(--c) 55%, var(--ink)); opacity: 0; }\n.ch-ft.vc[data-mode=\"cleaning\"]:not([data-state=\"unavailable\"], [data-state=\"noresp\"]) .vc__dust i { animation: vc-dust 2.4s cubic-bezier(.5, 0, .9, .4) infinite; }\n@keyframes vc-dust { 0% { opacity: 0; transform: translate(0, 0) scale(1); } 15% { opacity: .9; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(.3); } }\n.ch-ft.vc[data-mode=\"stuck\"] .vc__brush { animation: vc-stuck 1.6s ease-in-out infinite; }\n@keyframes vc-stuck { 0%, 100% { translate: 0 0; } 20% { translate: -2px 0; } 40% { translate: 2px 0; } 60% { translate: -1px 0; } }\n.ch-ft.vc[data-state=\"unavailable\"] .vc__fx { opacity: 0; }\n.ch-ft.vc .vc__eye { fill: currentColor; stroke: none; }\n.ch-ft.vc.is-on .ch-tm__icon { color: color-mix(in srgb, var(--c) 80%, var(--ink)) !important; }\n.ch-ft.vc[data-mode=\"docked\"] .ch-tm__icon { color: var(--muted) !important; }\n.ch-ft.vc .ch-tm__icon { position: relative; }\n.ch-ft.vc .ch-tm__val b { color: var(--ink); }\n.ch-ft.vc[data-mode=\"docked\"] .ch-tm__val b { color: var(--ink-2); }\n.ch-ft.vc[data-mode=\"stuck\"] .ch-tm__val b { color: color-mix(in srgb, var(--c) 70%, var(--ink)); }\n.ch-ft.vc .vc__a .ch-btn { font-size: 14px; }\n.ch-ft.vc .vc__a .ch-btn:disabled { opacity: .4; cursor: default; }\n.ch-ft.vc .ch-tm__presets.vc__r { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n@container (max-width: 205px) { .ch-ft.vc .ch-tm__presets.vc__r { display: none; } } /* rooms need room: 4+ wide, else the hold sheet */\n@container (max-width: 149px) { .ch-ft.vc .ch-tm__presets.vc__r { display: none; } }\n@media (prefers-reduced-motion: reduce) { .ch-ft.vc *, .ch-ft.vc *::after { animation: none !important; transition-duration: 0ms !important; } }\n.ch-ft.vc .ch-tm__val b { font-size: min(var(--bs), 16cqw); letter-spacing: -.02em; }\n/* vacuum sheet */\n.vc-sheet__bat { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: 13px; color: var(--muted); }\n.vc-sheet__bat i { flex: 1; height: 6px; border-radius: var(--radius-pill); background: linear-gradient(90deg, var(--c) calc(var(--bat) * 100%), var(--surface-sunk) 0); transition: background 600ms; }\n.vc-sheet__rooms { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n.vc-sheet__room { justify-items: start; text-align: left; padding: 12px; gap: 2px; }\n.vc-sheet__room b { font-size: 13px; } .vc-sheet__room small { font-size: 11px; font-weight: 500; opacity: .7; }\n.vc-sheet__room:disabled { opacity: .5; cursor: default; }\n.vc-sheet__lv { display: flex; align-items: flex-end; gap: 2px; height: 16px; }\n.vc-sheet__lv i { width: 4px; border-radius: 2px; background: currentColor; opacity: .3; } .vc-sheet__lv i.on { opacity: 1; }\n.vc-sheet__lv i:nth-child(1) { height: 5px; } .vc-sheet__lv i:nth-child(2) { height: 8px; } .vc-sheet__lv i:nth-child(3) { height: 12px; } .vc-sheet__lv i:nth-child(4) { height: 16px; }\n.vc-parts { display: flex; flex-direction: column; gap: 8px; }\n.vc-part { display: grid; gap: 8px; padding: 12px 14px; border-radius: var(--radius-sm); background: var(--surface-sunk); }\n.vc-part__t { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-size: 13px; }\n.vc-part__t b { font-weight: 600; } .vc-part__t span { color: var(--muted); font-variant-numeric: tabular-nums; }\n.vc-part i { height: 5px; border-radius: var(--radius-pill); background: linear-gradient(90deg, var(--c) calc(var(--p) * 100%), color-mix(in srgb, var(--muted) 18%, transparent) 0); }\n.vc-part.is-worn .vc-part__t span { color: var(--warn); font-weight: 600; }\n.vc-part.is-worn i { background: linear-gradient(90deg, var(--warn) calc(var(--p) * 100%), color-mix(in srgb, var(--muted) 18%, transparent) 0); }\n.vc-part__reset { justify-self: start; border: 0; border-radius: var(--radius-pill); padding: 8px 14px; font: inherit; font-size: 13px; font-weight: 600; background: var(--ink); color: var(--surface); cursor: pointer; }\n.vc-part__reset:active { transform: scale(.97); }\n.vc-sheet__go { display: flex; gap: 8px; margin-top: 18px; }\n.vc-sheet__main { flex: 1; min-height: 52px; border: 0; border-radius: var(--radius-pill); background: var(--accent); color: var(--on-accent); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; transition: transform 200ms; }\n.vc-sheet__home { min-height: 52px; padding: 0 18px; border: 0; border-radius: var(--radius-pill); background: var(--surface-sunk); color: var(--ink); font: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }\n.vc-sheet__main:active, .vc-sheet__home:active { transform: scale(.97); }\n.vc-sheet .vc__eye { fill: currentColor; stroke: none; }\n.ch-ft.vc .vc__a .ch-btn.ch-btn--primary { background: var(--accent); color: var(--on-accent); }\n@container (max-width: 149px) { .ch-ft.vc .vc__a [data-vdock] { display: none; } }\n\n/* ---------- Pet feeder card: AC skeleton, kibble material ---------- */\n.ch-ft.fd { --c: #e8964a; }\n.ch-ft.fd.is-on { background: color-mix(in srgb, var(--surface) 90%, var(--c)); }\n[data-theme=\"dark\"] .ch-ft.fd.is-on { background: color-mix(in srgb, var(--surface) 90%, var(--c)); }\n.ch-ft.fd.is-empty { background: var(--surface-off); } .ch-ft.fd.is-empty .ch-tm__icon { color: var(--warn) !important; }\n.ch-ft.fd .ch-tm__icon svg circle { fill: currentColor; stroke: none; }\n.fd__fx { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }\n.fd__fx { --ink-c: color-mix(in srgb, var(--c) 55%, #5a3410); --w: max(54px, 40cqmin); }\n[data-theme=\"dark\"] .fd__fx { --ink-c: color-mix(in srgb, var(--c) 85%, #000); }\n.fd__kib { position: absolute; right: calc(var(--w) * .5 + 4cqmin); top: calc(50% + var(--w) * .2); width: 0; height: 0; }\n.fd__kib i { position: absolute; left: var(--x); top: var(--y); width: max(6px, 3.4cqmin); aspect-ratio: 1.3; margin: calc(max(6px, 3.4cqmin) / -2); border-radius: 45%; background: var(--ink-c); opacity: 0; transform: rotate(var(--r)); }\n.fd__kib i:nth-child(3n) { background: color-mix(in srgb, var(--ink-c) 80%, #fff); }\n.ch-ft.fd.is-feeding .fd__kib i { animation: fd-kb 5.2s both; }\n@keyframes fd-kb { 0% { opacity: 0; transform: translateY(-70cqh) rotate(0); } 9% { opacity: 1; transform: translateY(0) rotate(var(--r)); } 11% { transform: translateY(-3px) rotate(var(--r)); } 13% { transform: translateY(0) rotate(var(--r)); } 82% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--r)); } }\n.fd__cat { position: absolute; right: 0; top: calc(50% - var(--w) * .45); width: var(--w); height: calc(var(--w) * .9); transform: translateX(105%); color: var(--ink-c); }\n.fd__cat svg { width: 100%; height: 100%; overflow: visible; transform: rotate(-90deg); }\n.fd__head { fill: color-mix(in srgb, var(--c) 34%, transparent); }\n.fd__ear { transform-box: fill-box; transform-origin: 0% 100%; }\n.fd__eye { fill: var(--ink-c); transform-box: fill-box; transform-origin: center; }\n.fd__nose { fill: none; stroke: var(--ink-c); stroke-width: 1.4; stroke-linecap: round; stroke-linejoin: round; opacity: .7; }\n.ch-ft.fd.is-feeding .fd__cat { animation: fd-peek 5.2s cubic-bezier(.3, 1.3, .5, 1) both; }\n@keyframes fd-peek { 0%, 16% { transform: translateX(105%); } 30% { transform: translateX(42%); } 84% { transform: translateX(42%); } 100% { transform: translateX(105%); } }\n.ch-ft.fd.is-feeding .fd__eye { animation: fd-blink 5.2s both; }\n@keyframes fd-blink { 0%, 46%, 51%, 100% { transform: none; } 48.5% { transform: scaleY(.1); } }\n.ch-ft.fd.is-feeding .fd__ear { animation: fd-ear 5.2s both; }\n@keyframes fd-ear { 0%, 60%, 70%, 100% { transform: none; } 65% { transform: rotate(14deg); } }\n.ch-ft.fd.is-feeding .ch-tm__icon svg { animation: fd-shake .5s ease-in-out 3; transform-origin: 50% 70%; }\n@keyframes fd-shake { 25% { transform: rotate(-6deg); } 75% { transform: rotate(6deg); } }\n.ch-ft.fd .ch-tm__presets.fd__m { grid-template-columns: repeat(3, minmax(0, 1fr)); }\n.ch-ft.fd .fd__m button { font-variant-numeric: tabular-nums; position: relative; }\n.ch-ft.fd .fd__m button.is-done { color: var(--muted); }\n.ch-ft.fd .fd__m button.is-done::after { content: \"\"; display: inline-block; width: .35em; height: .65em; margin-left: .4em; border: solid currentColor; border-width: 0 2px 2px 0; transform: translateY(-.1em) rotate(45deg); }\n.ch-ft.fd .fd__m button.is-skip { text-decoration: line-through; color: var(--muted); }\n@container (max-width: 205px) { .ch-ft.fd .ch-tm__presets.fd__m { display: none; } }\n@container (max-width: 149px) { .ch-ft.fd .ch-tm__presets.fd__m { display: none; } .ch-ft.fd .fd__a [data-fskip] { display: none; } }\n.ch-ft.fd .fd__a .ch-btn.ch-btn--primary { background: var(--accent); color: var(--on-accent); }\n.ch-ft.fd .fd__a .ch-btn:disabled { opacity: .4; cursor: default; }\n.ch-ft.fd.is-nudge { animation: fd-nudge 380ms ease-in-out; } @keyframes fd-nudge { 30% { transform: translateX(-3px); } 60% { transform: translateX(3px); } }\n.ch-ft.fd[data-state=\"unavailable\"] .fd__fx { opacity: .4; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.fd *, .ch-ft.fd { animation: none !important; } }\n/* feeder sheet */\n.fd-sheet .lx__bulb svg circle { fill: currentColor; stroke: none; }\n.fd-sheet .rs__wl span small, .fd-sheet .rs__wtxt small { font-size: .3em; vertical-align: .9em; }\n.fd-sheet .rs__wl span { font-size: 64px; }\n.fd-sheet__go { width: 100%; margin-top: 16px; }\n.fd-sheet__go:disabled { opacity: .45; cursor: default; }\n.fd-sheet__food { display: flex; align-items: center; gap: 10px; margin-top: 14px; font-size: 13px; color: var(--muted); }\n.fd-sheet__food[hidden] { display: none; }\n.fd-sheet__food.is-text i { display: none; }   /* a level like \"Normal\" isn't an amount, so no bar */\n.fd-sheet__food i { flex: 1; height: 6px; border-radius: var(--radius-pill); background: linear-gradient(90deg, var(--c) calc(var(--food) * 100%), var(--surface-sunk) 0); }\n.fd-sheet__meals { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }\n.fd-sheet__meal { justify-items: start; text-align: left; padding: 12px; gap: 2px; }\n.fd-sheet__meal b { font-size: 17px; font-variant-numeric: tabular-nums; } .fd-sheet__meal small { font-size: 11px; font-weight: 500; opacity: .75; }\n.fd-sheet__meal.is-skip b { text-decoration: line-through; }\n.fd-sheet__meal:disabled { opacity: .55; cursor: default; }\n.fd-sheet.rs .rs__needle { --nc: var(--ink); }\n@container (max-width: 149px) { .fd__kib { right: calc(var(--w) * .3); top: calc(50% + var(--w) * .42); } .fd__kib i { width: 5px; margin: -2.5px; } }\n\n/* ---------- Presence card: AC skeleton, home-halo material ---------- */\n.ch-ft.pr { --c: #3fae7a; }\n.ch-ft.pr.is-on { background: color-mix(in srgb, var(--surface) 91%, var(--c)); }\n.ch-ft.pr .ch-tm__icon svg circle { fill: currentColor; stroke: none; }\n.ch-ft.pr .ch-tm__big { grid-template-columns: auto auto; column-gap: max(14px, 7cqmin); }\n.ch-ft.pr .ch-tm__big > .pr__map { grid-area: 1 / 2; align-self: center; justify-self: start; }\n.pr__map { --w: clamp(36px, 30cqmin, 112px); position: relative; width: var(--w); height: var(--w); pointer-events: none; margin: calc(var(--w) * .12) calc(var(--w) * .12) 0 calc(var(--w) * .2); }\n.pr__halo { position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle, color-mix(in srgb, var(--c) 30%, transparent) 0 45%, color-mix(in srgb, var(--c) 0%, transparent) 71%); transition: background 900ms var(--ease-out), transform 900ms var(--ease-out); animation: pr-breathe 6s ease-in-out infinite; }\n@keyframes pr-breathe { 50% { transform: scale(1.06); } }\n.pr__ring { position: absolute; inset: 14%; border-radius: 50%; border: 1.5px solid color-mix(in srgb, var(--c) 45%, transparent); transition: border-color 900ms; }\n.ch-ft.pr.is-off .pr__halo { animation: none; transform: scale(.9); background: radial-gradient(circle, color-mix(in srgb, var(--ink) 6%, transparent) 0 45%, transparent 71%); }\n.ch-ft.pr.is-off .pr__ring { border-style: dashed; border-color: color-mix(in srgb, var(--ink) 20%, transparent); }\n.ch-ft.pr.is-away .pr__ring { border-color: color-mix(in srgb, var(--ink) 35%, transparent); }\n.pr__av { --s: max(15px, calc(var(--w) * .3)); --k: 1; position: absolute; left: calc(50% + var(--ax, 0) * var(--k) * var(--w) - var(--s) / 2); top: calc(50% + var(--ay, 0) * var(--k) * var(--w) - var(--s) / 2); width: var(--s); height: var(--s); border-radius: 50%;\n  display: grid; place-items: center; background: var(--pc); color: #fff; font-weight: 700; font-size: calc(var(--s) * .46); line-height: 1; box-shadow: 0 0 0 2px var(--surface), 0 4px 10px -4px var(--pc);\n  transition: left 1400ms cubic-bezier(.3, .9, .3, 1), top 1400ms cubic-bezier(.3, .9, .3, 1), opacity 700ms, filter 700ms; }\n.pr__av.is-out { opacity: .55; filter: saturate(.55); }\n.pr__av.is-coming { opacity: 1; filter: none; animation: pr-bob 1.6s ease-in-out infinite; }\n@keyframes pr-bob { 50% { translate: 0 -2px; } }\n.pr__trail { position: absolute; left: 50%; top: 50%; height: 2px; margin-top: -1px; width: calc(var(--len, 0) * var(--w)); transform-origin: 0 50%; transform: rotate(var(--ang)) translateX(calc(var(--w) * .38)); opacity: 0;\n  background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--c) 70%, var(--ink)) 0 4px, transparent 4px 8px); background-size: 8px 2px; transition: opacity 500ms, width 1400ms cubic-bezier(.3, .9, .3, 1); }\n.pr__trail.is-on { opacity: .7; animation: pr-march .7s linear infinite; }\n@keyframes pr-march { to { background-position: -8px 0; } }\n.ch-ft.pr.is-arrive .pr__ring { animation: pr-ripple 1.6s var(--ease-out); }\n.ch-ft.pr.is-arrive .pr__halo { animation: pr-glow 1.6s var(--ease-out); }\n@keyframes pr-ripple { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.7); opacity: 0; } }\n@keyframes pr-glow { 30% { transform: scale(1.18); } }\n.ch-ft.pr .ch-tm__presets.pr__p { grid-template-columns: repeat(2, minmax(0, 1fr)); }\n.ch-ft.pr .pr__p button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 0; }\n.ch-ft.pr .pr__p button span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.ch-ft.pr .pr__p button i { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--pc); }\n.ch-ft.pr .pr__p button.is-out i { background: transparent; box-shadow: inset 0 0 0 1.5px var(--pc); }\n.ch-ft.pr .pr__p button[aria-pressed] { background: var(--surface); color: var(--ink-2); }\n@container (max-width: 205px) { .ch-ft.pr .ch-tm__presets.pr__p { display: none; } }\n@container (max-width: 149px) { .ch-ft.pr .pr__a [data-pmode=\"guests\"] { display: none; } }\n.ch-ft.pr .pr__a .ch-btn { font-size: 14px; }\n.ch-ft.pr .pr__a .ch-btn.ch-btn--primary { background: var(--accent); color: var(--on-accent); }\n.ch-ft.pr[data-state=\"unavailable\"] .pr__map { opacity: .4; }\n.ch-ft.pr[data-state=\"unavailable\"] .pr__av, .ch-ft.pr[data-state=\"unavailable\"] .pr__halo { animation: none; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.pr *, .ch-ft.pr { animation: none !important; transition-duration: 0ms !important; } }\n/* presence sheet */\n.pr-sheet .lx__bulb svg circle { fill: currentColor; stroke: none; }\n.pr-sheet__ppl { display: grid; gap: 8px; margin: 18px 0; }\n.pr-sheet__row { display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: var(--radius-sm); background: var(--surface-sunk); }\n.pr-sheet__row .pr__av { position: static; --s: 40px; flex: none; transition: none; }\n.pr-sheet__row.is-out .pr__av { opacity: .6; filter: saturate(.6); }\n.pr-sheet__row > div:nth-child(2) { flex: 1; min-width: 0; }\n.pr-sheet__row b { display: block; font-size: 15px; } .pr-sheet__row span:not(.pr__av) { display: block; font-size: 13px; color: var(--ink-2); }\n.pr-sheet__r { display: grid; justify-items: end; gap: 2px; text-align: right; } .pr-sheet__r small { font-size: 11px; color: var(--muted); white-space: nowrap; }\n.pr-sheet__modes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }\n.pr-sheet__mode { justify-items: start; text-align: left; padding: 12px; gap: 2px; }\n.pr-sheet__mode b { font-size: 14px; } .pr-sheet__mode small { font-size: 11px; font-weight: 500; opacity: .75; line-height: 1.3; }\n.ch-ft.pr .pr__p em { font-style: normal; }\n@container (max-width: 269px) { .ch-ft.pr .pr__p em { display: none; } }\n@container (max-width: 149px) { .ch-ft.pr .ch-tm__val span { display: none; } }\n@container (max-height: 149px) { .ch-ft.pr .pr__av.is-out { --k: .66; } .ch-ft.pr .pr__trail { display: none; } }\n\n/* ---------- TV card: AC skeleton, ambilight material ---------- */\n.ch-ft.tv { --c: #ff4b4b; --c2: #ff9d5c; }\n.ch-ft.tv.is-on { background: color-mix(in srgb, var(--surface) 93%, var(--c)); }\n.ch-ft.tv.is-off { background: var(--surface-off); }\n.tv__fx { position: absolute; inset: 0; pointer-events: none; overflow: hidden; z-index: 0; }\n/* floating notes: they rise beside the volume and sway away; louder = more of them */\n.tv__nt { position: absolute; left: var(--x0); top: var(--y0); font-size: var(--s); line-height: 1; font-weight: 700; color: var(--c); opacity: 0; animation: tv-note var(--d) ease-out both; }\n@keyframes tv-note { 0% { opacity: 0; transform: translate(0, 0) scale(.6) rotate(0); } 15% { opacity: .9; } 50% { transform: translate(calc(var(--dx) * .5 + 6px), calc(var(--h) * -.5)) scale(1) rotate(8deg); } 100% { opacity: 0; transform: translate(var(--dx), calc(var(--h) * -1)) scale(1) rotate(-6deg); } }\n.tv__mute { position: absolute; right: 14%; top: 42%; font-size: max(15px, 12cqmin); line-height: 1; font-weight: 700; color: var(--muted); opacity: 0; transition: opacity 400ms; }\n.tv__mute::after { content: \"\"; position: absolute; left: -3px; right: -3px; top: 50%; height: 2px; border-radius: 2px; background: currentColor; transform: rotate(-35deg); }\n.ch-ft.tv.is-on.is-mute .tv__mute { opacity: .8; }\n.ch-ft.tv .ch-tm__icon svg rect { transition: fill 600ms; }\n.ch-ft.tv.is-on .ch-tm__icon { color: var(--c) !important; }\n.ch-ft.tv .ch-tm__presets.tv__p { display: flex; }\n/* carousels: TV apps on the card and in the sheet (the room's light row has its own rules) */\n.ch-car { display: flex; gap: var(--space-8); overflow-x: auto; overflow-y: hidden; scrollbar-width: none; touch-action: pan-x pan-y; overscroll-behavior-x: contain; margin-inline: -14px; padding-inline: 14px; --fl: 0px; --fr: 0px;\n  -webkit-mask: linear-gradient(90deg, transparent, #000 var(--fl), #000 calc(100% - var(--fr)), transparent); mask: linear-gradient(90deg, transparent, #000 var(--fl), #000 calc(100% - var(--fr)), transparent); }\n.ch-car::-webkit-scrollbar { display: none; }\n.ch-car.more-l { --fl: 28px; } .ch-car.more-r { --fr: 28px; }\n.ch-car > button { flex: 1 1 0; min-width: 0; }\n.ch-ft.tv .tv__p[data-many] > button { flex: 0 0 calc((100% - 3 * var(--space-8)) / 3.3); }\n.tv-sheet__apps.ch-car { margin-inline: -20px; padding-inline: 20px; }\n.tv-sheet__apps[data-many] > button { flex: 0 0 calc((100% - 3 * var(--space-8)) / 4.3); }\n@container (max-width: 205px) { .ch-ft.tv .ch-tm__presets.tv__p { display: none; } }\n.ch-ft.tv .ac__t .ch-btn:disabled { opacity: .4; cursor: default; }\n.ch-ft.tv[data-state=\"unavailable\"] .tv__fx { opacity: 0; }\n@media (prefers-reduced-motion: reduce) { .ch-ft.tv *, .ch-ft.tv { animation: none !important; } }\n/* TV sheet: ruler for volume, then a remote: round d-pad with OK, and Back, Home, Play/Pause, Mute keys */\n.tv-rm { display: grid; grid-template-columns: auto 1fr; gap: 16px; align-items: center; margin: 18px 0 18px; }\n.tv-rm__pad { position: relative; width: 168px; height: 168px; border-radius: 50%; background: var(--surface-sunk); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--ink) 6%, transparent); }\n.tv-rm__d { position: absolute; width: 56px; height: 56px; border: 0; border-radius: 50%; background: transparent; color: var(--ink-2); display: grid; place-items: center; cursor: pointer; -webkit-tap-highlight-color: transparent; }\n.tv-rm__d svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }\n.tv-rm__up { left: 56px; top: 2px; } .tv-rm__down { left: 56px; bottom: 2px; } .tv-rm__left { left: 2px; top: 56px; } .tv-rm__right { right: 2px; top: 56px; }\n.tv-rm__ok { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; margin: -32px; border: 0; border-radius: 50%; background: var(--surface); color: var(--ink); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 14px -6px rgb(0 0 0 / .25), 0 0 0 1px color-mix(in srgb, var(--ink) 6%, transparent); transition: transform 160ms; }\n.tv-rm__keys { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n.tv-rm__k { border: 0; border-radius: var(--radius-sm); background: var(--surface-sunk); color: var(--ink); min-height: 72px; display: grid; place-items: center; align-content: center; gap: 4px; font: inherit; cursor: pointer; transition: transform 160ms, background 300ms; }\n.tv-rm__k svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }\n.tv-rm__k[data-stplay] svg path { fill: currentColor; }\n.tv-rm__k small { font-size: 11px; font-weight: 600; color: var(--muted); }\n.tv-rm__k[aria-pressed=\"true\"] { background: var(--accent); color: var(--on-accent); } .tv-rm__k[aria-pressed=\"true\"] small { color: inherit; opacity: .8; }\n.tv-rm button:active { transform: scale(.94); }\n.tv-rm button:disabled { opacity: .4; cursor: default; }\n.tv-rm__d.is-hit::before, .tv-rm__ok.is-hit::after, .tv-rm__k.is-hit::after { content: \"\"; position: absolute; inset: 0; border-radius: inherit; background: color-mix(in srgb, var(--c) 30%, transparent); animation: tv-hit 380ms ease-out both; pointer-events: none; }\n.tv-rm__k { position: relative; }\n@keyframes tv-hit { from { opacity: 1; } to { opacity: 0; } }\n@media (max-width: 360px) { .tv-rm { grid-template-columns: 1fr; justify-items: center; } .tv-rm__keys { grid-template-columns: repeat(4, 1fr); width: 100%; } }\n.tv-ic { width: 22px; height: 22px; fill: var(--ac, currentColor); display: block; transition: fill 300ms var(--ease-out), color 300ms var(--ease-out); }\n.tv-ic--mono { width: auto; height: auto; font-weight: 800; font-size: 16px; letter-spacing: -.02em; color: var(--ac, currentColor); line-height: 1; }\n.tv-ic--line { fill: none; stroke: var(--ac, currentColor); stroke-width: 2.6; }\n.tv-ic--img { object-fit: contain; border-radius: 6px; }\n.ch-ft.tv .tv__p button[aria-pressed=\"true\"] .tv-ic--line, .tv-sheet .rs__tile[aria-pressed=\"true\"] .tv-ic--line { fill: none; stroke: currentColor; }\n.tv-ic--txt { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.ch-ft.tv .tv__p button { display: inline-flex; align-items: center; justify-content: center; }\n.ch-ft.tv .tv__p button[aria-pressed=\"true\"] .tv-ic, .tv-sheet .rs__tile[aria-pressed=\"true\"] .tv-ic { fill: currentColor; color: currentColor; }\n/* the sheet's apps: a dock of icons, four to a row */\n.tv-sheet__app { min-height: 58px; display: flex; align-items: center; justify-content: center; padding: 0; }\n.tv-sheet__app .tv-ic { width: 26px; height: 26px; }\n.tv-sheet__app .tv-ic--mono { font-size: 19px; }\n.tv-sheet .rs__wl span small, .tv-sheet .rs__wtxt small { font-size: .3em; vertical-align: .9em; }\n.tv-sheet .rs__wl span { font-size: 64px; }\n\n/* Room sheet: one light card per row. The list scrolls in JS (rsSwipe), so a pull down at the top can close the sheet like iOS. */\n.rm-sheet .lx-sheet__p { max-height: 90vh; display: flex; flex-direction: column; background: var(--bg); }   /* page colour, so off cards stand out like on the dashboard */\n.rm-sheet.is-on .lx__bulb { background: color-mix(in srgb, var(--c, #ffb547) 30%, var(--surface)); color: color-mix(in srgb, var(--c, #ffb547) 70%, var(--ink)); }\n.rm-sheet__grid { display: flex; flex-direction: column; gap: 8px; margin: 16px -20px 0; padding: 0 20px 4px; overflow: hidden; min-height: 0; overscroll-behavior: contain; }\n.rm-sheet__grid > div { flex: none; min-width: 0; height: 120px; border-radius: var(--radius-tile); }\n.rm-sheet__grid calm-home-card { touch-action: none; }\n";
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
