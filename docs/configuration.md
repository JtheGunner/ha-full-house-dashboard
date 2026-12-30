# Configuration

Everything is optional. Without any configuration the dashboard shows what it finds, and new devices appear on their own. Only what you change is stored.

Most of it needs no YAML:

- **"Edit dashboard"** in the menu of the dashboard: title, style, colour of the style `focus`, colour of the theme, weather, rooms, hidden devices, own pages, title and icon of popups.
- **"Customise popup"** at the end of every device popup: what the popup shows.
- **The editor of a single card**, on your own pages and in a dashboard you arrange yourself: see [Cards](#cards).

All three are for administrators. A dashboard in YAML mode cannot be saved by Home Assistant; the popup editor then shows the finished block to copy.

## All options

```yaml
strategy:
  type: custom:full-house
  title: Home
  style: focus
  accent_color: "18, 112, 122"
  weather: weather.home
  room_order: [living_room, kitchen]
  hide: [light.status_led]
  rooms:
    living_room: { name: Lounge, icon: mdi:sofa, color: "90, 160, 110" }
    storage: { hide: true }
  views:
    - title: Energy
      icon: mdi:lightning-bolt-outline
      path: energy
      cards: [{ type: energy-distribution }]
  popups:
    domains:
      light:
        sections: [controls, members]
    entities:
      media_player.tv:
        title: Movie night
        add:
          - { type: text, title: Note, text: Close the curtain first. }
```

| Option         | Meaning                                                                                                                           | Without it                                                          |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `title`        | Title of the dashboard and of its home view in Home Assistant's bar at the top. The greeting stays                                | No title                                                            |
| `style`        | `lamplight`, `rooms`, `sky`, `focus` or `theme`, see [the styles](../README.md#-styles). The former `air` shows `lamplight`       | `lamplight`                                                         |
| `accent_color` | Colour of what is on, as `"r, g, b"`. Seen in `focus` only                                                                        | Teal                                                                |
| `theme_color`  | `true`: lit rooms take the primary colour of your Home Assistant theme instead of the colours of their lamps. Only in `lamplight` | `false`                                                             |
| `weather`      | Weather entity                                                                                                                    | The first one found                                                 |
| `room_order`   | Area ids, in the order you want; the others follow by name. The first one gets a wide tile                                        | By name; the room with the most devices comes first, on a wide tile |
| `hide`         | Entities to leave out everywhere                                                                                                  | Nothing is hidden                                                   |
| `rooms`        | Per area id: `name`, `icon`, `color` as `"r, g, b"` (seen in `lamplight` and `rooms`), `hide`                                     | Name and icon of the area                                           |
| `views`        | Own pages. With at least one, a bar at the bottom changes between the pages                                                       | No bar                                                              |
| `popups`       | Changes to popups, for all devices of a kind (`domains`) or for one device (`entities`). One device wins over a kind              | Every popup shows what matters by itself                            |

Lists of entities, in `hide` and in popups, accept `light.status_led` as well as `{ entity: light.status_led }`.

The style `theme` takes its colours from the Home Assistant theme you chose in your user profile and follows it at once when you change it. Colours that would be hard to read are made darker or lighter, and what the theme lacks comes from `focus`. A background picture and a theme set for a single page are not used.

An area id is the last part of the address when you open the area in Home Assistant's settings.

## Own pages

A page is written like a view in any other dashboard. It needs a `title` and either `cards` or `sections`. Panels and views with a strategy are not possible, because the bar has no place in them. `path` is optional. It may contain letters, digits, `-` and `_`, must be unique, and cannot be `home`, a number or start with `room-`. Cards that are not from this project take on the colours, corners and font of the dashboard.

## Popups

| Key             | Meaning                                       |
| --------------- | --------------------------------------------- |
| `title`, `icon` | Instead of those of the device                |
| `sections`      | Replaces the automatic content, in this order |
| `add`           | Own content after the automatic one           |

Sections that exist already:

| Name       | Shows                                                    |
| ---------- | -------------------------------------------------------- |
| `controls` | The controls of the device                               |
| `members`  | The single lights of a group                             |
| `upkeep`   | Parts of a robot vacuum or an air purifier that wear out |
| `history`  | The history                                              |
| `device`   | "More from this device"                                  |

Own content, in `sections` or `add`, each with an optional `title`:

```yaml
- { type: text, text: Close the curtain first. }
- { type: entities, entities: [light.floor_lamps] }
- { type: cards, cards: [{ type: gauge, entity: sensor.humidity }] }
```

## After "Take control"

"Take control" in Home Assistant replaces the `strategy` block with the finished pages, which you then arrange yourself. The settings stay in one place, a `full_house` block at the top level of the dashboard. All cards of this project follow it:

```yaml
full_house:
  style: sky
  rooms:
    kitchen: { name: Galley, color: "47, 122, 76" }
views:
  - title: Home
    # …
```

Administrators change it with the **gear** beside the title in the header card, on the home page and on the page of every room. It is not there while you edit the dashboard: leave the edit mode first. Without any header card, add one from the card picker.

| Setting                                                     | After "Take control"                                                                                                                   |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `style`, `accent_color`, `theme_color`, `weather`, `popups` | As before                                                                                                                              |
| `title`                                                     | Also changes the title of the page with the path `home`                                                                                |
| `rooms`: `name`, `icon`, `color`                            | Name and icon also change on the page with the path `room-<area id>`                                                                   |
| `hide`                                                      | Applies to counts, popups and automatic buttons. A list of devices that is already on a page keeps them; remove them there             |
| `room_order`, `views`, `rooms`: `hide`                      | Not in the settings, because you arrange rooms and pages yourself. What is stored stays, and a room hidden before is still not counted |

- **Taken over earlier:** a dashboard without the block uses the first copy it finds on a card. The first change creates the block. If the copies differ, all cards then follow the block; the copies stay but no longer count.
- **YAML mode:** Home Assistant cannot save such a dashboard. The settings show the finished block to copy.

## Cards

The dashboard is made of cards that also work one by one: on your [own pages](#own-pages), in any other dashboard, and after "Take control". Every card has a visual editor. Where you find it depends on the dashboard:

- **On your own pages:** choose **Edit dashboard** in the menu of the dashboard and open the page under **Pages**. Search for "Full House" in the list of cards and pick one, or choose the pencil beside a card that is there already. **Another card** adds a further one. These pages have no edit mode of their own, and the cards of a page made of `sections` can only be changed in the code.
- **In any other dashboard, and after "Take control":** switch to edit mode, choose **Add card** and search for "Full House" under **By card**. **Edit card** changes one that is there already.

The automatic pages offer no editor for their cards.

Every option is optional, apart from `room` on the room card, `entity`, `entities` and `heading`. Leave a field empty for the automatic result. A list of entities also accepts `{ entity: light.living_group }` instead of the plain id.

A card follows the settings of the dashboard it is on, such as style, rooms and popups. In a dashboard made without this project it uses the defaults. After "Take control" every card carries a copy of the settings in `dashboard`. It only counts when the dashboard has no [`full_house` block](#after-take-control).

**"Customise popup"** appears only on a dashboard with settings of this project, also after "Take control". Elsewhere the change cannot be saved.

### Room card

One room at a glance: name, temperature, what is going on, and buttons for its most important devices.

| Option               | Meaning                                                                                                                         | Without it                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `room`               | Area id. Required                                                                                                               | The card asks you to choose a room                  |
| `wide`               | `true`: up to five automatic buttons, and twice as wide in a view of the type sections. Elsewhere the view decides on the width | Normal width, up to three buttons                   |
| `name`, `icon`       | Title and icon                                                                                                                  | Those of the room                                   |
| `color`              | `"r, g, b"` or `[r, g, b]`. Seen in `lamplight` and `rooms`; no effect in `sky` and `focus`                                     | The colour of the room                              |
| `subtitle`           | Fixed second line. Wins over `subtitle_entity`                                                                                  | What goes on in the room, such as "2 lights on"     |
| `subtitle_entity`    | Entity whose state is the second line                                                                                           | As above                                            |
| `subtitle_attribute` | An attribute of `subtitle_entity` instead of its state                                                                          | The state                                           |
| `hide_subtitle`      | `true`: no second line                                                                                                          | Shown                                               |
| `value_entity`       | Entity whose state is shown at the top right                                                                                    | The temperature of the room                         |
| `value_attribute`    | An attribute of `value_entity` instead of its state                                                                             | The state                                           |
| `hide_value`         | `true`: nothing at the top right                                                                                                | Shown                                               |
| `buttons`            | Own buttons, in this order. Each is an id, or `entity` with `icon` and `tap_action`. All of them are shown                      | [Automatic buttons](#taps)                          |
| `hide_buttons`       | `true`: no buttons                                                                                                              | Shown                                               |
| `tap_action`         | What a tap on the tile does: `more-info`, `navigate`, `url`, `perform-action`, `assist` or `none`                               | The page of the room, or a popup. See [Taps](#taps) |

```yaml
type: custom:fh-room-card
room: wohnzimmer
name: Lounge
wide: true
value_entity: sensor.living_humidity
buttons:
  - entity: light.living_group
    icon: mdi:floor-lamp
  - media_player.living_tv
  - entity: switch.coffee
    tap_action: { action: toggle }
```

The card says so when its room no longer exists, is hidden or has no devices to show. With own buttons, what does not fit in one row wraps to the next. The button of something that is neither on nor off, such as a sensor, never looks switched on. A button whose entity is gone stays, faint, with a warning icon, and a missing value shows "–".

### Device card

One device with its state and its usual control.

| Option         | Meaning                                                                                                     | Without it                                       |
| -------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `entity`       | The device. Required                                                                                        | –                                                |
| `name`         | Name on the card                                                                                            | The name of the device, without that of its room |
| `full_name`    | `true`: keep the name of the room in the automatic name                                                     | Left out                                         |
| `icon`         | Icon                                                                                                        | The icon that fits the device                    |
| `color`        | `"r, g, b"` or `[r, g, b]`. No effect in `focus`                                                            | The colour of the device                         |
| `hide_control` | `true`: without slider and buttons. The switch stays                                                        | Shown                                            |
| `tap_action`   | What a tap on the card does: `more-info`, `toggle`, `navigate`, `url`, `perform-action`, `assist` or `none` | The popup of the device                          |

```yaml
type: custom:fh-entity-card
entity: cover.living_curtain
name: Curtain
color: "90, 160, 110"
hide_control: true
```

### Device list card

Several devices as device cards side by side.

| Option      | Meaning                                                                                 | Without it |
| ----------- | --------------------------------------------------------------------------------------- | ---------- |
| `entities`  | The devices, in this order. Each is an id, or `entity` with `name` and `icon`. Required | –          |
| `full_name` | `true`: keep the name of the room in the automatic names                                | Left out   |

```yaml
type: custom:fh-devices-card
entities:
  - light.kitchen_ceiling
  - entity: switch.coffee
    name: Coffee
    icon: mdi:coffee
full_name: true
```

While the list is empty, the card asks you to choose devices.

### Active now card

The media players, thermostats, fans, humidifiers, vacuums and lawn mowers that are running.

| Option    | Meaning                        | Without it       |
| --------- | ------------------------------ | ---------------- |
| `areas`   | Area ids: only these rooms     | All rooms        |
| `exclude` | Entities that are never listed | Nothing left out |

```yaml
type: custom:fh-active-card
areas: [wohnzimmer, kuche]
exclude: [media_player.living_speaker]
```

Of the `areas`, those that no longer exist are passed over. When none of them exists, the card says so.

### Header card

Without a room: a greeting, the date and what matters in the home. With a room: its name and climate.

| Option       | Meaning                                                             | Without it                     |
| ------------ | ------------------------------------------------------------------- | ------------------------------ |
| `room`       | Area id                                                             | The header of the whole home   |
| `title`      | Instead of the greeting or the name of the room                     | Greeting or name of the room   |
| `hide_date`  | `true`: no date. A room has none anyway                             | Shown                          |
| `hide_chips` | List of the chips below the title to leave out, from the list below | All that have something to say |

- Without a room: `weather`, `problems`, `lights`, `openings`, `batteries`, `all_good`, `dark_mode`
- With a room: `temperature`, `humidity`, `presence`

`dark_mode` is the last chip, only an icon. A tap switches between light and dark, for your user and in all of Home Assistant; your theme and its colours stay. To let the mode follow your device again, choose "Auto" for the theme in your Home Assistant user profile. The chip is missing when the chosen theme does not have both modes.

"All good" counts hidden warnings as well: while there is a problem, an open window or door or a low battery, it does not appear.

```yaml
type: custom:fh-header-card
title: Welcome
hide_date: true
hide_chips: [weather, batteries]
```

On a dashboard that follows settings of this project, the header card also gives Home Assistant's bar at the top the look of the dashboard. Other dashboards keep their bar, and so does one whose settings cannot be read.

### Heading card

The title of a group of cards.

| Option    | Meaning            | Without it |
| --------- | ------------------ | ---------- |
| `heading` | The text. Required | –          |
| `icon`    | Icon before it     | No icon    |

```yaml
type: custom:fh-heading-card
heading: Lights
icon: mdi:lightbulb-outline
```

### Taps

| Where                 | Tap without `tap_action`                                                                           |
| --------------------- | -------------------------------------------------------------------------------------------------- |
| Room tile             | Opens the page of the room. Where there is none, a popup lists the devices of the room in groups   |
| Button on a room tile | A light is switched; a scene, script, button or input button runs; everything else opens its popup |
| Device card           | Opens the popup                                                                                    |

A right click on a button of a room tile opens its popup, and so does a long press where the browser reports one. This has not been checked on iOS.

The automatic buttons are one per kind of thing, such as light, media or cover, and more of a kind if space is left.

`tap_action` is written as in other Home Assistant cards. `more-info` opens the popup of this dashboard; on the room tile it lists the devices of the room. Home Assistant runs the other actions, with its own confirmation and error messages.

## Robot vacuums

The popup knows the vacuums of Dreame (community integration), Roborock, Ecovacs, Xiaomi and Roomba, and shows only what matters out of their many entities. Other vacuums get the basic controls.

To clean single rooms, assign the rooms of the vacuum to your areas once, in the settings of the vacuum in Home Assistant. The buttons then appear by themselves, if the integration supports it.

## Air purifiers

The popup knows the air purifiers of the integration Xiaomi Home (`xiaomi_miio`), including Airfresh. "Upkeep" shows how long the filters last, with a button to reset them where the device offers one. "More from this device" shows only PM2.5, PM10, temperature, humidity and CO2, as far as the device measures them. Speed and preset are among the controls, as with every fan.

If no filter or no reading is recognised, "More from this device" lists what the device offers, as for any other fan.

## What counts as a room

An area appears as a room when it has a light, thermostat, cover, presence sensor or contact. Hidden, configuration and diagnostic entities are left out. If something is missing, check first that it is assigned to an area.
