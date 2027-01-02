# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- The settings behind the gear have much more room on a large screen or tablet: a wider dialog with a list of categories on the left and the chosen one beside it. On a phone they still fold.
- 15 more languages: Chinese (Simplified), Czech, Danish, Dutch, French, Hungarian, Italian, Norwegian (Bokmål), Polish, Portuguese, Portuguese (Brazil), Russian, Spanish, Swedish and Ukrainian. They are translated by machine; corrections are welcome.
- The bar at the bottom now changes between home, Today, Household, Security and your own pages from every page and every room, also without own pages. A small number says what is open or needs you. Hide and sort its pages under "Pages" in the settings, one list with every page, or with `bar`, see [Bar at the bottom](docs/configuration.md#bar-at-the-bottom). Your own pages are sorted there, too; the settings no longer change the order of `views`.
- **A name of your own for every page**: Today, Household, Security, Projects, Technology, Activity and the home page in the bar. The name is used on tile, title and bar. Change it under "Pages" in the settings or with `topics.names` and `bar.home`, see [Names of the pages](docs/configuration.md#names-of-the-pages).
- **Today**: the next event of your calendars stands beside the date below the greeting, or how many tasks are open. A tap opens its page with your calendars and your to-do lists, where you can tick tasks off.
- The page of **Today** is a calendar: seven days as an agenda or a whole month, both of which you can page through without an end. Events of several days are there on each of them, a tap shows place and description, and from two calendars on you can switch single ones off, see [Today](docs/configuration.md#the-page-today).
- **Household** and **Security**, below the rooms, each with a page: machines with the time that is left, robots, plants and parts that wear out; windows, also motorised ones, doors, locks, alarm systems, detectors and who is at home. They appear by themselves when there is something for them.
- **Projects** and **Technology**, each with a tile, a page and an entry in the bar, by themselves: failed builds, critical tickets, open pull requests and the projects you worked on last, and servers, storage and the speed of your connection. Each integration with projects has its own section, and a tap opens the values of a project or a server with the icons of their integration, without anything that could stop it. Where a home has only a little of both, they share a page. Administrators see them; a switch under "Pages" in the settings or `topics.show_to_everyone` shows them to everybody. The paths `topic-projects`, `topic-technology` and `topic-projects-technology` belong to them now; give a page of your own with one of these another `path`. See [Projects and Technology](docs/configuration.md#projects-and-technology).
- **Every device of a room has a card**, also meters, sensors for the air, chargers, buttons and remote controls, with up to three values that matter most. What belongs to a person, such as a scale or a phone, is not among them, nor are servers and network devices, which are under Technology.
- **Controls for more kinds of devices** in their popups: water heaters, valves, sirens, lawn mowers, alarm systems, humidifiers, choices, numbers, buttons, remote controls, cameras, scenes, and texts, dates and times that one sets. What opens the home, sets off an alarm or cannot be undone asks first.
- "Show all" in "More from this device" adds what else a device can set or read.
- **Waste collection and departures** on the page of Today, where an integration has them. A collection of today or tomorrow also stands beside the date.
- **Vehicles and animals with a tracker** stand with the people, only as "home" or "away", never with a place.
- More machines are recognised, such as ovens, hobs, coffee machines and fridges, also without an integration made for them, and fewer other devices are taken for one.
- **Energy**: a tile and a page for everybody with what comes from the grid and the sun now, the price of electricity and that of the next hour, the last seven days and the devices that use most. They appear by themselves where a meter of the grid is recognised or there are three such values, and use what is set up on the energy page of Home Assistant. The path `topic-energy` belongs to the page now; give a page of your own with it another `path`. See [Good to know](docs/configuration.md#good-to-know).
- **Good to know**, a list for everybody with what your home uses and what is around it: prices, meters, solar systems, the air outside, warnings and wishes for films. It appears by itself, with a tile and, from three lines on, a page with the path `topic-good-to-know`. An active warning needs you. See [Good to know](docs/configuration.md#good-to-know).
- **Activity**: a small tile with your steps of today, and a page with the last seven days, your sleep, pulse and weight, from a watch, a phone, a scale or a sleep tracker of any integration. Only the person whom the values are about sees them on the dashboard, no administrator either; this is no access control, because Home Assistant itself still shows them. Where it is not clear whose a device is, "What was found" asks. Values that are not from today never look like it. The options are `topics.owners` and `topics.hide_weight`, the latter also under "Pages" in the settings, and the path `topic-activity` belongs to the page now; give a page of your own with it another `path`. See [Activity](docs/configuration.md#activity).
- **What was found**, a page that says why something is shown or left out, with buttons to correct it. The option is `topics`, see [Topics](docs/configuration.md#topics).
- **Suggestions**: the dashboard now also recognises what sensors say about activity, health, technology, software projects, energy, media and the environment, and devices such as a pool or a tank, many of one integration that measure the same as one question, also behind MQTT or Zigbee. "What was found" lists it and asks where it cannot know whether you want it, at most three questions at a time; what has to wait is counted at the end of the page, with the reason and "Add"; a line at the end of the main column of the home view tells administrators about them. The options are `topics.fields` and `topics.sources`, see [Fields and suggestions](docs/configuration.md#fields-and-suggestions).
- **What belongs together, found out from the past**: the dashboard reads the last seven days of motion, presence, contact and light sensors, lamps, switches and power meters in your browser and finds out in which room a device without one is, which switch gives a lamp its power, and whether a refrigerator, a dishwasher or a washing machine is behind a smart plug. Names and manufacturers play no part, and the past never leaves the browser. Where most sensors have a room already, a clear one counts at once on the dashboard, else it is a question; "What was found" enters it in Home Assistant or gives it up, and takes both back. Where the past of a motion or presence sensor leaves several rooms open, it asks with the three most likely ones, any other room or none. Everything else is only asked, or only said where a switch feeds several lamps or is no light. The options are `assumed_rooms` and `topics.machines`, see [Room suggested](docs/configuration.md#room-suggested).
- **Lamp and switch as one light**: a smart lamp behind a smart switch is one light on every tile, page and list. The switch turns it on and off, the lamp dims it and gives it its colour, and while the switch is off the light is off instead of unavailable. The dashboard suggests such pairs; connect and release them there, in the settings or with `light_pairs`, see [Lamp and switch](docs/configuration.md#lamp-and-switch).
- A chip under the greeting says who is at home, and Security says it of everybody, but only while the sources can be believed: what is unknown, too old, changes too often or contradicts the rest is "Not sure". "What was found" names the source of each person and the reason, and lets you choose another one. The option is `topics.presence`, see [Who is at home](docs/configuration.md#who-is-at-home). Leave the chip out with `hide_chips: [people]`.
- **Hints**, a chip under the greeting for everything that needs you: dangers, faults, upkeep, plants and low batteries. It shows one after the other, the most urgent first, and always has the same size. A danger fills the chip and stays until its detector says that it is over, also while the detector cannot be reached. A tap lists them all. Leave single hints out in the settings or with `hints: leave_out`, or the chip with `hide_chips: [hints]`, see [Hints](docs/configuration.md#hints). For your own pages there is also a card.
- **The moment area**, an area on the home view that shows what matters now. Your own rules decide by time, date or calendar, with tiles for devices and information or with any cards. It changes calmly, never while you use the page, and nothing below it moves. It is off at first; switch it on under "Moment" in the settings, where a button fills in suggestions for morning, day and evening. The option is `moment`, see [Moment](docs/configuration.md#moment).
- A card and a popup for machines such as washing machines, dryers and dishwashers, with program, progress, time left and the buttons for pause and resume where there are some. They are under "Active now" while they run or need you. The card is as wide as that of any other device, so that two machines, or a machine and a robot, stand side by side, and it keeps its size whatever the machine does.
- Devices without a room are shown after the rooms: by kind when most of your devices have no area, else as one line that opens their page, which says what to do with them.
- A tap on a card of Home Assistant inside a popup or the moment area opens the popup of this dashboard, one level deeper, instead of the dialog of Home Assistant.
- Three styles: `lamplight`, in which rooms glow softly in the light of their lamps, `rooms`, in which every room has its own colour, and `sky`, in front of a calm sky of the hour, with a soft light that wanders through the day. Their background follows the sun through morning, day, evening and night.
- **Own backgrounds**: give each style a colour, a gradient or a picture of your own, for the whole day or only for its morning, day, evening or night. They are in the settings under "Style and background", with an editor for gradients, templates, the upload of Home Assistant and a preview. Text stays legible in front of them, and what you leave out stays built in. The option is `backgrounds`, see [Own backgrounds](docs/configuration.md#own-backgrounds).
- `theme_color: true`, also a switch in the settings: lit rooms in `lamplight` take the primary colour of your Home Assistant theme instead of the colours of their lamps.
- The style `theme`, in the colours of your Home Assistant theme. It follows at once when you choose another one.
- An own colour for the style `focus`, in the settings or with `accent_color`.
- Two round buttons beside the title of every page: one switches between light and dark, in all of Home Assistant and for good, and your theme stays; the other, for administrators, opens the settings of the dashboard. Leave the first out of a header card with `hide_chips: [dark_mode]`.
- "What was found" can be hidden, together with every link to it, with a switch at the end of the settings or with `hide_found`. What you have chosen there still counts.
- Icon, slider and switch of a device take the colour of its light, its kind or its room, always with enough contrast. So do popups.
- The icons of the chips under the title lie on a round disc in the colour of what they stand for, such as lights, weather, what is open or who is at home; that of a warning is red. `focus` and `theme` keep a single colour.
- Eight cards in Home Assistant's card picker, for your own pages and dashboards: room, device, device list, active now, hints, moment, header and heading. All but the hints, which have no options, and the moment card, which is set up in the settings of the dashboard, have a visual editor.
- Options for these cards, such as own buttons on a room tile, another value or second line, hidden parts and what a tap does. See [cards](docs/configuration.md#cards).
- `next_event: true` in the header card, also a switch in its editor, for dashboards after "Take control" and your own pages.
- Settings after "Take control": administrators open them with the same gear in the header card. Style, title, weather, rooms, hidden devices, topics and popups then apply to all cards of the dashboard, also when it was taken over with an earlier version. See [after "Take control"](docs/configuration.md#after-take-control).
- "Customise popup" and "What was found" also save after "Take control".
- `row: true` in the "Active now" card, also a switch in its editor: one flat row to swipe, which is always equally high.

### Changed

- A garage door, a gate and a door that Home Assistant opens ask before they open, in the popup; closing and stopping do not. While one is closed, its slider does not open it. Every valve asks as well, whether or not Home Assistant says what flows through it, and also where an integration has it as a switch or a list. A switch for a siren, an engine, a valve, the watering of the garden or a garage door asks before it is switched on, and a tap only switches it off.
- In the settings, the style has a group of its own together with its colour and its background: "Style and background", below "General" and closed at first, so that the settings start short.
- In the style `sky`, a lit room shows its colour: its icon has it, and a soft light in that colour shines from behind the icon. Before, all lit tiles looked alike, with an icon in the colour of the text.
- A room tile now also stands out while somebody is there and no light is on, with a soft tint and a fine ring in the colour of the room, in `focus` and `theme` in the accent. This is weaker than a lit room, which looks as before, and it also works with own or hidden buttons.
- Every room tile with automatic buttons shows its presence sensors in the same place, on the icon of the room: on a filled disc for occupied, in a dashed circle for not reachable, plain for empty. Before, they were among the small buttons and missing where lights, media, heating or covers took the space.
- On a phone, "Active now" is above the rooms instead of at the end of the page: one flat row to swipe, with one button per device. It keeps its height when devices go on and off, so the rooms stay where they are. A dashboard after "Take control" stays as it is, see [Active now card](docs/configuration.md#active-now-card).
- Browsers of Browser Mod are no media players any more; bring one back with `topics: show` or on "What was found", see [Browsers](docs/configuration.md#browsers).
- The chips for problems and low batteries are gone where the hints are shown, also on a dashboard after "Take control". With `hide_chips: [hints]` in the header card and without the hints card they are back.
- The history is always the last part of a popup, below "More from this device" and your own content. An order you have saved yourself stays.
- "Upkeep" is in the popup of every device with parts that wear out, such as a printer or a lawn mower, and lists all of them. While a part is due, it is shown even if your saved `sections` leave it out.
- The browser asks before you close or reload the page while a change is still being saved.
- The switch of a plug with a child lock or a status light in its settings is shown in its room.
- The socket of a machine has no switch on its card any more, and its popup asks before it switches off. While a machine has no area, that applies to every socket that measures power, and in a home with a machine also to a socket without an area. Hiding a sensor of either changes nothing about it. The switch of a machine that measures its own power, the switch of a socket with a night light and a group of switches with such a socket are treated the same way. `topics: switchable` brings the switch back.
- A room tile no longer counts the socket of a machine as a device that is on. It counts the machine instead, while its program runs, is paused or waits for its start. A socket in `topics: switchable` counts like any other switch.
- In a home with a lock, a gate, a garage door or a motorised window, the header always has the chip for what is open, with "0 open" or "All good" when nothing is, so that unlocking a door moves no card.
- The paths `topic-today`, `topic-household`, `topic-security`, `topic-home`, `topic-projects`, `topic-technology`, `topic-projects-technology`, `topic-good-to-know`, `topic-activity`, `topic-unassigned` and `topic-found` belong to the dashboard. An own page needs another one.
- Without `style:` the dashboard now shows `lamplight`. Set `style: focus` for the former look.
- Without `title:` Home Assistant's bar at the top shows no title. Before, it showed "Home".
- The rooms have new colours, unless you have chosen your own.
- A card added by hand takes the style and settings of the dashboard it is on.
- A room tile without a page for its room opens a popup with the devices of the room.
- The page of a room shows the lights of a group right behind it, each with its own switch and slider, and the card of the group says how many there are. Before, they were only in the popup of the group. Tiles and chips still count a group as one light. A dashboard after "Take control" keeps the lists it has.
- A room tile whose room is missing, gone or has nothing to show now says so, and so does the header of a room that is gone. An empty device list asks for devices.
- A header card added by hand changes Home Assistant's bar at the top only on a dashboard with settings of this project. Before, it did so on every dashboard.
- The background runs to the upper edge of the screen, behind the menus in Home Assistant's bar at the top. Before, it ended below the bar with a straight edge.
- On "What was found", "Left out" and lines that stand for several look like something to tap: a line with an arrow in a circle, which also shows whether it is open.

### Removed

- The style `air`. A dashboard that names it shows `lamplight`.

### Fixed

- The popup of a phone that counts no steps, opened from its low battery for example, no longer shows others what its owner does and at what address.
- Holding a small button of a room tile opens its popup also in browsers that report no long press, such as Safari on iPhone and iPad, and with the left button of the mouse.
- A tap no longer switches or opens something else when a list moves below the finger at that moment, such as the tiles of "Active now", the lines of Household, the hints or the events of Today.
- A long press on a small icon of a room no longer opens another device when the icon moves away below the finger.
- Popups, the popup editor and the settings after "Take control" begin below the status bar of a phone and end above the bar at its bottom.
- Counts read right for several: "3 problems" and "3 batteries low" instead of "3 problem" and "3 battery low".
- Settings that are changed on two devices at the same time no longer lose entries. Pages, hidden devices, left-out hints, rules of the moment area and the order of rooms and pages are merged when you save behind the gear. Two new pages with the same address both stay; the later one gets the next free number.
- Settings that are opened while Home Assistant is still loading its texts show the names of kinds and states as soon as these are there.
- A change in the popup editor or on "What was found" no longer makes the page jump and its cards fade in again.
- "Customise popup" is no longer offered on dashboards without settings of this project, where the change cannot be saved.
- In the dark, the level of a part that is due is easier to read in the popup.
- Scenes and buttons no longer count as active.
- Below the name of a thermostat stands how warm it is, no longer the target temperature, which is already between minus and plus. The same applies to "Active now", the moment area and the header of the popup.
- The arrow of the lists in popups, such as the cleaning mode of a robot vacuum, no longer sticks to the edge of its field. It has the look of the other icons, and a long text ends before it.

## [0.2.1] - 2026-12-29

### Fixed

- Upkeep on a phone: the level of a part with a long name no longer runs under its button.
- The button that asks before a reset stays red under the mouse, and so does a warning of a vacuum.

## [0.2.0] - 2026-12-29

### Added

- A preset for air purifiers of Xiaomi (`xiaomi_miio`), including Airfresh: how long the filters last, with their reset button where there is one, and PM2.5, PM10, temperature, humidity and CO2.

### Changed

- The popup section `upkeep` also applies to fans.

## [0.1.0] - 2026-12-29

The first version.

### Added

- A dashboard that builds itself from the areas, devices and entities of Home Assistant: a home view, a view per room and "Active now".
- Popups in one design for lights, thermostats, covers, media players, fans, locks, vacuums and other devices.
- A preset for robot vacuums of Dreame, Roborock, Ecovacs, Xiaomi and Roomba: warnings, single rooms, settings, station and upkeep.
- "Customise popup": show, hide and sort sections and add text, entities or any card, for one device or for all of its kind.
- "Edit dashboard": title, style, weather, rooms, hidden devices, own pages and popups, without YAML.
- Two styles, `focus` and `air`, each in light and dark.
- English and German.
