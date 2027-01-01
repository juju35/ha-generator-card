# ha-generator-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-generator-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-generator-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-generator-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-generator-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-generator-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-generator-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-generator-card)](https://github.com/juju35/ha-generator-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-generator-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/images/icon.svg" alt="Generator Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-generator-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://www.home-assistant.io/integrations/rehlko/"><img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/images/rehlko.png" alt="Rehlko" height="48"></a>&nbsp;&nbsp;
  <a href="https://github.com/binarydev/ha-generac"><img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/images/generac.png" alt="Generac" height="48"></a>&nbsp;&nbsp;
  <a href="https://esphome.io"><img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/images/esphome.png" alt="ESPHome" height="48"></a>
</p>

The backup generator, illustrated. At rest, the card answers one question: **would it start tonight?** During an outage, it shows where the power comes from, the load, and how long the fuel lasts.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-generator-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [Generator](#screenshots) | `custom:generator-card` | At rest: the checks, the fuel, the next test, the service and the last twelve months. During an outage: the power flow, the load, the fuel left and what it feeds. |
| [Generator mini](#generator-mini) | `custom:generator-mini-card` | The fuel, the starter battery and the service; the outage, the load and the fuel while it runs. |

| Ready | During an outage |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-ready.png" alt="Ready" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-outage.png" alt="During an outage" width="400"> |

## Features

- **Ready for an outage**: one tile sums up the checks — stopped by hand, automatic mode, fuel, starter battery, alarms, service — and names the ones that fail
- **Fuel**: the level and the volume, and how long it lasts, from the integration or from what an hour burns
- **During an outage**: the grid, the generator, the transfer switch and the home, with the line that carries the power; the load against the rated power; the time without the grid
- **It did not start**: a minute after the outage (`start_delay`) without the engine running, the card turns red and says so
- **What it feeds**: the loads you list, with their power; the ones with a switch can be paused to spare the fuel
- **Outage so far**, foldable: how fast it started, the energy supplied and the fuel used
- **Last 12 months**, foldable: the hours run each month, and a mark under the months it never ran — an engine that is never tested does not start —, the fuel used and its cost
- **Maintenance**, foldable: your own parts against the hour counter (oil, filters, plugs…)
- **Test and stop** buttons when the integration has them: always asked first, at the top of the card
- **Illustrated header**: the house, the generator and the power pole; the storm, the smoke and the line on the ground during an outage; night with a dark theme
- **Auto-discovery**: no configuration needed with the integrations below; or give `device`, `area`, or every entity by hand
- **Mini card**: the fuel, the battery and the service, or the outage, the load and the fuel; its zoom button opens the full card in place
- **Tap** a tile or a figure to open its entity's details
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

Any sensor can be used, by hand. These are found by themselves:

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/images/rehlko.png" alt="Rehlko" width="16"> | [Rehlko](https://www.home-assistant.io/integrations/rehlko/) (built in; Kohler generators) | The status, the grid, the load, the engine, the battery, the hours, the next test and the service |
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/images/generac.png" alt="Generac" width="16"> | [Generac](https://github.com/binarydev/ha-generac) | The status, the outage, the battery, the hours and the service |
| | [Genmon](https://github.com/jgyates/genmon) (over MQTT) | The engine state, the grid voltage, the load, the fuel, the battery, the hours and the service |
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/images/esphome.png" alt="ESPHome" width="16"> | [ESPHome](https://www.home-assistant.io/integrations/esphome/), [MQTT](https://www.home-assistant.io/integrations/mqtt/) (built in) | Devices or entities named *generator*, *genset*, *groupe électrogène*, *Notstromaggregat*… |

## Prerequisites

- Home Assistant 2024.8 or later
- A sensor that tells what the generator does: its status in words, its engine state, or a binary sensor that is on while it runs
- The [recorder](https://www.home-assistant.io/integrations/recorder/) keeping them: the start of the outage, the energy and the last twelve months read their history

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-generator-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-generator-card` — Type: **Dashboard**
3. Open **Generator Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-generator-card/ha-generator-card.js`.

### Manual

1. Download `ha-generator-card.js` and the `ha-generator-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-generator-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-generator-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

Every option is in the visual editor, except the keys of each load, `maintenance`, `fuel_left`, `temperature`, `next_test` and `start_delay`. In YAML:

```yaml
# Everything found by itself
type: custom:generator-card

# The tank and what an hour burns, for the time left and the cost
type: custom:generator-card
tank: 200
consumption: 2.2
fuel_price: 1.7
rated_power: 10

# By hand: a generator behind a relay and a few sensors
type: custom:generator-card
status: binary_sensor.generator_running
outage: binary_sensor.grid_down
fuel: sensor.tank_level
battery: sensor.starter_voltage
hours: sensor.generator_hours
loads:
  - entity: sensor.freezer_power
    name: Freezer
    icon: mdi:fridge
    essential: true
  - entity: sensor.water_heater_power
    name: Water heater
    switch: switch.water_heater
maintenance:
  - name: Oil and filter
    icon: mdi:oil
    every: 100
    at: 316

# The mini card
type: custom:generator-mini-card
```

| Option | Type | Default | Description |
|---|---|---|---|
| `device` | string or list |  | The generator's device; by default the known one |
| `area` | string |  | Only the generator of this area |
| `status` | string | found | Its status: words (*Ready*, *Running*, *Exercising*…), or a binary sensor that is on while it runs |
| `outage` | string | found | A binary sensor that is on during an outage, or the grid's voltage; `false` hides it |
| `power` | string | found | The power supplied |
| `rated_power` | number or string | found | What the generator can give (kW), or its sensor |
| `fuel` | string | found | The fuel: a level in %, or a volume |
| `tank` | number | found | The tank's capacity, in the fuel's unit |
| `consumption` | number |  | What an hour burns, in the same unit: the time left and the fuel used |
| `fuel_price` | number |  | The price of a unit of fuel |
| `fuel_low` | number | `25` | *Low fuel* from this level down (%) |
| `fuel_left` | string | found | The time the fuel lasts, when a sensor gives it — **YAML only** |
| `battery` | string | found | The starter battery's voltage |
| `battery_low` | number | `12.2` | *Weak battery* under this voltage (V); not read while the engine runs |
| `temperature` | string | found | The engine's or its heater's temperature — **YAML only** |
| `hours` | string | found | The hour counter |
| `service` | string | found | The next service: a date, or the hours left |
| `next_test` | string | found | The next test — **YAML only** |
| `test`, `stop` | string | found | Buttons or scripts that start a test and stop the engine; `false` hides one |
| `loads` | list |  | What the generator feeds: a power sensor, or an object (see below) |
| `maintenance` | list |  | The parts to replace against the hour counter (see below) — **YAML only** |
| `start_delay` | number | `60` | *Did not start* after this long without the engine (s) — **YAML only** |
| `title` | string | `Generator` | Card title |
| `show_title` | boolean | `true` | Show the title |
| `show_subtitle` | boolean | `true` | The line under the title |
| `navigation_path` | string | | A tap on the header opens this dashboard path |
| `illustration` | boolean | `true` | The illustrated header (`false`: the classic header) |
| `illustration_theme` | string | `auto` | `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `animations` | boolean | `true` | The header's animations. `false` stops everything that moves in this card, its transitions too |
| `zoom` | boolean | `true` | Mini card: the zoom button |
| `language` | string | Home Assistant's | Advanced: one of the [languages](#translations) |

Both cards take every option; the mini card uses the ones of its sections once zoomed in. Only `zoom` is its own.

Each item of `loads` can be an object (YAML only):

| Key | Description |
|---|---|
| `entity` | Its power sensor |
| `switch` | Its switch, for the *Pause* button |
| `name`, `icon` | Its name and icon |
| `essential` | `true`: a label instead of the button |

Each item of `maintenance`:

| Key | Description |
|---|---|
| `name`, `icon` | The part |
| `every` | Replaced every so many hours |
| `at` | The hour counter at the last replacement |

### A notification

The card only shows while it is open. For a message on the phone when the power is out and the generator stays still, an automation next to it, with your own entities:

```yaml
automation:
  - alias: Generator did not start
    triggers:
      - trigger: state
        entity_id: binary_sensor.grid_down
        to: "on"
        for: "00:02:00"
    conditions:
      - condition: state
        entity_id: binary_sensor.generator_running
        state: "off"
    actions:
      - action: notify.notify
        data:
          message: "The power is out and the generator has not started"
```

## Screenshots

| Did not start | Service due, the last months | Narrow |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-failed.png" alt="Did not start" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-service.png" alt="Service due, the last months" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-narrow.png" alt="Narrow" width="300"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-failed-dark.png" alt="Did not start, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-service-dark.png" alt="Service due, the last months, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-narrow-dark.png" alt="Narrow, dark" width="300"> |

| Ready, dark | During an outage, dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-ready-dark.png" alt="Ready, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-outage-dark.png" alt="During an outage, dark" width="400"> |

### Animations

**Outage**: the storm, the smoke and the engine that shakes. **Did not start**: the storm and the red light on its panel. At rest nothing moves. All still with `animations: false`, or when the system asks for reduced motion.

| Outage | Did not start |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-outage-loop.gif" alt="Outage" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-failed-loop.gif" alt="Did not start" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-outage-loop-dark.gif" alt="Outage, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-failed-loop-dark.gif" alt="Did not start, dark" width="320"> |

### Generator mini

| Ready | During an outage | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-mini-ready.png" alt="Ready" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-mini-outage.png" alt="During an outage" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-mini-zoom.png" alt="Zoomed in" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-mini-ready-dark.png" alt="Ready, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-mini-outage-dark.png" alt="During an outage, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-generator-card/main/screenshots/generator-mini-zoom-dark.png" alt="Zoomed in, dark" width="320"> |

## How it works

- **Entities**: the role of each comes from its translation key, else from its id and name without its device's. The first device with a status is the generator; a tank's own gauge completes it. Hidden entities are left out
- **Status**: the words of the integrations are sorted into ready, starting, running, testing, stopping, fault and off; a word the card does not know counts for nothing
- **Outage**: from the outage sensor, else from the grid's voltage (under 60 V is an outage). Its start and the engine's come from the last ten days of history (`history/history_during_period`), fetched every ten minutes
- **Load**: amber from 75 % of the rated power, red from 90 %
- **Energy supplied**: the power added up since the outage began, from the recorder; an estimate as good as the sensor's pace
- **Last 12 months**: the hour counter's monthly statistics; it needs a `state_class`, without which the section does not show
- **Fuel used and cost**: the hours run times `consumption`; an estimate: the real one follows the load
- **The card does not replace the generator's own protections**, and it only shows while it is open: for a message on the phone, use an automation next to it

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-generator-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with mock data into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/generator-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-generator-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-generator-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-generator-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
