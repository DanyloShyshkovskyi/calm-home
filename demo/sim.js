/* Simulated Home Assistant for the demo: a handful of devices that answer service calls like the real thing. */
window.SIM = (function () {
  var now = function () { return new Date().toISOString(); }, ago = function (m) { return new Date(Date.now() - m * 60000).toISOString(); };
  var fin = new Date(Date.now() + 42 * 60000).toISOString();
  function S(state, attrs, m) { return { state: state, attributes: attrs || {}, last_changed: ago(m || 5), last_updated: ago(m || 5), context: { id: 'c', user_id: null, parent_id: 'auto1' } }; }
  var states = {
    'light.strip': S('on', { friendly_name: 'Light strip', brightness: 153, color_mode: 'color_temp', color_temp_kelvin: 2700, supported_color_modes: ['color_temp', 'hs'] }),
    'light.lamp': S('off', { friendly_name: 'Desk lamp', supported_color_modes: ['onoff'] }),
    'light.garland': S('off', { friendly_name: 'Garland by the window', supported_color_modes: ['onoff'] }),
    'light.sconce': S('unavailable', { friendly_name: 'Wall lamp' }),
    'light.globe': S('on', { friendly_name: 'Globe bulb', brightness: 200, color_mode: 'hs', hs_color: [270, 70], supported_color_modes: ['hs', 'color_temp'] }),
    'climate.office': S('cool', { friendly_name: 'Office AC', temperature: 22, current_temperature: 25.5, hvac_modes: ['off', 'cool', 'heat', 'dry', 'fan_only'], fan_modes: ['auto', 'low', 'high'], swing_modes: ['off', 'vertical'], target_temp_step: 0.5, min_temp: 16, max_temp: 30 }),
    'humidifier.bedroom': S('on', { friendly_name: 'Humidifier', humidity: 50, current_humidity: 41, mode: 'auto', available_modes: ['auto', 'sleep', 'boost'], min_humidity: 30, max_humidity: 80 }),
    'vacuum.robot': S('cleaning', { friendly_name: 'Robot vacuum', battery_level: 74, cleaned_area: 7, fan_speed: 'standard', fan_speed_list: ['quiet', 'standard', 'strong', 'max'] }, 140),
    'lock.front': S('locked', { friendly_name: 'Front door', battery_level: 82 }),
    'binary_sensor.front_door': S('off', { friendly_name: 'Front door contact' }),
    'button.feeder_feed': S('2024-01-01T00:00:00', { friendly_name: 'Pet feeder' }),
    'sensor.feeder_food': S('68', { unit_of_measurement: '%' }),
    'input_boolean.feeder_skip': S('off', {}),
    'person.alex': S('home', { friendly_name: 'Alex', user_id: 'u1' }, 300),
    'person.sam': S('Work', { friendly_name: 'Sam', user_id: 'u2' }, 200),
    'sensor.home_sam_distance': S('3200', { unit_of_measurement: 'm' }),
    'sensor.home_sam_direction_of_travel': S('towards', {}),
    'sensor.alex_room': S('Office', {}),
    'input_boolean.away_mode': S('off', {}), 'input_boolean.guests': S('off', {}),
    'media_player.tv': S('playing', { friendly_name: 'TV', volume_level: 0.18, is_volume_muted: false, app_name: 'YouTube', media_title: 'Lo-fi beats', source_list: ['YouTube', 'Netflix', 'Spotify', 'HDMI 1'], supported_features: 4 | 8 | 128 | 256 | 2048 | 16384 }),
    'remote.tv': S('on', {}),
    'timer.humidifier_run': S('active', { duration: '1:00:00', finishes_at: fin, remaining: '0:42:00' }),
    'humidifier.office': S('on', { friendly_name: 'Office humidifier' })
  };
  function set(id, st, attrs) { var o = states[id] || S('off', {}); var n = { state: st != null ? st : o.state, attributes: Object.assign({}, o.attributes, attrs || {}), last_changed: st != null && st !== o.state ? now() : o.last_changed, last_updated: now(), context: { id: 'x', user_id: 'u1', parent_id: null } }; states[id] = n; }
  function rgbHue(r) { var c = r.map(function (x) { return x / 255; }), mx = Math.max.apply(null, c), mn = Math.min.apply(null, c), d = mx - mn; if (!d) return 0; var h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; return (h * 60 + 360) % 360; }
  var SVC = {
    'light.turn_on': function (d) { var a = {}; if (d.brightness_pct) a.brightness = Math.round(d.brightness_pct * 2.55); if (d.color_temp_kelvin) { a.color_mode = 'color_temp'; a.color_temp_kelvin = d.color_temp_kelvin; a.hs_color = null; } if (d.rgb_color) { a.color_mode = 'hs'; a.hs_color = [rgbHue(d.rgb_color), 80]; } if (!states[d.entity_id].attributes.brightness && !a.brightness) a.brightness = 180; set(d.entity_id, 'on', a); },
    'light.turn_off': function (d) { set(d.entity_id, 'off', {}); },
    'climate.set_hvac_mode': function (d) { set(d.entity_id, d.hvac_mode); }, 'climate.set_temperature': function (d) { set(d.entity_id, null, { temperature: d.temperature }); },
    'climate.set_fan_mode': function (d) { set(d.entity_id, null, { fan_mode: d.fan_mode }); }, 'climate.set_swing_mode': function (d) { set(d.entity_id, null, { swing_mode: d.swing_mode }); },
    'humidifier.turn_on': function (d) { set(d.entity_id, 'on'); }, 'humidifier.turn_off': function (d) { set(d.entity_id, 'off'); }, 'humidifier.set_mode': function (d) { set(d.entity_id, 'on', { mode: d.mode }); }, 'humidifier.set_humidity': function (d) { set(d.entity_id, null, { humidity: d.humidity }); },
    'vacuum.start': function (d) { set(d.entity_id, 'cleaning'); }, 'vacuum.pause': function (d) { set(d.entity_id, 'paused'); }, 'vacuum.stop': function (d) { set(d.entity_id, 'idle'); }, 'vacuum.return_to_base': function (d) { set(d.entity_id, 'returning'); }, 'vacuum.set_fan_speed': function (d) { set(d.entity_id, null, { fan_speed: d.fan_speed }); },
    'vacuum.send_command': function (d) { set(d.entity_id, 'cleaning'); },
    'lock.lock': function (d) { set(d.entity_id, 'locked'); }, 'lock.unlock': function (d) { set(d.entity_id, 'unlocked'); },
    'button.press': function (d) { set(d.entity_id, now()); set('sensor.feeder_food', String(Math.max(0, +states['sensor.feeder_food'].state - 2))); },
    'number.set_value': function () { },
    'input_boolean.toggle': function (d) { set(d.entity_id, states[d.entity_id].state === 'on' ? 'off' : 'on'); },
    'media_player.turn_on': function (d) { set(d.entity_id, 'playing'); }, 'media_player.turn_off': function (d) { set(d.entity_id, 'off'); },
    'media_player.select_source': function (d) { set(d.entity_id, 'playing', { app_name: d.source, source: d.source, media_title: d.source + ' home' }); },
    'media_player.volume_set': function (d) { set(d.entity_id, null, { volume_level: d.volume_level, is_volume_muted: false }); },
    'media_player.volume_up': function (d) { set(d.entity_id, null, { volume_level: Math.min(1, states[d.entity_id].attributes.volume_level + .01) }); },
    'media_player.volume_down': function (d) { set(d.entity_id, null, { volume_level: Math.max(0, states[d.entity_id].attributes.volume_level - .01) }); },
    'media_player.volume_mute': function (d) { set(d.entity_id, null, { is_volume_muted: d.is_volume_muted }); },
    'media_player.media_play_pause': function (d) { set(d.entity_id, states[d.entity_id].state === 'playing' ? 'paused' : 'playing'); },
    'remote.send_command': function () { },
    'timer.start': function (d) { var p = d.duration.split(':').map(Number), m = p[0] * 60 + p[1]; set(d.entity_id, 'active', { duration: d.duration, finishes_at: new Date(Date.now() + m * 60000).toISOString() }); },
    'timer.cancel': function (d) { set(d.entity_id, 'idle', { finishes_at: null }); },
    'timer.change': function (d) { var a = states[d.entity_id].attributes; set(d.entity_id, null, { finishes_at: new Date(new Date(a.finishes_at).getTime() + 15 * 60000).toISOString() }); },
    'homeassistant.turn_on': function (d) { set(d.entity_id, 'on'); }, 'homeassistant.turn_off': function (d) { set(d.entity_id, 'off'); }
  };

  return { states: states, SVC: SVC, set: set };
})();
