# Configuration

Everything is optional. Without any configuration the dashboard shows what it finds, and new devices appear on their own. Only what you change is stored.

Most of it needs no YAML:

- **"Edit dashboard"** in the menu of the dashboard: title, style, weather, rooms, hidden devices, own pages, title and icon of popups.
- **"Customise popup"** at the end of every device popup: what the popup shows.

Both are for administrators. A dashboard in YAML mode cannot be saved by Home Assistant; the popup editor then shows the finished block to copy.

## All options

```yaml
strategy:
  type: custom:full-house
  title: Home
  style: focus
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

| Option       | Meaning                                                                                                              | Without it                                                                     |
| ------------ | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `title`      | Title of the dashboard and of its home view in Home Assistant's bar at the top. The greeting stays                   | "Home"                                                                         |
| `style`      | `focus` or `air`                                                                                                     | `focus`                                                                        |
| `weather`    | Weather entity                                                                                                       | The first one found                                                            |
| `room_order` | Area ids, in the order you want; the others follow by name. In the style `focus` the first one gets a wide tile      | By name; in `focus` the room with the most devices comes first, on a wide tile |
| `hide`       | Entities to leave out everywhere                                                                                     | Nothing is hidden                                                              |
| `rooms`      | Per area id: `name`, `icon`, `color` as `"r, g, b"` (seen in the style `air`), `hide`                                | Name and icon of the area                                                      |
| `views`      | Own pages. With at least one, a bar at the bottom changes between the pages                                          | No bar                                                                         |
| `popups`     | Changes to popups, for all devices of a kind (`domains`) or for one device (`entities`). One device wins over a kind | Every popup shows what matters by itself                                       |

Lists of entities, in `hide` and in popups, accept `light.status_led` as well as `{ entity: light.status_led }`.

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

## Robot vacuums

The popup knows the vacuums of Dreame (community integration), Roborock, Ecovacs, Xiaomi and Roomba, and shows only what matters out of their many entities. Other vacuums get the basic controls.

To clean single rooms, assign the rooms of the vacuum to your areas once, in the settings of the vacuum in Home Assistant. The buttons then appear by themselves, if the integration supports it.

## Air purifiers

The popup knows the air purifiers of the integration Xiaomi Home (`xiaomi_miio`), including Airfresh. "Upkeep" shows how long the filters last, with a button to reset them where the device offers one. "More from this device" shows only PM2.5, PM10, temperature, humidity and CO2, as far as the device measures them. Speed and preset are among the controls, as with every fan.

If no filter or no reading is recognised, "More from this device" lists what the device offers, as for any other fan.

## What counts as a room

An area appears as a room when it has a light, thermostat, cover, presence sensor or contact. Hidden, configuration and diagnostic entities are left out. If something is missing, check first that it is assigned to an area.
