# Full House Dashboard – project brief

What the project is, what has been decided, what exists and what comes next. Read this first when you start working on it.

- **Name:** Full House Dashboard
- **Repository:** `ha-full-house-dashboard` · **YouTrack project:** `HFHD` (whole scope: HFHD-1)
- **Internal name:** `full-house` (`type: custom:full-house`), element prefix `fh-`, CSS variables `--fh-*`
- **Licence:** MIT

## Goal

A Home Assistant dashboard that builds itself from the areas, devices and entities that already exist, and looks finished without any configuration.

- **One design everywhere.** Cards and popups share the same look, in light and dark.
- **Own popups for every kind of device**, all in the same frame.
- **Own content in popups.** The user keeps the standard frame and design, and adds to or replaces what is inside, later through the UI.
- **Better use of what is there** than comparable projects: choose what matters out of thousands of entities, and know typical integrations.

It is technically a **dashboard strategy** with its own cards and popups. It is not a theme (that only changes colours) and not an integration (it connects no devices). In the Home Assistant Marketplace it belongs in the category "Dashboard".

It is for the maintainer's own home first and is meant to be offered to others later. The GitHub repository is private for now and will become public, history included. So from the start: nothing tied to one home, German and English, tests, and no private data in the repository (no real entity ids, names, addresses or screenshots of a real home).

## Decisions

