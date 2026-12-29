# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Three styles: `lamplight`, in which rooms glow in the light of their lamps, `rooms`, in which every room has its own colour, and `sky`, in front of the sky of the hour. Their background follows the sun through morning, day, evening and night.
- Icon, slider and switch of a device take the colour of its light, its kind or its room, always with enough contrast. So do popups and the chips under the greeting.

### Changed

- Without `style:` the dashboard now shows `lamplight`. Set `style: focus` for the former look.
- The rooms have new colours, unless you have chosen your own.

### Removed

- The style `air`. A dashboard that names it shows `lamplight`.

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
