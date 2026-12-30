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

It is for the maintainer's own home first and is meant to be offered to others later. The GitHub repository is public, history included. So: nothing tied to one home, texts in many languages, tests, and no private data in the repository (no real entity ids, names, addresses or screenshots of a real home).

## Decisions

| Topic                   | Decision                                                                                                                                                                                                                                                                                                                                                                                                                                  | Why                                                                                                                                                                                                                              |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Basis                   | New project, not a fork of [Elstar](https://github.com/Mrtnvw/elstar-dashboard)                                                                                                                                                                                                                                                                                                                                                           | Elstar ships one built file without sources or tests, and needs `button-card` and Bubble Card                                                                                                                                    |
| Tooling                 | TypeScript, Lit, Vite, Vitest; set up like [House of Cards](https://github.com/JtheGunner/ha-house-of-cards)                                                                                                                                                                                                                                                                                                                              | Proven setup by the same maintainer                                                                                                                                                                                              |
| Dependencies            | No other community cards required                                                                                                                                                                                                                                                                                                                                                                                                         | Fewer things that break with a Home Assistant release                                                                                                                                                                            |
| Look                    | Five styles, chosen with `style:`: `lamplight` (default), `rooms`, `sky`, `focus` and `theme`; described in [DESIGN.md](../DESIGN.md). Decided by the maintainer after three rounds of mockups. Device cards stay neutral and only icon, slider and switch are coloured; the background follows the time of day. The style `air` is retired and shown as `lamplight`                                                                      | `focus` alone lacked character; whole cards in strong colours were too glaring. Whoever prefers a single colour keeps `focus` and may choose the colour (`accent_color`)                                                         |
| Home view               | "Active now" sits beside the rooms (the view's `sidebar`), below them on a phone                                                                                                                                                                                                                                                                                                                                                          | Uses the free space on a desktop                                                                                                                                                                                                 |
| Hints                   | A chip in every header without a room shows one hint after the other, in a fixed place and size; a tap lists all in a popup. The former card stays in the card picker, but the home view does not have it. Chips and tiles do not repeat the hints, except for danger on the tile of Security. `hide_chips: [hints]` without the card brings the chips for problems and low batteries back                                                | The card took much space and was at the very end on a phone, where nobody saw it. A chip after the others, one that floats at the bottom and a list that opens in place were rejected: they come late, cover the page or move it |
| Topics                  | What belongs to the whole home has a tile below the rooms and a page: Household and Security, or one shared tile where there is too little for two. The header takes its figures from the same functions, and also counts open contacts that are still an open question                                                                                                                                                                   | One tap from the home view to the details, and header and tile never contradict each other                                                                                                                                       |
| Fields of life          | Sensors that no topic uses are sorted into activity, health, technology, development, energy, media and environment by their properties, with only a short list of known integrations. Activity and health are decided per value and per device, so a watch gives its steps to one and its pulse to the other; all others per integration. Activity and technology are clear, the others a question                                       | A list of known integrations recognises nothing new, and learning from use has nothing to learn from in a new home. A device stands for one person. Health is private                                                            |
| Suggestions             | One question per field, not per integration or sensor, at most three at a time, and none for what is already shown or has no current value. In doubt, nothing is asked. A quiet line at the end of the main column of the home view leads to them                                                                                                                                                                                         | Decided by the maintainer: as few mistakes and questions as possible. An answer also covers integrations that are added later                                                                                                    |
| No page for fields yet  | What is recognised or accepted is listed on "What was found" as "Without a page yet"                                                                                                                                                                                                                                                                                                                                                      | A page "More" would be the kind of collection nobody wants, and would be thrown away once the fields have pages                                                                                                                  |
| Today                   | One card above the rooms with the next three events, or open tasks without a calendar, and a page with seven days and the to-do lists. Events and items come through `calendar/event/subscribe` and `todo/item/subscribe`, one subscription per entity for all cards, which begins anew when the entity was unavailable, because after a reload of its integration nothing else tells; the number of open tasks is the state of the lists | What is on comes first; the card keeps its height, so that the rooms below never move                                                                                                                                            |
| People                  | A chip in the header and the lines of Security say who is at home, only from sources that can be believed. The choice of the user wins, then a helper that belongs to the person, then the person and its trackers. More than 35 changes between home and not home in 7 days make a source unbelievable, also when automations use it. Without agreement or a usable history the person is "unsure"                                       | A wrong "nobody at home" is worse than none. Decided by the maintainer: the chip only tells, and trackers without a person are never offered                                                                                     |
| Room tiles              | One icon per kind, the active device of a kind first. Lights keep their place                                                                                                                                                                                                                                                                                                                                                             | A tap switches a light, so the next tap must reach the same one                                                                                                                                                                  |
| Styling                 | In the dashboard itself; light and dark follow Home Assistant, and a chip in the header switches them there, for all of Home Assistant. Only the style `theme` takes the colours of the Home Assistant theme, not its fonts or shapes. With `theme_color` lit rooms in `lamplight` take its primary colour. A switch for all styles was rejected: the others get their colours from lamps, rooms and the time of day                      | Works without a second installation, and other dashboards stay as they are. Whoever chose a theme can still have it here                                                                                                         |
| Light of the lamps      | A soft glow from above on a bright, warm tile, with muted colours. Compared with the same colours at less opacity and with pastel colours all over the tile                                                                                                                                                                                                                                                                               | Chosen by the maintainer. Full colours glared, above all with several lamps; less opacity looked pale and dirty; pastel left one flat area of colour with many lamps                                                             |
| Pages                   | A bar at the bottom changes between home, Today, Household, Security (or their shared page) and the own pages of the user (`views`), on every page and in every room, once there is a second page. Rooms, devices without a room and "What was found" belong to home. A small number says what is open or needs the user. `bar` hides and sorts. To Home Assistant all but home are subviews, so that its tabs do not appear as well      | Decided by the maintainer: every important page is one tap away. The tiles stay. No jump between rooms: the way is home, then the room                                                                                           |
| Design values           | Only through `--fh-*` variables in `src/core/tokens.ts`                                                                                                                                                                                                                                                                                                                                                                                   | A style is then one more set of values                                                                                                                                                                                           |
| Languages               | 17, always all complete (`src/core/locales/`); English for every other one. `pt-BR` is a language of its own, every other Portuguese is European. `no` means Bokmål. Traditional Chinese gets English, not the simplified script. All but German and English are translated by machine                                                                                                                                                    | Texts, dates and numbers follow the same rule. State names such as "Partly cloudy" come from Home Assistant in the user's language                                                                                               |
| Configuration           | Only what differs from the automatic result is stored                                                                                                                                                                                                                                                                                                                                                                                     | New devices keep appearing on their own                                                                                                                                                                                          |
| Popup controls          | Own controls for every kind; only what the device supports is shown. A full bar on a cover means open. Unlocking asks first, a lock with a code is left to Home Assistant. "More from this device" shows a lock as a card that leads to its popup, because Home Assistant's own row unlocks with one tap                                                                                                                                  | One look, no repeated name, no accidental unlocking                                                                                                                                                                              |
| Back button             | Goes one level up and then closes the popup, through an own history entry. An entry whose popup is gone, after a page change or a reload, is skipped                                                                                                                                                                                                                                                                                      | Expected on a phone; Home Assistant's dialogs on top keep working                                                                                                                                                                |
| Popup editing in the UI | A simple version in stage 2, the complete one in stage 3                                                                                                                                                                                                                                                                                                                                                                                  | Important to the maintainer                                                                                                                                                                                                      |
| Special cards           | Vacuum map with zones and remote controls: embed existing cards in the popup for now                                                                                                                                                                                                                                                                                                                                                      | Building them is a project of its own                                                                                                                                                                                            |
| Own cards               | Seven cards can be added and edited by hand. Every option is optional, and only differences are stored                                                                                                                                                                                                                                                                                                                                    | A dashboard arranged by hand needs cards that can be adjusted                                                                                                                                                                    |
| Where the cards live    | In this repository, not in one of their own. To be reconsidered when a second project needs the same cards                                                                                                                                                                                                                                                                                                                                | They share room detection, styles, popups and texts; a second repository would mean two installations whose versions have to be matched by hand                                                                                  |

"Take control" in Home Assistant turns the dashboard into a fixed copy without automation. The cards can be changed one by one, and the settings stay in one place, see [After "Take control"](#after-take-control). The documentation has to say what is lost: new rooms and devices, and updates of the layout.

## What Home Assistant allows

Home Assistant calls `generate(config, hass)` and shows the dashboard configuration it gets back. Selection, order, views, cards, popups and design are entirely up to this project. References: [custom strategies](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-strategy), [custom cards](https://developers.home-assistant.io/docs/frontend/custom-ui/custom-card).

- `window.customStrategies` lists the dashboard under "Community dashboards" (since 2026.5).
- `getConfigElement` provides the visual editor of the strategy, an official interface. Home Assistant shows it in its own dialog ("Edit dashboard"), hands over the configuration with `setConfig`, takes changes from `config-changed`, saves and offers the YAML code. Its "Cancel" drops changes without asking. When `setConfig` throws, it shows the code. With `noEditor` there would be no dialog at all.
- `static registryDependencies` of the strategy names the registries after whose change Home Assistant generates the dashboard again. A version that does not know it generates the dashboard only when it is opened; everything else works the same.
- There is no native action to open a popup with own content, so the popup is an own element.
- The frontend's internal components are not a supported interface for custom cards and change almost monthly. Use as few as possible; at present `ha-icon` and `window.loadCardHelpers`; in the popup editor and the settings `hui-card-picker`, `hui-card-element-editor`, `ha-form` and `ha-yaml-editor`, each with a fallback; `ha-form` also in the editor of the cards, which shows a note instead when it is missing, with the selectors `ui_action`, `attribute`, `color_rgb` and `object` with `fields`; the `hass-action` event, by which a card hands a tap action to Home Assistant; the websocket command `lovelace/config` and the `lovelace_updated` event, by which cards read the dashboard they are on; the websocket commands `calendar/event/subscribe` and `todo/item/subscribe`, by which Today gets events and tasks, each with a message on its card when it is refused; `history/history_during_period` and `search/related`, by which `src/core/topics/presence-store.ts` learns how steady a source for presence is and which automations use it (without the first, people are unsure; without the second only the hint is missing); `hass.loadBackendTranslation("title")`, which loads the names of integrations for "What was found" (without it, their domains are listed); the variables of a theme on the root of the page, listed in [DESIGN.md](../DESIGN.md#colours-of-the-user), each with a fallback; `hui-root`, whose bar and gaps `src/core/page.ts` adapts while the dashboard is shown, inside it the element with the class `header`, which gets the picture of the background and loses its shadow (`--bar-box-shadow`; without the element the bar has one colour, that of the upper edge), and `hui-view-container`, which gets space for the bar at the bottom; `preview`, which Home Assistant sets on every card while the dashboard is edited, and by which the header hides its gear and the cards notice that they are no longer automatic; `hui-view-background`, which `src/core/page.ts` pins so that the background stays in place while the page scrolls, and whose property `background` says whether the page has our background or another one, read again whenever the element changes its style (without the property the bar has one colour; `background-attachment: fixed` scrolls on iOS; without the element the background scrolls with the page); `--ha-sidebar-width`, by which the bar finds the middle of the page; `--safe-area-inset-top` and `--safe-area-inset-bottom`, by which popups and the bar keep clear of the bars of a phone, also of those that Home Assistant's app reports (without them popups ask the browser); `hass.selectedTheme`, by which the cards notice that another theme was chosen, and `--primary-color` of the whole page, read by `src/core/theme-color.ts` (without it the lamps keep their own colours); the `settheme` event, by which the header asks for light or dark as the user profile does, while Home Assistant stores the choice, with `hass.themes` and its `darkMode`, by which `src/core/dark-mode.ts` finds out whether both modes can be shown (without them the chip is missing); `hidden`, `connectedWhileHidden` and the event `card-visibility-changed`, by which the card with the hints vanishes without a gap and still stays on the page, where the other cards find it (without them an empty gap is left); plus the names of Home Assistant's colour variables in `src/core/ha-theme.ts`.
- The popup is attached inside the shadow root of `<home-assistant>`. Built-in cards find their data only there, and their events reach Home Assistant only from there.

## Settings of the dashboard

"Edit dashboard" in the menu of the dashboard opens them (`src/strategy/settings-editor.ts`; what each change does to the configuration is in `src/core/settings-edit.ts`):

- Title, style, the colour of the style `focus`, in `lamplight` the colour of the theme, and weather
- Rooms: order, name, icon, colour, hidden or not
- Hidden devices
- Own pages: add, sort, remove, title, icon, address and cards. A page made of `sections` keeps its content, which can only be changed in the code
- Bar: hide and sort its pages, and back to the default order. Only the difference is stored: the order up to where the rest follows as usual
- Popups: title and icon for a device or a kind, and back to the default. Their content is changed in the popup itself

The last line is a link to the page "What was found" of the dashboard behind the dialog. It is missing where that page shows another dashboard, where the settings cannot be saved, and after "Take control" once the page was removed. In Home Assistant's dialog, changes that are not saved are lost on the way, which the line says as soon as there are some. Our own dialog, which the gear opens after "Take control", asks before it drops them.

A change the dashboard could not show is not handed over; the editor says why and keeps what was typed. The style is not previewed, because the dashboard behind the dialog sets it. Pages without a `path` get the one they have had so far as soon as pages are added, sorted or removed, so that every page keeps its address. When the address of a page changes or the page is removed, `bar` follows.

## After "Take control"

Home Assistant stores what the strategy returns and drops `strategy`. Everything at the top level stays, so the strategy returns its configuration there once more, as `full_house` (`src/core/saved-dashboard.ts`).

- **Precedence:** our `strategy`, then the block, then the first `dashboard` on a card. The copies on the cards count only without a block. They stay in generated cards, so that an automatic dashboard needs no request; `markGenerated` tells such a configuration from a saved copy. The mark goes with the first `preview` on a card, because only a dashboard that is no longer automatic can be edited; Home Assistant keeps the cards of the strategy until the page is loaded again.
- **Access:** a gear in every header card, for administrators. Decided by the maintainer: it is visible at once, also on dashboards taken over earlier. It is hidden in edit mode, because Home Assistant holds its own copy of the dashboard there and would overwrite what is saved.
- **Dialog:** `src/strategy/settings-dialog.ts` shows the same editor with `isTakenOver`, without what only the strategy can do: order and hiding of rooms, own pages. Stored values stay. The group for the bar is there where a page has one.
- **Bar:** its card carries every page it can show and applies `bar`, `topics.hide`, `visible` and deleted pages while it draws, so that settings also count for the bars that are there. A dashboard taken over before there was a bar gets none.
- **Saving:** only what was changed in the dialog is applied to what is saved at that moment (`mergeSettings`). In `views` only titles and icons follow, for the paths `home` and `room-<area id>`, because Home Assistant shows them itself. Without a title in the settings the home view gets an empty one (`barTitle`): if it were missing, Home Assistant would show the name of the dashboard.

## Cards

The room, device, device list, "active now", hints, header and heading cards are offered in the card picker (`window.customCards`, `src/cards/picker.ts`). The bar at the bottom is not, because it only works with the pages the dashboard builds. The same applies to the cards of the topics: today and its page, the tiles, Household, Security, machines, devices without a room, "What was found" with the links to it, and the line about suggestions. They have no editor and no entry in the picker; their configuration is what the dashboard generates, and after "Take control" it can be changed as code. The options of the others are described in [configuration.md](configuration.md#cards). `setConfig` checks them (`src/core/card-options.ts`).

One editor serves all cards (`src/cards/editor/card-editor.ts`). Each card has a description of its fields (`descriptions.ts`), and what says nothing is not stored (`clean.ts`). Keys the editor does not know, such as `dashboard`, `grid_options` or `visibility`, stay. The list of own buttons was checked with Home Assistant 2026.11.0, the minimum in `hacs.json`.

A card that does not come straight from the strategy asks for the saved dashboard of its page (`src/core/shown-dashboard.ts`). The answer is kept until the dashboard changes and says five things:

| Question                          | Answer                                                                                                                                                                                                                                                                                       |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Which configuration applies?      | `strategy` of this project, else `full_house`, else the `dashboard` of the card, else the first one on another card, else none                                                                                                                                                               |
| Does the page of a room exist?    | With the strategy: yes. Else only if a view has the path `room-<area id>`                                                                                                                                                                                                                    |
| Does another page exist?          | With the strategy: yes. Else only if a view has its path. The tiles of topics, today and the line for devices without a room are no buttons where their page is known to be gone, and the links to "What was found" are missing                                                              |
| Which topics have a card?         | With the strategy: those of the layout. Else those with a tile on any view, and today with one of its cards. The header says the rest in the chip `device`. "What was found" names only these places, and without a tile those where a card of Security or Household always shows the device |
| Can settings and popups be saved? | Wherever a configuration was found                                                                                                                                                                                                                                                           |

Until the answer is there, such a card leaves the style of the page alone. Without an answer (an error, or silence for 15 seconds) it uses its own `dashboard`, else the defaults, but a header leaves Home Assistant's bar alone: the dashboard may be one of another kind.

A card says what it lacks with a notice (`src/cards/notice.ts`): a room tile without a room it can show, a header of a room that is gone, a device list without devices, and "active now" when none of its rooms exists.

The previews in the card picker follow the same answer. Where no room has a device, they show the first light, else the first device of a kind that has a popup; hidden, configuration and diagnostic entities are left out there, too.

The title of a topic page is an ordinary header card with `hide_date` and every chip in `hide_chips`, so it means the same when it is edited after "Take control". "Active now" applies `areas` and `exclude` to machines as well: the area is that of the machine, also one that is no room, and excluding any entity the card of the machine reads excludes the machine. An action that somebody chose for a socket runs without a question, because it was chosen; the automatic tap opens the popup, which asks.

The page "What was found" (`topic-found`) is generated for every home. `src/core/found/` turns what was found into lines (`lines.ts`), their states and choices (`choices.ts`) and the counted rest (`rest.ts`), `src/core/topics-edit.ts` turns a choice into a change of `topics`, and `src/cards/found-card.ts` shows it:

- A line stands for a device on a page of a topic. Leaving out a machine or a vacuum takes its parts along, but nothing else on the device: a leak sensor on a washer goes on warning. "Show" brings back exactly what the line stands for. A choice concerns only the topics; the rooms stay as they are. A level that only the user could explain has a line of its own.
- Saving makes Home Assistant take all cards away and draw the dashboard anew. What is open, the order of the lines and choices on their way therefore live in `src/cards/found-session.ts`, as long as the address stays the same. A later choice for a line replaces the earlier one; the line of a person has two settings, its source and whether it is shown, and each replaces only itself. Nothing of it is stored in the browser. `src/core/hold-place.ts` keeps the height of the page meanwhile, so that it does not jump, and cards that replace others on the same page do not fade in (`src/cards/base-card.ts`).
- Only administrators have buttons, only where the dashboard has settings of this project, and not in edit mode, for the same reason as the gear.
- After "Take control" a choice goes into `full_house`, which all cards read. Tiles, cards and pages stay as they are then, so `src/core/found/by-hand.ts` replaces the places of the layout with those that are on the dashboard: a line never names a page without a card, and calendars and lists have no button where no card shows them. A tile is a place for all devices of its topic, the card of Security too. Without a tile, the lines of Household are one only for devices with parts and for plants, because they have others only while these need the user; the list of robots and the card of a machine are one for what they show. What has no place is said to have none, right at its lines, and the header is mentioned only where one has the chips for all of them: `device`, for Security also `openings` and, where no hints are shown, `problems`. The list of robots on the page of Household has no ids but `robots: true`, so that it follows the choices, too; a list with `entities` is that of the user and is never filtered. It is generated beside machines alone, too, because it says when neither a machine nor a robot is left.
- What the topics cannot use is only counted, by integration, with the names Home Assistant has for them (`component.<domain>.title`). A dashboard does not have these names, so they are loaded when the list is opened or as soon as a line has one.
- Fields of life and what could be useful (`suggestions.ts`, `field-lines.ts`, `field-choices.ts`) are choices about a field or a source, never about single sensors. A source of activity or health is a device, so leaving it out takes it out of both. "Show" takes such a choice back, and stores `show` only for a field that would else be a question again. What the page has suggested stays while it is open, whatever its values become, and keeps its key when its devices are grouped differently, so that an open question stays open. All lines about the same source share one choice, so that the last press counts; a choice for several devices replaces earlier ones that it covers completely, and its failure is forgotten once each of them was decided later. The home view says in one line how many are open (`suggestions-card.ts`).
- `Discovery.fields.privateThings` holds every device that tells about somebody's health, also by a mere state such as "asleep", which is no value for the field. Only administrators see lines about them; for others they are not even counted in the rest. Where such a phone is the source of a person, they read "A private device". Only the steps that a watch tells by itself stay visible with its name.

What is neither on nor off, such as a sensor or a choice, does not look switched on as a button of a room tile (`hasOnOff` in `src/core/state.ts`). On a device card and in popups it still does, because the dashboard shows low batteries that way.

## Presets for integrations

Some devices bring hundreds of entities. A preset says which of them matter and what for. It recognises them by `translation_key`, the integration's own key, which Home Assistant hands to the frontend together with each entity. So it depends neither on names nor on the language. Where nothing is recognised, the popup shows what it can without a preset. `src/core/device-preset.ts` picks the preset for a kind of device; `src/core/preset.ts` holds what the presets share.

There is one exception: a sensor without a `translation_key` is recognised by its `device_class`, but only if it belongs to the same device and comes from the same integration (`platform`) as the main entity. Integrations often give common readings such as temperature and humidity no key, because Home Assistant names them by their `device_class`; without the exception they would be missing. The integration has to match because others can add sensors to the same device. A sensor with a key the preset does not know is never recognised by its class.

**Robot vacuums** (`src/core/vacuum-preset.ts`), with the keys of Dreame (community integration), Roborock, Ecovacs, Xiaomi and Roomba:

| Part of the popup     | Content                                                                                                                                  |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Controls              | Warnings, single rooms, suction power, cleaning mode, mop, route, actions of the station                                                 |
| Upkeep                | How long brushes, filter, sensors and other parts last, with their reset button. Section `upkeep`                                        |
| More from this device | Only current room, progress, area, time and last cleaning, instead of the first twelve entities; only when upkeep and readings are known |

- Single rooms use Home Assistant's own `vacuum.clean_area`, so they work with every integration that supports it. The user assigns the rooms of the vacuum to areas once, in its settings in Home Assistant. Only the registry knows the result (`config/entity_registry/get`, allowed for every user); without it the popup tells administrators what to do.
- When settings exist per room under the same key, those with ids such as `select.<vacuum>_room_1_cleaning_mode` are never used, and of the others the shortest is that of the whole vacuum. Whoever renames the ids of the rooms may have to `hide` them.
- Roborock's station is a device of its own. It belongs to the vacuum whose identifier it carries, followed by `_dock`.
- An entity the user has hidden is not replaced by a similar one.
- Roborock's Q10 reports how long a part has been used, not what is left. That does not tell when it is due, so the preset has no upkeep for it. A level whose meaning the user gave on "What was found" is listed.
- The keys were read from the source of the integrations. Only the invented home has been tried, not a vacuum of each make.

**Upkeep of any device** (`src/core/upkeep.ts`): the popup lists the parts its preset knows and those that the topics found, each once, so it never lacks what a line in Household has said. This also covers devices without a preset, such as printers, lawn mowers and washing machines.

- Sensors of one device are about the same part when their keys are the same without the words for time, rest and use (`partNamed` in `src/core/discovery/words.ts`), and when they differ in unit or in left and used: `mop_pad_left` in percent and `mop_pad_time_left` in hours. Where two have the same key, unit and meaning, all with this key stay parts of their own. Only pairs without a word in common are listed, in the preset for vacuums.
- The percentage counts first, then what is left, then what is used; a sensor that is unknown is passed over. The part is due if one of its sensors says so, and its line shows that one.
- Saved sections without `upkeep` hide it only while no part is due. The editor lists it as hidden, so that it can be brought back. Parts left out under `topics` do not count.
- A device that has nothing but parts opens with one of them. The popup then has the name of the device, and its state if exactly one sensor of the class `enum` tells it.

**Air purifiers** (`src/core/air-purifier-preset.ts`), entities of the kind `fan` with the keys of `xiaomi_miio`, including Airfresh VA2, VA4, A1 and T2017:

| Part of the popup     | Content                                                                                                                                                        |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Controls              | Speed and preset, as for every fan. No child lock, display or buzzer                                                                                           |
| Upkeep                | What is left of `filter_life_remaining`, `dust_filter_life_remaining` and `upper_filter_life_remaining`; the last two with their reset button, if there is one |
| More from this device | PM2.5, PM10, temperature, humidity and CO2, only when a filter and a reading are known; otherwise the first twelve entities                                    |

- PM2.5 has the key `aqi` on most models and none on Airfresh A1 and T2017, where its `device_class` tells. The integration sets `aqi` in its source (read in Home Assistant 2026.12.2), but its text files do not contain it.
- The days that are left and the hours used are shown only where the percentage is unknown, or where the days say that the filter is due.
- A fan without a known filter is not taken for a purifier, whatever it measures.
- A filter that reports nothing when the popup opens has a line with a dash, so that nothing moves when its value arrives.
- IKEA's purifiers (`tradfri`) use the keys `aqi` and `filter_life_remaining` as well and are recognised, too. They report the filter in hours.
- The keys were read from the source. The preset has not been tried on a real purifier.

## Popup editor

"Customise popup" at the end of every device popup, for administrators only, and only where it can be saved (see [Cards](#cards)):

- Show, hide and sort sections, by dragging or with the arrow keys
- Add text, entities or any card, each with an optional heading
- Scope: this device only, or all devices of its kind. A change for the kind also replaces the own content of the device it is made on; other devices with own content keep it, and the editor says how many there are
- Leaving with unsaved changes asks first, whichever way: "Cancel", close, Escape, back button, a page change or a reload. Browsers allow a page to prevent Escape and Android's back gesture only once in a while, so the popup opens again when it was closed from outside
- Card code that is not valid blocks saving. The preview of a card cannot be operated
- Reset to the default. Title and icon stay; they are in the settings of the dashboard

How saving works (`src/core/dashboard-store.ts`):

- It reads the saved dashboard (`lovelace/config`), changes only the settings, in `strategy` or in `full_house`, and writes it back (`lovelace/config/save`). Home Assistant then rebuilds the dashboard without reloading the page. The open popup gets the new configuration directly.
- One change waits for the one before it, so that two quick ones are both saved. There is one way to save (`saveSettings` in `src/core/dashboard-store.ts`), for the popup editor, "What was found" and the settings after "Take control". Loading another page would break a change off, so the browser asks as long as one is being saved. Another page of Home Assistant does not break it off, and nothing asks.
- Only what differs from the automatic content is saved.
- Home Assistant cannot save a dashboard in YAML mode. The editor then shows the finished `popups:` block to copy, and "What was found" the `topics:` block with all choices so far. After "Take control" both show the whole `full_house:` block instead, for the top level of the file.
- When Home Assistant does not answer within 15 seconds, the editor says so and can be used again.
- A dashboard without settings of this project is never overwritten, and a configuration that would not pass validation is never saved.

Home Assistant's own card editor **can be embedded**. Tried with 2026.12.2 inside the popup, on desktop and phone, in light and dark:

- `hui-card-element-editor` shows the visual editor of a card, switches to YAML and reports every change as `config-changed`. A card without a visual editor gets the YAML field on its own.
- `hui-card-picker` offers the card selection and returns the start configuration of the chosen card.
- Invalid code causes no `config-changed`. Only the `value-changed` of the code field inside tells (`isValid: false`), and a late `config-changed` with the last valid state may follow.
- Entity pickers and Home Assistant's dialogs open above the popup, and the popup stays open.
- Both elements load on demand only. They are available after creating a `vertical-stack` card through `window.loadCardHelpers()` and calling `getConfigElement()` of its class.
- They need `hass`, a `lovelace` object (`{ config: { views: [] }, editMode: true }` was enough) and the configuration as `value`.

These elements are internal and may change with any release. So `src/popup/editor/ha-elements.ts` checks that they exist. Without them the editor falls back to `ha-yaml-editor`, and for entities to a plain text field. Cards from other projects keep part of their own look.

## Stages

1. **Prototype:** home view, rooms, a light popup and a popup with own content, Minimalist look in light and dark.
2. **Everyday use:** all common device types with their own popups, a simple popup editor in the UI, tested with a real home.
3. **Extension:** full visual editor, more integrations (presets as in House of Cards), documentation, release.

The maintainer has released stage 3. The visual editor, the topics with "What was found", the presets for robot vacuums and air purifiers, and everything a release needs exist; further presets follow, each on its own. About 80–90 % of a home should be right without configuration; the rest needs simple settings that survive updates.

## What exists

Stage 1 is finished and its layout approved by the maintainer. The device popups and the popup editor of stage 2 are written, tested and checked in a local Home Assistant 2026.12.2; selection and speed were checked with a snapshot of a real home. The look of stage 1 has been replaced twice; of the styles there are now, the maintainer chose `lamplight` as the default. For what is left see [Open points](#open-points).

| Path                                           | Content                                                                                                                                                                                               |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/core/home-model.ts`                       | Selection: turns registries and states into rooms                                                                                                                                                     |
| `src/core/config.ts`                           | Configuration, its validation, and which popup applies to an entity                                                                                                                                   |
| `src/core/vacuum-preset.ts`, `vacuum-rooms.ts` | What matters on a robot vacuum, and the rooms it can clean one by one                                                                                                                                 |
| `src/core/air-purifier-preset.ts`              | What matters on an air purifier                                                                                                                                                                       |
| `src/core/device-preset.ts`, `preset.ts`       | Which preset applies to a device, and what the presets share                                                                                                                                          |
| `src/core/names.ts`, `state.ts`                | Short names within a room; icon, colour and text of a state                                                                                                                                           |
| `src/core/tokens.ts`, `fonts.ts`               | Design values of the styles for light and dark, fonts; explained in [DESIGN.md](../DESIGN.md)                                                                                                         |
| `src/core/scenes.ts`, `time-of-day.ts`         | The backgrounds, and which time of day it is by the sun or the clock                                                                                                                                  |
| `src/core/color.ts`, `accent.ts`               | Colours made legible on their background; the colour of a device                                                                                                                                      |
| `src/core/filled.ts`, `theme-colors.ts`        | The values of a style with a single colour; the colours of the Home Assistant theme                                                                                                                   |
| `src/core/room-look.ts`, `lamp-light.ts`       | The colours of a room tile, and the light of its lamps                                                                                                                                                |
| `src/core/theme-color.ts`                      | The primary colour of the theme chosen in Home Assistant                                                                                                                                              |
| `src/core/dark-mode.ts`                        | Switching Home Assistant between light and dark                                                                                                                                                       |
| `src/core/page.ts`                             | Home Assistant's bar and card gaps in the look of the dashboard                                                                                                                                       |
| `src/core/locales/`                            | The texts, one file per language; `en.ts` has the comments for translators                                                                                                                            |
| `src/core/discovery/`                          | What the devices of a home can do, which topics follow from that, and which fields of life their sensors speak of                                                                                     |
| `src/core/topics/`                             | What the topics say of their devices right now; `feed.ts` shares the subscriptions to calendars and lists                                                                                             |
| `src/core/found/`, `topics-edit.ts`            | The lines of "What was found" with their reasons and choices, and what a choice changes in the configuration                                                                                          |
| `src/core/bar.ts`                              | Which pages the bar can show, and which of them it shows to the user in which order                                                                                                                   |
| `src/strategy/settings-editor.ts`              | The settings of the dashboard, shown by Home Assistant                                                                                                                                                |
| `src/strategy/settings-dialog.ts`              | The same settings in our own dialog, after "Take control"                                                                                                                                             |
| `src/core/saved-dashboard.ts`                  | Where the settings are in a saved dashboard, and how they are changed there                                                                                                                           |
| `src/core/settings-edit.ts`                    | What the settings change in the configuration                                                                                                                                                         |
| `src/strategy/dashboard.ts`                    | Home view, one subview per room, the user's own pages and the bar on all of them                                                                                                                      |
| `src/strategy/topic-views.ts`, `view.ts`       | The tiles and pages of the topics, and what all generated views share                                                                                                                                 |
| `src/cards/`                                   | Header, headings, room tile, device card and list, "active now", hints, today, tiles and pages of the topics, devices without a room, "What was found", the line about suggestions, bar at the bottom |
| `src/cards/editor/`, `src/cards/picker.ts`     | The visual editor of the cards, and their entries in the card picker                                                                                                                                  |
| `src/core/shown-dashboard.ts`, `answer.ts`     | What the saved dashboard says about the cards on it; a time limit for answers                                                                                                                         |
| `src/core/card-options.ts`, `card-actions.ts`  | Checks of the card options, and what a tap does                                                                                                                                                       |
| `src/core/room-groups.ts`, `main-room.ts`      | The devices of a room by kind, and which room leads the dashboard                                                                                                                                     |
| `src/components/`                              | Slider, switch, bar, temperature ring, chip with the hints                                                                                                                                            |
| `src/popup/`                                   | Popup frame, back button, embedding of other cards in the dashboard's colours                                                                                                                         |
| `src/popup/controls/`                          | Own controls per kind of device                                                                                                                                                                       |
| `src/popup/editor/`                            | The popup editor                                                                                                                                                                                      |
| `src/core/popup-edit.ts`, `dashboard-store.ts` | What the editor changes in the configuration, and saving it; `hold-place.ts` keeps the page in place meanwhile                                                                                        |
| `dev/custom_components/full_house_demo/`       | An invented home with the awkward cases of real ones                                                                                                                                                  |
| `scripts/release-notes.ts`                     | The notes of a release, taken from the changelog                                                                                                                                                      |
| `test/`, `src/**/*.test.ts`                    | Tests next to the code; `test/fixture.ts` builds a home, `test/mount.ts` shows an element                                                                                                             |
| `test/e2e/`, `playwright.config.ts`            | Browser tests against a real Home Assistant with the invented home                                                                                                                                    |

### Selection rules

- Hidden, configuration and diagnostic entities are left out. Batteries are the exception, for the warning.
- An area counts as a room only if it has a light, thermostat, cover, presence sensor or contact. An area for online services is none.
- Lights in a group of the same room are folded into the group and appear in its popup.
- A light on a device with a media player is the screen of a browser or tablet, not a light of the room; also while the media player is hidden.
- A device of an integration that makes one of every browser that shows the dashboard (`BROWSERS` in `src/core/discovery/integrations.ts`, only `browser_mod`) is left out everywhere, unless one of its entities is in `topics.show`. A tablet with Fully Kiosk stays, because many use it as a speaker.
- Lights, thermostats, covers, media players, fans, locks and vacuums that no room shows, because they have no area or one that is no room, appear after the rooms: by kind where fewer than half of them have an area, else as one line that opens their own page. Services and what is hidden are not among them, and a light group stands for its lights as in a room, which its popup lists.
- Switches and cameras of a device that has a main entity (vacuum, light, thermostat, ...) are its settings and do not appear on their own. The same applies to switches of presence sensors.
- One presence sensor per device: its result, not raw readings such as "moving target".
- The open window detection of a thermostat is not a window.
- The room temperature comes from the area's setting, else a sensor that also measures humidity, else the thermostat. Plant sensors do not count.
- A machine that runs a program is shown under "Active now" while it runs or needs the user, with its own card and popup.
- A switch that measures power in the area of such a machine counts as its socket, and while a machine has no area, every such switch in the home does. So does one that has no area itself, as soon as there is a machine. The same applies to a switch on the device of the machine itself, wherever it is, when that device measures power: such as a plug that reports the program, or a machine with a power switch of its own. What only sets or reports something on the plug, such as a child lock, does not matter. A light, fan, cover or lock on the device does not matter either, because a socket can have a night light and one channel of a relay can be shown as any of them; a thermostat, media player, vacuum, lawn mower, humidifier or camera does, because such a device only uses power itself. A group of switches with a protected one in it is protected as well. A socket has no switch on its card, and its popup asks before it switches off. That button is shown whatever sections were saved. A machine that the user left out of the topics still counts, because it runs as before; only `topics.switchable` gives the switch back. Hidden entities count for this decision and for nothing else, whether they are hidden in Home Assistant or with `hide`: hiding a sensor must not bring back a switch that stops a program. A disabled entity has no state and is unknown to the dashboard, so it cannot count.
- What can stand open: a contact of the class `window`, `door`, `garage_door` or `opening` that belongs to the building, a lock that is no child lock, and a cover of the class `garage`, `gate`, `door` or `window`. Blinds, shutters, curtains, awnings and shades are none. A lock or such a cover and the one contact on the same device are one opening, which is closed only while both say so.
- No sentence says that all is closed or good while a contact with the open question whether it belongs to the building is open or silent, wherever it is: in a room, in a hidden one or without an area. What the user left out or hid is not mentioned and holds nothing back. While Security is hidden, the header names only what is open in the rooms, but "All good" still waits for the whole building.
- Low battery: 20 % or less, or the device's own warning; one entry per device.
- Hints (`src/core/topics/hints.ts`): dangers, a robot with an error or a machine that has stopped, maintenance and parts that are due, plants, low batteries, in this order, then by room. A device has one hint per kind of problem: several due parts are one, and so are a plant's own "battery low" and the sensor of its battery. A finished machine and a device that cannot be reached are no hints. Hiding Household takes its hints along; dangers and batteries stay. `hints: leave_out` goes by the entity that tells the problem and never applies to dangers. A tile ignores it, so it does not claim that all is done. Each hint knows what told it (`tellers`), so that the open list (`src/popup/listed-hints.ts`) can tell a problem that is over from a sensor that has fallen silent or is gone: a detector that fails during its alarm is never "Done". Before the saved dashboard has answered, header, card and popup show only dangers, because any other hint may be left out in its settings.
- The hint about a battery opens the first other entity of its device among the kinds that have a popup, else the battery.
- The chip (`src/components/hint-chip.ts`) has its own timer and keeps the hint that is shown by its key, so the header is not drawn again when it changes. The other cards learn from the saved dashboard whether the hints are shown; without an answer, header and card announce themselves (`src/core/hints-place.ts`).

What was found is decided in `src/core/discovery/` and `src/core/found/`, in six steps: the first four for the topics, the last two for everything else. Names, entity ids and translated texts decide nothing in them, and states only whether something is worth a suggestion now.

1. **Inventory** (`inventory.ts`): the entities as facts, grouped by device. Hidden ones and those in `hide` are not among them; `withHidden` has them apart, only to decide which sockets are protected.
2. **Understand** (`abilities.ts`, `words.ts`): what a device can do, from kind, device class, unit, options and `translation_key`. The words integrations use for states, times and parts are in `words.ts`. What is recognised only in part becomes a question on "What was found", never a guess.
3. **Rate** (`rating.ts`): points for the use in everyday life, more in a room and for what can be operated, fewer for services, copies of other lists, calendars that only count and the calendar of a device with a schedule. From two points on it is shown; danger always is. An integration can fill at most 20 calendars and 20 lists.
4. **Decide** (`layout.ts`): two tiles when Household and Security each have two devices or a detector or alarm system; one tile that takes the rest along when only one has; else a shared one. A single device in a room gets none. The default shopping list alone gives no Today.
5. **Fields** (`meanings.ts`, `fields.ts`, `integrations.ts`): each sensor has at most one meaning, told by class, unit and the words of its key. Only `sensor` counts, because a binary sensor can have the same class or word without measuring anything (`power` means "power detected"); the exceptions are faults, players and what speaks of development. The sensors of one source together belong to a field if its anchor holds, see below.
6. **Suggestions** (`src/core/found/suggestions.ts`): which open fields, and devices or integrations without a field, are worth a question now.

The anchors of the fields exist because one value alone misleads:

| Field       | Needs                                                                                                                                                       | Else it would take                                                  |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| activity    | steps on the device                                                                                                                                         | a car with a distance                                               |
| health      | two different values on the device, or one beside steps                                                                                                     | a kitchen scale                                                     |
| technology  | two different meanings, one of them storage, traffic or load                                                                                                | the size of a backup, or the traffic that a router adds to a washer |
| development | three different keys that speak of it                                                                                                                       | the "issues" of a printer                                           |
| energy      | in the whole home three real devices that measure, or one value whose key speaks of the grid, a solar system or a tariff, on a device that switches nothing | the one socket with a meter                                         |
| media       | a player of a service                                                                                                                                       | the speakers of the rooms                                           |
| environment | one value, but not from an integration that also has the weather, a device in a room or one that changes the air, such as a purifier                        | the air of a room                                                   |

- A **source** is an integration with all its devices. An integration that only carries devices of others (`CARRIERS`, such as `mqtt`) gives one source per device, and so do activity and health everywhere.
- What a topic understands as a whole device, such as a machine, a robot, a contact or a plant, belongs to no field, also while it is an open question. Only its power and energy still count for energy. Of a to-do list, a calendar or a person only that entity is kept out.
- A source that fits several of the fields decided per source goes to the one with the most different meanings, then to the first in the order of `FIELD_NAMES`.
- `KNOWN_FIELDS` names the field of the few integrations whose values cannot tell it, or that they have none.
- Water and gas are values of everyday life, not energy, so a single meter is offered as a device.
- A device without a field is a candidate if it is no service and measures something of `EVERYDAY_CLASSES`, or more than one pressure; a single one may be that of a tyre. One that also measures power needs a value beyond costs, water and gas; otherwise a plug with a price would be a second question about energy.
- Several such devices of one integration are one candidate, under the name of the integration, so that a house with 300 meters gets one question. This only holds while a choice for the integration means nothing but these devices: none of its values is in a field, none of its other devices is recognised as a whole, in question, shown in a room or something one operates, such as a socket. A device that was decided by its id counts as gone. Otherwise, and for `CARRIERS`, each device is a candidate.
- Candidates of the same integration that measure exactly the same classes are one suggestion, `CARRIERS` included, so that 300 meters behind `mqtt` are one question, too. Its answer writes one entry per device into `topics.sources`, in one change, and never the carrier itself, which would decide about everything it carries. An answer applies to the suggestion only while it applies to all of its devices, and it is open only while one of them is undecided. Left-out devices are grouped in the same way, because one that is still left out would answer for one that was taken back. Of a device with values of several integrations, each counts only with what it measures itself (`src/core/found/alike.ts`).
- Integrations take turns for the three places: the first group of each comes before the second of any. Only `CARRIERS` can have several at a time, because their groups have nothing to do with each other.
- Once a device was left out, others of its integration that measure nothing beyond what it measures are not suggested any more, whoever carries them. They are not left out, stay in the rest, and what an open page already offers stays there. One that was put into a field says nothing about later ones.
- A field is suggested while it is open, its anchor still holds without what rooms, topics or the header show, and at least one value is known and not old: 24 hours for activity and health, 7 days for the rest. A `last_sync` or `last_update` of the device counts instead of the time of the value. Home Assistant sets the time of every value anew when it starts, so something old can come back for that long. What was recognised never depends on it.
- The entities of an open field count in the rest like those of a candidate, whether it is a question now or not, because discovery knows no states. Else a field that waits would be nowhere on the page. Once the rest is opened, `waiting.ts` says there why something waits. The reasons are those by which `suggestions.ts` decides (`waitsFor`), so both cannot disagree. They are worked out once per visit and only for administrators.
- The order is health, development, energy, environment, media, then what has no field, with the most meanings first.
- A field says nothing about whether it is worth a page: a page has to decide by itself what is enough to stand alone.

- The corrections of the user (`topics`) win over the points: `leave_out` over `show`, and `hide` over both.
- Machines are told by a state with fixed options that knows "running" and one of "finished", "paused" or "waiting", and by a time or a progress. A state alone is a question, because printers and computers have one as well. It is none where the same integration also measures amounts of data or data rates on the device (`data_size`, `data_rate`): that is a computer, such as a virtual machine. An answer of the user stays, and a time or a progress still makes a machine.
- A part that tells its level in percent and as a time is one part wherever parts are listed or counted (`distinctParts` in `src/core/upkeep.ts`), under the name of the percentage. Leaving it out concerns both sensors.
- **People** (`people.ts`): for each `person.*` the helpers that combine only what belongs to it (attribute `entity_id`, also through other helpers), the trackers assigned to it and those on the same devices. A device with several trackers of the network, or with several addresses, is a router and gives only the assigned ones; a tracker that does not say its kind, such as one that cannot be reached, counts as one of the network. A phone with one tracker of the network and one by GPS or Bluetooth keeps both. Hidden members still count for a helper, but are no sources. `src/core/topics/presence.ts` decides which source is believed and holds the limits as constants. A person whose `source` is a tracker with an old position is as old as that. Being used by an automation or a helper decides only between two helpers that contradict each other, and else is a reason on "What was found".
- The past of the sources is one question for all people, asked after the first drawing, without attributes, and kept in memory for an hour for all cards; without an answer after 15 seconds the people are unsure, and it is asked again after five minutes. `search/related` is asked once per source. Both answer users who are no administrators, checked with Home Assistant 2026.12.2 by the browser tests. In the invented home, 5 sources with 97 states in a week took 1 to 4 ms and 4 KB. That says little about a large recorder on slow hardware, which has not been measured.
- A calendar that only counts, such as one with week numbers, cannot be told from its registry entry. The card for today leaves out its events when they arrive (`src/core/topics/events.ts`); "What was found" lists it as shown and says of every calendar that such events are left out. A calendar in `topics.show` keeps all its events.
- Events that start together with the same title are one. A holiday also joins an all-day event of another calendar whose title is the shorter or longer one, to the end of a word ("New Year", "New Year's Day"); two events of one's own never become one that way. Only the platform `holiday` tells holidays. A holiday calendar from Google, CalDAV or a link has nothing in the registry that the frontend gets, so there a holiday with two different names appears twice.
- A calendar that cannot be read is said only where there is no event to show, because then nobody knows whether something is planned.
- To change what is chosen, change `POINTS` or the word tables, each with a test in one of the invented homes (`test/homes/`).

### Configuration

Everything is optional. Described for users in [configuration.md](configuration.md); `src/core/config.ts` checks it.

## Local development

```bash
npm install
npm run format:check && npm run lint && npm run typecheck && npm test && npm run build
```

`.github/workflows/ci.yaml` runs the same checks on every pull request and on `main`, and fails when `dist/` is not what the build produces. GitHub does not merge a pull request while a required check is red; see [Public repository](#public-repository).

Dependabot (`.github/dependabot.yml`) opens grouped pull requests once a month: npm minor and patch updates, npm major updates, GitHub Actions. An update of Lit, Vite or the fonts can change the built file. The check then fails until `dist/` is rebuilt on that branch:

```bash
gh pr checkout <number>
npm ci && npm run build
git commit -m "build: rebuild dist" -- dist/
git push
```

This is done by hand on purpose. A workflow that commits would need write access while it runs new versions of packages.

TypeScript is installed twice, [as Microsoft recommends](https://devblogs.microsoft.com/typescript/announcing-typescript-7-0/), because `typescript-eslint` does not support TypeScript 7 yet:

- `@typescript/native` is TypeScript 7. It provides `tsc`, so `npm run typecheck` uses it.
- `typescript` is an alias for `@typescript/typescript6`. ESLint uses its API.

Once `typescript-eslint` accepts TypeScript 7, remove `@typescript/native` and set `typescript` to the plain version again.

### Browser tests

The other tests run in `happy-dom`, which computes no layout. The browser tests cover what it cannot: a real Chromium shows the dashboard of a real Home Assistant with the invented home, on a desktop (1280 × 800) and a phone (375 × 812, with touch).

They need [uv](https://docs.astral.sh/uv/), which also provides Python 3.14, and once Chromium: `npx playwright install chromium`. Then one command does everything:

```bash
npm run test:e2e                                 # with the version pull requests are tested with
HOME_ASSISTANT_VERSION=beta npm run test:e2e     # with the newest one on PyPI, betas included
npm run test:e2e -- --project=phone -g "popup"   # only some of them
```

It builds the dashboard, installs Home Assistant into a temporary folder, starts it on a free port of 127.0.0.1, goes through the first setup, runs the tests, stops it and removes the folder. The first run downloads Home Assistant; later ones take it from uv's cache.

- **Covered** (`test/e2e/*.spec.ts`): the style `theme` follows a change of the theme without a reload, on cards and in popups; an own colour fills the cards of `focus`; the home view shows the rooms; the bar at the top shows a title only when one is set; switching a light moves no card and changes no height in any style, not even for a moment; unlocking a door moves none either; a hint that comes and goes, and the change from one to the next, move no card and no chip; the chip for the hints rests under the mouse and has no animation with less motion, a tap lists all hints, what is done stays in the open list, and back leads there from a device; on a dashboard made by hand the rest of many hints opens in the card; the background fills the page beside the sidebar up to the upper edge and stays while the page scrolls; the bar at the top shows exactly the background behind it in every style, light and dark, at every time of day and scrolled, its texts and icons keep a contrast of 4.5:1, it has a colour of its own while cards are edited and on a page with another background, also when changing between such pages without a reload, and another dashboard gets its bar back as it was; the back button closes a popup; a card added in the popup editor is still there after a reload (this one fails when `hui-card-picker` is missing, although the editor has a fallback); in the upkeep of a vacuum, name and level fit beside the button, the button is equally wide with every label, and it stays red under the mouse while it asks; a room card added with the card picker keeps what was changed in its editor; cards on a dashboard made by hand work without room pages and leave the bar alone; own buttons of a room card stay large enough and apart; after "Take control" the style is changed with the gear for all cards and stays after a reload, also on a dashboard taken over before there was a block, a popup can be customised, and a choice on "What was found" counts for a tile and is still there after a reload; the bar changes pages from a room, back goes to the page seen last and closes a popup first, a number in it changes no size, it covers nothing at the end of a page, five pages fit on a phone and with more only the bar scrolls; today is above the rooms and the tiles of the topics are below them; a tile opens its page and back returns; a suggestion is accepted, left out and brought back, the first two also after "Take control", the choice is still there after a reload, the line on the home view goes without a gap once nothing is open, and a user who is no administrator sees neither; on a phone of 360 px the texts of five languages fit, also with everything open on "What was found"; one press does not switch the socket of a machine off, and it gets no switch when the machine is left out; ticking off a task reaches the list; a choice on "What was found" moves nothing and is still there after a reload; a very long title makes no page wider than the screen; lit rooms take the colour of the theme with the switch in the settings and follow when another theme is chosen; the chip in the header switches between light and dark in every style without moving a card, keeps the theme, and the choice stays after a reload; every card of the home view and of the topic pages and an open popup follow it at once; the header says who is at home without believing a tracker that changes too often, also to a user who is no administrator, and a source chosen on "What was found" counts there; that page follows a source that falls silent without moving anything.
- **After a failure** `test-results/` holds screenshots, traces (`npx playwright show-trace <trace.zip>`) and the log of Home Assistant. On GitHub they are an artifact of the run, kept for seven days.
- **Dashboards:** one per screen size, stored by Home Assistant, because it cannot save one in YAML mode. Every test starts with the automatic content.
- **Version:** `test/e2e/home-assistant-version.txt` is the only place. Raise it by hand after a release of Home Assistant and run the tests.
- **On GitHub** `.github/workflows/browser-tests.yaml` runs them on every pull request with that version. On Thursday mornings, and whenever it is started by hand, it takes the newest version instead, betas included, to warn before a release. Between two rounds of betas that is the latest stable one. A red run is the only message; its summary names the version. Where our font has no letters, such as Cyrillic, the workflow takes Roboto, the font of Android (`test/e2e/fonts.conf`): the one Linux would take is much wider than that of any phone. On your own Linux computer copy that file to `~/.config/fontconfig/` if the language tests fail.
- **To do before 2027.2:** Home Assistant then no longer reads `http:` from YAML, so address and port in `test/e2e/configuration.yaml` need another way. The run with the beta will show it.

### A Home Assistant to try things out

A separate Home Assistant with the invented home, outside the repository (`$DEV` is any empty folder, `$REPO` this repository):

```bash
uv venv --python 3.14 $DEV/venv
VIRTUAL_ENV=$DEV/venv uv pip install "homeassistant==$(cat $REPO/test/e2e/home-assistant-version.txt)"
mkdir -p $DEV/config/www
ln -s $REPO/dev/custom_components $DEV/config/custom_components
cp $REPO/dist/ha-full-house-dashboard.js $DEV/config/www/   # copy after every build
$DEV/venv/bin/hass -c $DEV/config
```

`$DEV/config/configuration.yaml`:

```yaml
homeassistant:
  { name: Demo, language: de, country: CH, time_zone: Europe/Zurich, unit_system: metric }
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

For people, add `person:` as in `test/e2e/configuration.yaml`. The invented home writes a past week for them into a fresh recorder (`past.py`).

`$DEV/config/full-house.yaml` holds a `strategy:` block as in [configuration.md](configuration.md), with ids of the invented home (`dev/custom_components/full_house_demo/const.py`).

- The file in `www/` must be a copy; Home Assistant answers a symlink with 404.
- On the first start Home Assistant asks to confirm the changed HTTP settings. Confirm, or it reverts to port 8123 after five minutes.
- Texts follow the language in the user's profile, not `language:` above. Choose it when creating the user or later in the profile.
- Area ids come from the German names, for example `wohnzimmer` and `kuche`. A room's view is `room-` plus its area id, so that an area called "Home" does not collide with the home view.
- Open <http://127.0.0.1:8199/full-house/home>.

Do not test in a real home by copying files into its configuration folder.

## Release

1. Move what is under `Unreleased` in `CHANGELOG.md` to a section with the version and the date. Set the same version with `npm version <version> --no-git-tag-version`. Merge both.
2. Tag that commit on `main` with `v<version>` and push the tag.

`.github/workflows/release.yaml` then runs all checks and publishes the built file with the notes from the changelog (`scripts/release-notes.ts`). It stops when the tag is not the version in `package.json`, when the changelog says nothing about it, or when `dist/` is stale.

- **Licences:** HACS installs the built file alone. So the build copies `THIRD-PARTY-NOTICES.md` to the top of it. Whoever adds a dependency that ends up in the bundle adds its licence there.
- **HACS:** `.github/workflows/hacs.yaml` checks the repository. HACS also requires a description and topics on GitHub; without them the check fails. In a private copy of the repository the check is skipped, because HACS cannot see it.
- **Pictures in the README** (`docs/images/`) show the invented home with English names, in a copy outside the repository. No picture of a real home.

## Public repository

Everything here is public: the history, the texts of pull requests and the logs of all workflow runs. GitHub keeps the commits of pull requests even when their branch is gone, so rewriting the history does not remove anything for certain. Private data must therefore never be pushed, not even to a branch.

These settings live on GitHub, not in the repository:

| Setting                         | What it does                                                                                                                                                   |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ruleset `main-block-force-push` | Forbids force pushes to `main` and its deletion, for everyone                                                                                                  |
| Ruleset `main-required-checks`  | Requires `check`, `hacs` and `browser-tests`, reported by GitHub Actions. Administrators can merge a pull request despite a red check, but cannot push past it |
| Description and topics          | Required by HACS                                                                                                                                               |
| Sponsorships                    | Shows the sponsor button; `.github/FUNDING.yml` names the account                                                                                              |

Whoever renames the job of a required check changes the ruleset as well. Otherwise pull requests wait for a check that never reports.

## Open points

To decide by the maintainer:

- [ ] Fine-tuning of the five styles
- [ ] Feedback on the device popups and the popup editor

Not checked yet:

- [ ] A screen reader; keyboard operation, focus and labels are checked
- [ ] The clock of the phone in the Home Assistant apps. The bar leaves room for it (`--safe-area-inset-top`), and bar and background are painted up to the upper edge, so the background lies behind the clock wherever the app lets the page reach there. The source of the Android app says: from Home Assistant 2026.10 the app lets the page reach behind the status bar and reports its height; with an older one it paints a strip of one colour there. It chooses light or dark icons by the brightness of the one colour that Home Assistant tells it. No gradient was found there, so the grey one seen behind the clock probably comes from Android or an older app. Not established: how it looks on a phone, and all of this for iOS. A page cannot remove what the app or the phone draws on top of it. Home Assistant tells the apps one colour for the whole page (`--app-theme-color`, by default that of its own bar); it is left alone, because it would count for other dashboards, too
- [ ] Safari itself and the Home Assistant apps. Chromium is checked in full; in WebKit, the engine of Safari, the two former styles were checked for display, switch, ring, popup and back, the present ones for display and scrolling. On Android also the back gesture, which reaches an open dialog as `cancel`
- [x] A real home, for selection and speed, from a read-only snapshot. With about 4000 entities, building the rooms takes about 15 to 25 ms once and less than 1 ms per state change. Drawing was measured with the invented home and a processor slowed down six times: scrolling stays smooth, opening a light popup stalls once for about 0.3 s
- [ ] Light groups that do not name their lights, such as those of Zigbee2MQTT: Home Assistant shows group and lights side by side, and so does the dashboard. `hide` helps until there is a better way
- [ ] Editors of community cards inside the popup editor
- [ ] The topics with real devices: machines, alarm systems, locks and to-do lists of other integrations. Their keys were read from the source of the integrations; only the invented home has been tried. "Unloaded" and the maintenance of a machine need the integration `ha_washdata`, which the invented home does not have
- [ ] Presence with real trackers and helpers: whether 35 changes in 7 days is the right limit, and how long the question for the history takes with a large recorder
- [ ] Fields and suggestions with real integrations beyond one home: whether the anchors hold, and whether something is asked that nobody wants
- [ ] Whether the points suit most homes. They are a start, to be adjusted with experience

Missing:

- [ ] Pages and tiles for the fields: planned for activity and health (HFHD-18) and for technology and development (HFHD-19). Energy, media and environment have no ticket yet, so an accepted suggestion about them is stored but has no effect
- [ ] Presets for further integrations: which ones, and what they show
- [ ] The preset for vacuums on real devices of each make. For Dreame, the entities of a real vacuum are recognised as intended; its popup was tried with a copy of them in the invented home, not on the device itself
- [ ] The preset for air purifiers on a real device