| Topic | Decision | Why |
|---|---|---|
| Basis | New project, not a fork of [Elstar](https://github.com/Mrtnvw/elstar-dashboard) | Elstar ships one built file without sources or tests, and needs `button-card` and Bubble Card |
| Tooling | TypeScript, Lit, Vite, Vitest; set up like [House of Cards](https://github.com/JtheGunner/ha-house-of-cards) | Proven setup by the same maintainer |
| Dependencies | No other community cards required | Fewer things that break with a Home Assistant release |
| Look | Based on [UI Lovelace Minimalist](https://github.com/UI-Lovelace-Minimalist/UI); improvements are welcome | Preferred by the maintainer |
| Second look | A glass style is planned for stage 3, as an own interpretation and not a copy of Elstar | Four variants (two styles, light and dark) need checking; glass is harder to read and can slow down older tablets |
| Design values | Only through `--fh-*` variables in `src/core/tokens.ts` | A style is then one more set of values |
| Configuration | Only what differs from the automatic result is stored | New devices keep appearing on their own |
| Popup editing in the UI | A simple version in stage 2, the complete one in stage 3 | Important to the maintainer |
| Special cards | Vacuum map with zones and remote controls: embed existing cards in the popup for now | Building them is a project of its own |

"Take control" in Home Assistant turns the dashboard into a fixed copy without automation. The documentation has to warn about it.

## What Home Assistant allows

Home Assistant calls `generate(config, hass)` and shows the dashboard configuration it gets back. Selection, order, views, cards, popups and design are entirely up to this project. References: [custom strategies](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-strategy), [custom cards](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card).

- `window.customStrategies` lists the dashboard under "Community dashboards" (since 2026.5).
- `getConfigElement` provides a visual editor for the strategy.
- There is no native action to open a popup with own content, so the popup is an own element.
- The frontend's internal components are not a supported interface for custom cards and change almost monthly. Use as few as possible; at present `ha-icon` and `window.loadCardHelpers`.
- The popup is attached inside the shadow root of `<home-assistant>`. Built-in cards find their data only there, and their events reach Home Assistant only from there.

## Popup editor (planned)

- An edit button in the popup, for administrators only
- Show, hide, sort and add sections
- Own content: entities, buttons, graphs, text or any other card
- Scope: this device only, or all devices of this kind
- Reset to the automatic default

To find out first: whether Home Assistant's own card editor can be embedded. Where that fails, a YAML field is the fallback. Cards from other projects keep part of their own look.

## Stages

1. **Prototype:** home view, rooms, a light popup and a popup with own content, Minimalist look in light and dark.
2. **Everyday use:** all common device types with their own popups, a simple popup editor in the UI, tested with a real home.
3. **Extension:** full visual editor, more integrations (presets as in House of Cards), glass style, documentation, release.

The maintainer decides after stage 1 how to go on. About 80–90 % of a home should be right without configuration; the rest needs simple settings that survive updates.

## What exists

Stage 1 is written and runs in a local Home Assistant 2026.12.2, but it is not finished (see [Open points](#open-points)).

| Path | Content |
|---|---|
| `src/core/home-model.ts` | Selection: turns registries and states into rooms |
| `src/core/config.ts` | Configuration, its validation, and which popup applies to an entity |
| `src/core/names.ts`, `state.ts` | Short names within a room; icon, colour and text of a state |
| `src/core/tokens.ts` | Design values for light and dark |
| `src/core/locales/` | German and English texts |
| `src/strategy/dashboard.ts` | Home view and one subview per room |
| `src/cards/` | Header with chips, room tile, entity card, "active now" list |
| `src/components/slider.ts` | Slider for brightness, position, colour temperature and hue |
| `src/popup/` | Popup frame, light controls, embedding of other cards |
| `dev/custom_components/full_house_demo/` | An invented home with the awkward cases of real ones |
| `test/fixture.ts`, `src/**/*.test.ts` | Tests for selection, configuration and names |

### Selection rules

- Hidden, configuration and diagnostic entities are left out. Batteries are the exception, for the warning.
- An area counts as a room only if it has a light, thermostat, cover, presence sensor or contact. An area for online services is none.
- Lights in a group of the same room are folded into the group and appear in its popup.
- Switches and cameras of a device that has a main entity (vacuum, light, thermostat, ...) are its settings and do not appear on their own. The same applies to switches of presence sensors.
- One presence sensor per device: its result, not raw readings such as "moving target".
- The open window detection of a thermostat is not a window.
- The room temperature comes from the area's setting, else a sensor that also measures humidity, else the thermostat. Plant sensors do not count.
- Low battery: 20 % or less, or the device's own warning; one entry per device.

### Configuration

Everything is optional.

```yaml
strategy:
  type: custom:full-house
  title: Home
  weather: weather.home
  room_order: [living_room, kitchen]
  hide: [light.status_led]
  rooms:
    living_room: { name: Lounge, icon: mdi:sofa, color: "90, 160, 110" }
    storage: { hide: true }
  popups:
    domains:                       # all entities of a kind
      light:
        sections: [controls, members]
    entities:                      # one entity, wins over its kind
      media_player.tv:
        title: Movie night
        add:                       # after the automatic content
          - { type: text, title: Note, text: Close the curtain first. }
          - { type: entities, title: Mood, entities: [light.floor_lamps] }
          - { type: cards, title: Humidity, cards: [{ type: gauge, entity: sensor.humidity }] }
```

`sections` replaces the automatic content and can mix the built-in sections `controls`, `members`, `history` and `device` with own ones.

## Local development

```bash
npm install
npm test && npm run lint && npm run typecheck && npm run build
```

A separate Home Assistant with the invented home, outside the repository (`$DEV` is any empty folder, `$REPO` this repository):

```bash
uv venv --python 3.14 $DEV/venv
VIRTUAL_ENV=$DEV/venv uv pip install "homeassistant==2026.12.2" "home-assistant-frontend==20261125.5"
mkdir -p $DEV/config/www
ln -s $REPO/dev/custom_components $DEV/config/custom_components
cp $REPO/dist/ha-full-house-dashboard.js $DEV/config/www/   # copy after every build
$DEV/venv/bin/hass -c $DEV/config
```

`$DEV/config/configuration.yaml`:

```yaml
homeassistant: { name: Demo, language: de, country: CH, time_zone: Europe/Zurich, unit_system: metric }
http: { server_host: 127.0.0.1, server_port: 8199 }
frontend:
history:
logbook:
config:
full_house_demo:
lovelace:
  resource_mode: yaml
  resources:
    - { url: /local/ha-full-house-dashboard.js, type: module }
  dashboards:
    full-house: { mode: yaml, title: Full House, icon: mdi:home, filename: full-house.yaml }
```

`$DEV/config/full-house.yaml` holds the `strategy:` block from above, with ids of the invented home (`dev/custom_components/full_house_demo/const.py`).

- The file in `www/` must be a copy; Home Assistant answers a symlink with 404.
- On the first start Home Assistant asks to confirm the changed HTTP settings. Confirm, or it reverts to port 8123 after five minutes.
- Open <http://127.0.0.1:8199/full-house/home>.

Do not test in a real home by copying files into its configuration folder.

## Open points

Seen in the running prototype:

- [ ] Opening a popup puts a visible focus ring on the "Home Assistant details" button.
- [ ] Controls of the embedded tile card (media, climate, cover) use Home Assistant's blue instead of the dashboard's colours.
- [ ] Some demo entities show the name of another entity of the same device ("Heizung Wohnzimmer Kindersicherung" for the thermostat). Find out whether the demo's device names cause it or the name logic.
- [ ] The demo user gets English although the instance is German; set the language in the user profile.

Not checked yet:

- [ ] Dark mode, the phone layout (375 px wide) and a phone in landscape
- [ ] Room tiles without anything covering them
- [ ] Operating the controls: slider, toggles, thermostat buttons, "All lights off"
- [ ] Keyboard and screen reader
- [ ] A real home with thousands of entities, for selection and speed
- [ ] Whether Home Assistant's card editor can be embedded

Missing:

- [ ] Tests for cards, slider, popup, strategy and `state.ts`
- [ ] The browser's back button closes the popup
- [ ] Own controls for climate, covers, media and vacuum instead of the embedded tile card
- [ ] README, CHANGELOG, CI and release workflow
