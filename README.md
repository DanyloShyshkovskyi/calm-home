# 🌿 Calm Home

A calm, animated card kit for [Home Assistant][home-assistant] dashboards: one look for the phone, the wall tablet and the TV.

![status](https://img.shields.io/badge/status-pre--release-7b7cf0?style=flat-square)
[![HACS](https://img.shields.io/badge/HACS-Custom-41BDF5?style=flat-square)](https://hacs.xyz/docs/faq/custom_repositories/)
![license](https://img.shields.io/badge/license-MIT-3fae7a?style=flat-square)
![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2025.10%2B-41bdf5?style=flat-square&logo=home-assistant&logoColor=white)

![Calm Home cards in day and night](https://raw.githubusercontent.com/DanyloShyshkovskyi/calm-home/main/docs/images/overview.png)

**[Try the live demo →](https://danyloshyshkovskyi.github.io/calm-home/)** The real cards on pretend devices, right in your browser.

## See it move

| Live cards | Add a card |
|:--:|:--:|
| <img src="https://raw.githubusercontent.com/DanyloShyshkovskyi/calm-home/main/docs/images/demo-1-intro.gif" alt="Cards pop in, then a light is switched off and on and the AC changes mode" width="420"> | <img src="https://raw.githubusercontent.com/DanyloShyshkovskyi/calm-home/main/docs/images/demo-2-add.gif" alt="The + picker opens and the TV card is dragged onto the board" width="420"> |
| **Arrange** | **Hold for more, night and day** |
| <img src="https://raw.githubusercontent.com/DanyloShyshkovskyi/calm-home/main/docs/images/demo-3-arrange.gif" alt="Cards are moved, make room for each other and a card is resized" width="420"> | <img src="https://raw.githubusercontent.com/DanyloShyshkovskyi/calm-home/main/docs/images/demo-4-sheets-night.gif" alt="Holding the light opens its sheet, the ruler sets 83% and violet, then day and back to night" width="420"> |

## What is Calm Home?

Calm Home is a set of device cards that all come from **one skeleton** and follow **one set of rules**. A timer, a light, a vacuum and a TV all look and behave like parts of the same app. Every card can be resized from 2×2 to 6×6 on the Sections grid and decides for itself what fits.

Each card has its own small, literal animation, called its *material*. It shows what the device is doing, so you can read a card without reading it.

### Features

- 🧩 **One skeleton for every card**: icon, name and status line, one big value, quick pills, and two actions
- 📐 **Any size from 2×2 to 6×6**: container queries decide what shows, and text always fits
- 🎞 **A material per card**: water, glow, mist, a spinning brush, and more (see below)
- 🔢 **Numbers roll, never count**: values slide out and in, and words crossfade
- ⚡ **Never locks**: you can keep changing a card while Home Assistant is still confirming, and the last change wins
- 🫳 **Tap, drag, hold**: tap toggles, dragging sideways sets the value, and holding opens an iOS-style sheet with a ruler
- 🚦 **Four shared states on every card**: Loading, Unavailable, Didn't respond and Needs attention
- 🌓 **Light and dark themes**, with Reduce Motion respected everywhere
- 🎨 **Strict tokens**: one radius system (22 / 28 / 14 / pill), one colour per device family, no raw colours

## Cards

| Card | Big value | Material (the animation) | Hold sheet |
|---|---|---|---|
| ⏱ **Timer** | Time left | Water that drains as time runs out | Presets and +15 min |
| 💡 **Light** | Brightness | Warm glow that grows from the icon | Ruler, white and colour dots, sleep timer |
| 🛋 **Room** | Lights on | Each light's glow in one card | Moods |
| 🔒 **Door lock** | Locked / Unlocked | The shackle opens and closes, with an auto-lock countdown | Unlock with hold to confirm |
| ❄️ **AC** | Target ° | Airflow lines in the mode colour | Temperature ruler, mode |
| 💧 **Humidifier** | Target % | Mist that rises faster when the room is far from the target | Humidity ruler, mode, water |
| 🧹 **Vacuum** | What it's doing | A side brush that spins up and coasts down | Rooms, power, send home |
| 🐈 **Pet feeder** | Next meal | Kibble drops in, then the cat peeks in, blinks and leaves | Portions ruler, today's meals |
| 🏠 **Who's home** | People home | A home halo that people glide in and out of | Each person, Away and Guests modes |
| 📺 **TV** | Volume | Music notes float up, more when it's louder | Volume ruler, remote (d-pad, Back, Home, Play, Mute), apps |

### Sizes

Every card works at every size, from 2×2 to 6×6 kit cells. Pills and second actions appear as the card grows.

<img src="https://raw.githubusercontent.com/DanyloShyshkovskyi/calm-home/main/docs/images/sizes.png" alt="The humidifier card at every size from 2×2 to 6×6" width="720">

### States

| State | When | What you see |
|---|---|---|
| Loading | From the tap until the device confirms | The change already starts moving, and the line says "Turning on…" |
| Unavailable | Home Assistant lost the device | A grey card, the reason in words, and controls asleep |
| Didn't respond | Still loading after about 10 s | The card returns to the real state, with "Didn't respond · tap to retry" |
| Needs attention | It works but wants something | A warning dot and the reason, for example "Clean the filter" |

## Installation

[![Open your Home Assistant instance and open this repository in HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=DanyloShyshkovskyi&repository=calm-home&category=plugin)

1. Click the button above. It opens HACS with Calm Home ready to install.
2. Click **Download** and reload your browser.
3. Edit a dashboard, click **Add card** and search for **Calm Home**.

That's it. There are no YAML files to copy, and the theme and the font come with the cards.

<details>
<summary>Without HACS</summary>

<br>

1. Download `calm-home.js` from the [latest release](../../releases/latest).
2. Put it in your `config/www` folder.
3. Under _Settings_ → _Dashboards_ → _⋮_ → _Resources_, add `/local/calm-home.js` as a _JavaScript module_.
4. Reload your browser.

</details>

## Usage

Click **Add card**, search for **Calm Home** and pick a device. The editor asks only for the entities it needs.

In YAML every card is `custom:calm-home-card` with a `kind`:

```yaml
type: custom:calm-home-card
kind: humidifier
entity: humidifier.bedroom
```

<details>
<summary>Every kind, with its options</summary>

<br>

```yaml
# Light: tap toggles, drag sideways to dim, hold for moods, white and colour
- type: custom:calm-home-card
  kind: light
  entity: light.desk

# Room: all its lights in one card, with moods. Hold it to see every light as its own row.
- type: custom:calm-home-card
  kind: room
  name: Living room
  entities: [light.strip, light.lamp, light.globe]

# AC
- type: custom:calm-home-card
  kind: climate
  entity: climate.office
  temperature_entity: sensor.office_temperature   # optional

# Humidifier
- type: custom:calm-home-card
  kind: humidifier
  entity: humidifier.bedroom
  humidity_entity: sensor.bedroom_humidity        # optional
  water_entity: binary_sensor.humidifier_tank_empty  # optional

# Vacuum: each room is the service that cleans it
- type: custom:calm-home-card
  kind: vacuum
  entity: vacuum.robot
  rooms:
    - name: Kitchen
      area: 12
      action: vacuum.send_command
      data: { command: app_segment_clean, params: [16] }
  battery_entity: sensor.robot_battery            # optional, if the vacuum has no battery attribute
  fault_entity: sensor.robot_fault                # optional: shows "Stuck" even when HA says paused
  ok_values: ["0"]                                # fault values that mean all is fine
  fault_names: { 18: "something is in the way" }  # optional words for codes
  fault_notes: { 68: "Low clean water" }          # optional: codes shown as a quiet note, not as stuck
  consumables:                                    # optional: the most worn part under warn_below shows on the card
    - entity: sensor.robot_side_brush_left        # life left in %
      name: Side brush
      hours_entity: sensor.robot_side_brush_hours # optional
      reset_entity: button.robot_reset_side_brush # optional: "Replaced it" in the sheet
      warn_below: 10                              # default 10

# Door lock: tap locks, hold 0.7 s unlocks
- type: custom:calm-home-card
  kind: lock
  entity: lock.front_door
  door_entity: binary_sensor.front_door           # optional

# Pet feeder
- type: custom:calm-home-card
  kind: feeder
  entity: button.feeder_feed                      # or a script / input_button
  meals: ["07:00", "11:00", "17:00"]
  meals_entity: input_text.feeder_meal_times    # optional: follow a schedule that shifts
  food_entity: sensor.feeder_food_level           # optional
  skip_entity: input_boolean.feeder_skip_next     # optional

# Who's home
- type: custom:calm-home-card
  kind: presence
  people:
    - person.alex
    - entity: person.sam
      distance_entity: sensor.home_sam_distance
      direction_entity: sensor.home_sam_direction_of_travel
      away_today_entity: sensor.sam_away_today    # optional: time out today, e.g. a History stats sensor (type time, state not_home, start {{ today_at() }})
  away_entity: input_boolean.away_mode            # optional
  guests_entity: input_boolean.guests             # optional

# TV: app buttons come from its source list
# (Android TV / Google TV works too: apps open by package, volume steps up and down)
- type: custom:calm-home-card
  kind: media_player
  entity: media_player.tv
  remote_entity: remote.tv                        # optional, powers the d-pad
  apps:                                           # optional, in this order; the card shows them as a swipeable row of icons
    - youtube                                     # known: youtube, netflix, spotify, appletv, disney, hbomax,
    - netflix                                     #        sweettv, plex, kodi, twitch, prime
    - hbomax
    - name: Megogo                                # any other app
      link: https://megogo.net                    # opened with play_media (type url)
      package: com.megogo.application             # used to show which app is open
      icon_url: /local/megogo.png                 # optional picture

# Timer: run a device for a while
- type: custom:calm-home-card
  kind: timer
  entity: timer.humidifier_run                    # a timer helper
  device: humidifier.bedroom
  minutes: 60                                     # what a tap starts
  presets: [15, 30, 60, 120]
```

Every card also takes `name`, `theme` (`light` or `dark`; it follows Home Assistant by default) and `tap_action: more-info`.

</details>

The timer card starts and stops the device itself. To turn the device off when the time runs out, even with the dashboard closed, import the blueprint:

[![Open your Home Assistant instance and show the blueprint import dialog.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fgithub.com%2FDanyloShyshkovskyi%2Fcalm-home%2Fblob%2Fmain%2Fblueprints%2Fautomation%2Fcalm-home%2Ftimer_turns_off.yaml)

Build views as **Sections** views. Drag a card's corner to resize it from 2×2 to 6×6, and it adapts.

## Repository layout

```
├── dist/calm-home.js             # the file HACS installs
├── src/card.js                   # Home Assistant side: entities, services, editor
├── src/kit/                      # the design kit: tokens, card styles and drawing
├── tools/build.py                # python3 tools/build.py → dist/calm-home.js
├── blueprints/                   # timer → turn the device off
├── docs/images/
└── hacs.json
```

## Design rules

These rules came out of reviewing every card one by one.

1. **One skeleton.** Every card is built on the same skeleton.
2. **No duplicated values.** The line, the pills and the big value each say something different.
3. **Numbers roll.** They never count up through the values in between.
4. **Nothing locks while loading.** The last change wins.
5. **Smooth, never flicker.** Text keeps its last value while it fades.
6. **Text fits at every size.** Each line comes in three lengths.
7. **Holdable cards show it.** The card sinks under your finger and springs back when the sheet opens.
8. **One radius system.** Cards 22, sheets 28, inner blocks 14, round things pill.
9. **One material per card.** Literal, a little playful, and never "cheap".

## Roadmap

- [x] Design kit: tokens, ten device cards, sheets, states, day and night
- [x] Theme, button-card templates and timer package
- [x] `calm-home.js`: every card in one file, with a visual editor and one-click HACS install
- [ ] HACS default list and the Home Assistant Marketplace
- [ ] Sensor card (temperature, humidity, plants) and a camera / guard card
- [ ] Wall tablet and TV ambient layouts as ready-made dashboards

## Contributing

Ideas, bug reports and new cards are welcome. Before you open a pull request, please read `docs/4-motion-and-states.md`. A new card must use the shared skeleton, the four states and the design rules above.

## Credits

Inspired by the great work in [Mushroom][mushroom], [Bubble Card][bubble-card], [UI Lovelace Minimalist][minimalist] and [button-card][button-card].

## License

[MIT](LICENSE)

<!-- References -->

[home-assistant]: https://www.home-assistant.io/
[button-card]: https://github.com/custom-cards/button-card
[card-mod]: https://github.com/thomasloven/lovelace-card-mod
[mushroom]: https://github.com/piitaya/lovelace-mushroom
[bubble-card]: https://github.com/Clooos/Bubble-Card
[kiosk-mode]: https://github.com/NemesisRE/kiosk-mode
[minimalist]: https://github.com/UI-Lovelace-Minimalist/UI

App icons come from [Simple Icons](https://simpleicons.org) (CC0); the Disney+ icon is from [Arcticons](https://github.com/Arcticons-Team/Arcticons) (CC BY-SA 4.0). Brand names and logos belong to their owners.
