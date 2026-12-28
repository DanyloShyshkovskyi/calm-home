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
