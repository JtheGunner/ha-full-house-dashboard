# Design

How the Full House Dashboard looks and moves. Read this before you change or add anything visible, and follow it, so that every part looks as if it came from one hand.

**To change the design:** edit this file first, then carry the change over to `src/core/tokens.ts`, which holds the values, and to the components. The file alone changes nothing on the screen. A test compares the tables below with the code and fails when they differ.

## Principles

1. **Colour means "on".** What is running stands out; everything else is neutral. Never use the accent as decoration.
2. **Few things, clearly.** Remove before you add. One card shows one thing: what it is, how it is, and its most frequent control.
3. **The number is the picture.** A temperature or a count is large. No illustrations, no banners.
4. **Readable from a distance.** The dashboard hangs on walls. Text is at least 13 px, secondary text keeps a contrast of 4.5:1.
5. **Nothing moves away from under a finger.** Cards keep their place and size when something is switched: the control of a device that is off stays, faint and without effect. Only these still work then, in the popup: brightness, colour, speed and preset of a light or fan, which switch it on, and the lists of a thermostat, which it keeps for later. The state on a card is one line; the popup has the full text. The upper edge of the popup is fixed. For the same reason the chip for lights stays with "0 lights on". Only the list "Active now" shows and hides whole cards, because it holds what is running; it therefore comes last.
6. **It is not Home Assistant's look.** No Roboto, no filled icons, no square cards with hard shadows. Sidebar and history chart stay Home Assistant's.

## The two styles

Set with `style:` in the configuration. Both share layout, components, words and behaviour.

|                      | `focus` (default)                                                         | `air`                                                                                                                           |
| -------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Idea                 | What is on is coloured as a whole                                         | Everything floats, only icon and switch are coloured                                                                            |
| Page                 | Almost white, or almost black                                             | A breath of the accent as a gradient                                                                                            |
| Cards                | Thin outline, no shadow                                                   | No outline, wide and very soft shadow                                                                                           |
| Card that is on      | Filled with the accent, white text, glow in the accent                    | Unchanged; icon tile and switch take the accent                                                                                 |
| Icon that is off     | Grey, without a tile                                                      | In the colour of its kind or room, on a tint of it                                                                              |
| Devices              | Tiles, two side by side                                                   | Rows on one card, separated by thin lines                                                                                       |
| Room tile            | Temperature at the top right, device icons in a row at the bottom         | Temperature in the text, device icons in a column on the right: three on a wide tile, two on a phone, one on a very small phone |
| First room           | Twice as wide: first of `room_order`, else the room with the most devices | Like the others                                                                                                                 |
| Home view            | Chips                                                                     | One card with three figures, chips for the rest                                                                                 |
| Font                 | Figtree                                                                   | Outfit                                                                                                                          |
| Small shapes         | Circles                                                                   | Rounded squares, buttons as pills                                                                                               |
| Sliders in the popup | Thick bar                                                                 | Thin line                                                                                                                       |
| Temperature ring     | Thin, with tick marks                                                     | Thick                                                                                                                           |

## Colour

- **Accent:** `#12707a` carries white text. `#6cc7d0` is the same hue for text and icons on dark. Both are the constant `ACCENT` in `src/core/tokens.ts`, the only place to change them. White on the accent needs a contrast of at least 4.5:1.
- **Kinds of devices** as `r, g, b`: `yellow` (`194, 123, 10`) light, `red` (`190, 74, 50`) heating, `blue` (`43, 127, 196`) media and covers, `green` (`61, 138, 85`) vacuum and plants. They show only in `air`, only while the device is off.
- **Rooms** take these colours in turn, unless the configuration names one: `90, 160, 110`, `224, 142, 69`, `126, 107, 196`, `64, 156, 190`, `201, 104, 120`, `150, 140, 90`, `88, 124, 200`, `170, 110, 170`. They show only on the icon of a room tile in `air`, only while no light is on there.
- **Red** is also the warning: low battery, problem, a part that is due, and the question before unlocking or resetting.
- Components read `var(--fh-…)` only. A colour written directly into a component is a mistake; the exceptions are the colours of the rooms (`ROOM_COLORS` in `src/core/tokens.ts`), the white knob of switch, slider and ring with its shadow, the white that `tint-white` mixes into a colour, the scales for colour temperature and hue, and the six colour swatches of a lamp.
- On a filled card the tokens themselves change (`.surface.on` in `src/cards/base-card.ts`), so whatever sits on it needs no rule of its own.

## Type

| Use                          | Size                        | Weight         |
| ---------------------------- | --------------------------- | -------------- |
| Title of a view              | 30 px                       | `weight-title` |
| Large figure in the ring     | 30–54 px, with the ring     | `weight-title` |
| Figure in the summary        | 28 px                       | 600            |
| Title of a popup             | 19 px                       | 600            |
| Title of a group             | 18 px, in the popup 17 px   | 600            |
| Name on a card               | 16 px, on a room tile 17 px | 600            |
| Caption of a control         | 15 px                       | 600            |
| State, secondary text, chips | 14 px                       | 400 to 500     |
| Text under an icon, code     | 13 px                       | 600, code 400  |

Digits are tabular, so that changing values do not jitter. The fonts are part of the built file; nothing is loaded from the internet.

## Components

- **Icons:** Material Design Icons, always the `-outline` variant where one exists. Plain signs such as close, plus and those for playback stay as they are, because their outlines are hard to read.
- **Switch** (`fh-switch`): for everything that can be on or off, at the top right of the card and in the header of the popup. There is no second button "Turn on". It moves at once and returns if the device does not follow.
- **Slider** (`fh-slider`): 6 px on cards, `size-bar` in the popup, always with a white knob. Sends the value once the user lets go.
- **Ring** (`fh-dial`): for one target temperature, with minus and plus beside it. Only the ring takes the finger, so the page still scrolls.
- **Card:** the whole card opens the popup; controls lie above it. The ring for keyboard focus is drawn inside the card, so that it is visible on a coloured one, too.
- **Popup:** on a large screen in the middle, with a fixed upper edge; on a phone from the bottom edge, always as high as the screen allows. Icon, name, room and state, switch, close, and nothing else in the header; below that cards on the surface colour `popup`; at the end, quietly, "Customise popup" and the Home Assistant details.
- **Vacuum:** the four main buttons come first and never move. Below them one line for warnings, which is always there: on a tint of red with the warning, else quietly "All good". A tap shows a long one in full; its height then stays until the next tap. What follows the rooms appears together with them. Rooms are buttons that stay pressed, in the accent, until "Clean selected rooms" starts them. A setting that has no effect right now stays, faint, with a dash.
- **Upkeep** (`fh-upkeep-controls`): one line per part with its level, neutral, red when it is due. The most urgent comes first; lines and order then stay while the popup is open, with a dash for a part that drops out. A filter of an air purifier has its line, with a dash, also when nothing is known about it at the start. Resetting asks first, like unlocking.
- **Bar** (`fh-navigation-card`): only when the dashboard has more than one page. It floats at the bottom in the middle, in both styles, with an icon and a word per page. The current page lies on `control` and has the full text colour; not the accent, because a page is not "on". The page keeps space for it at the end.
- **Settings** (`fh-settings-editor`): inside Home Assistant's own dialog, whose frame and buttons stay as they are. The groups lie on `popup` and fold; what can be sorted or changed is a row on `surface`, as in the popup editor. Fields for text, icons, colours and entities are Home Assistant's, in our colours.
- **Cards that are not ours**, in a popup or on an own page, get colours, corners, shadow and font through Home Assistant's own variables (`src/core/ha-theme.ts`). Their structure stays as it is.
- **Targets for a finger** are at least 44 px, small device icons on a room tile at least 36 px. On a phone narrower than 360 px both may shrink further, the temperature buttons to 30 px in width. Where a control looks smaller, such as switch and chip, the area around it takes the finger, too.

## Motion

Motion answers a person or shows what changed. Nothing moves on its own.

| What                            | How                                                                      |
| ------------------------------- | ------------------------------------------------------------------------ |
| Card changes between on and off | Colour, 0.25 s                                                           |
| Switch                          | Knob slides with a slight overshoot, 0.25 s; it widens while pressed     |
| Slider and ring                 | Follow the finger directly; otherwise 0.2 to 0.3 s                       |
| Button                          | Shrinks slightly while pressed, 0.12 s                                   |
| View                            | Cards fade in and rise by 8 px, 0.28 s, all together                     |
| Popup                           | Slides in from the bottom on a phone, 0.32 s; fades in elsewhere, 0.24 s |

With "reduce motion" in the system settings all of this is off.

## Words

Short and plain, in English and German. "2 lights on", not "Status: 2 active". Sentence case. Names leave out the room when the room is clear.

## Values

<!-- values -->

### Values of `focus`

| Token                | Value                                         |
| -------------------- | --------------------------------------------- |
| `font`               | `"Full House Figtree", system-ui, sans-serif` |
| `weight-title`       | `700`                                         |
| `gap`                | `14px`                                        |
| `radius`             | `22px`                                        |
| `radius-control`     | `14px`                                        |
| `radius-icon`        | `50%`                                         |
| `radius-small`       | `50%`                                         |
| `radius-popup`       | `30px`                                        |
| `size-bar`           | `46px`                                        |
| `size-scale`         | `46px`                                        |
| `radius-bar`         | `14px`                                        |
| `size-dial`          | `7px`                                         |
| `dial-rest`          | `var(--fh-track)`                             |
| `size-dial-knob`     | `27px`                                        |
| `opacity-dial-ticks` | `1`                                           |

| Token           | Light                                                                         | Dark                                                                          |
| --------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `background`    | `#fbfbfc`                                                                     | `#101215`                                                                     |
| `header`        | `#fbfbfc`                                                                     | `#101215`                                                                     |
| `surface`       | `#fff`                                                                        | `#191c20`                                                                     |
| `surface-solid` | `#fff`                                                                        | `#191c20`                                                                     |
| `popup`         | `#f5f6f8`                                                                     | `#15181b`                                                                     |
| `control`       | `#f1f3f5`                                                                     | `#262a30`                                                                     |
| `track`         | `#d9dde2`                                                                     | `#3a4048`                                                                     |
| `text`          | `#15181c`                                                                     | `#f2f4f6`                                                                     |
| `text-soft`     | `#626a74`                                                                     | `#a0a8b2`                                                                     |
| `line`          | `#eaecef`                                                                     | `#23272c`                                                                     |
| `accent-text`   | `var(--fh-accent-base)`                                                       | `var(--fh-accent-bright)`                                                     |
| `icon-on`       | `var(--fh-accent-base)`                                                       | `var(--fh-accent-base)`                                                       |
| `tint`          | `15%`                                                                         | `24%`                                                                         |
| `tint-white`    | `0%`                                                                          | `45%`                                                                         |
| `shadow`        | `0 0 0 1px #e9ebee`                                                           | `0 0 0 1px #272b31`                                                           |
| `shadow-accent` | `0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)` | `0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)` |
| `shadow-popup`  | `0 20px 60px rgba(10, 20, 30, 0.22)`                                          | `0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)`          |
| `backdrop`      | `rgba(12, 18, 24, 0.32)`                                                      | `rgba(0, 0, 0, 0.55)`                                                         |

### Values of `air`

| Token                | Value                                        |
| -------------------- | -------------------------------------------- |
| `font`               | `"Full House Outfit", system-ui, sans-serif` |
| `weight-title`       | `600`                                        |
| `gap`                | `16px`                                       |
| `radius`             | `28px`                                       |
| `radius-control`     | `99px`                                       |
| `radius-icon`        | `16px`                                       |
| `radius-small`       | `12px`                                       |
| `radius-popup`       | `38px`                                       |
| `size-bar`           | `6px`                                        |
| `size-scale`         | `14px`                                       |
| `radius-bar`         | `7px`                                        |
| `size-dial`          | `26px`                                       |
| `dial-rest`          | `var(--fh-control)`                          |
| `size-dial-knob`     | `26px`                                       |
| `opacity-dial-ticks` | `0`                                          |

| Token           | Light                                                                                                                                                | Dark                                                                                                                                                   |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `background`    | `linear-gradient(160deg, color-mix(in srgb, var(--fh-accent-base) 9%, #f6f8f9), #f7f8fa 45%, color-mix(in srgb, var(--fh-accent-base) 5%, #f3f5f7))` | `linear-gradient(160deg, color-mix(in srgb, var(--fh-accent-base) 26%, #0f1316), #101316 50%, color-mix(in srgb, var(--fh-accent-base) 12%, #101316))` |
| `header`        | `color-mix(in srgb, var(--fh-accent-base) 7%, #f6f8f9)`                                                                                              | `color-mix(in srgb, var(--fh-accent-base) 21%, #0f1316)`                                                                                               |
| `surface`       | `linear-gradient(180deg, #fff, rgba(255, 255, 255, 0.82))`                                                                                           | `linear-gradient(180deg, rgba(255, 255, 255, 0.095), rgba(255, 255, 255, 0.06))`                                                                       |
| `surface-solid` | `#fff`                                                                                                                                               | `#21272a`                                                                                                                                              |
| `popup`         | `#f5f8f9`                                                                                                                                            | `#161b1e`                                                                                                                                              |
| `control`       | `#eef1f3`                                                                                                                                            | `rgba(255, 255, 255, 0.1)`                                                                                                                             |
| `track`         | `#d8dee2`                                                                                                                                            | `rgba(255, 255, 255, 0.2)`                                                                                                                             |
| `text`          | `#14191c`                                                                                                                                            | `#f1f5f6`                                                                                                                                              |
| `text-soft`     | `#5d676e`                                                                                                                                            | `#a5b0b6`                                                                                                                                              |
| `line`          | `rgba(20, 40, 50, 0.08)`                                                                                                                             | `rgba(255, 255, 255, 0.09)`                                                                                                                            |
| `accent-text`   | `var(--fh-accent-base)`                                                                                                                              | `var(--fh-accent-bright)`                                                                                                                              |
| `icon-on`       | `linear-gradient(150deg, color-mix(in srgb, var(--fh-accent-base) 82%, #fff), var(--fh-accent-base))`                                                | `linear-gradient(150deg, color-mix(in srgb, var(--fh-accent-base) 82%, #fff), var(--fh-accent-base))`                                                  |
| `tint`          | `15%`                                                                                                                                                | `24%`                                                                                                                                                  |
| `tint-white`    | `0%`                                                                                                                                                 | `45%`                                                                                                                                                  |
| `shadow`        | `0 1px 2px rgba(30, 60, 70, 0.04), 0 6px 14px -4px rgba(30, 60, 70, 0.06), 0 22px 44px -16px rgba(30, 60, 70, 0.16)`                                 | `inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 20px 40px -20px rgba(0, 0, 0, 0.5)`                                                                        |
| `shadow-accent` | `0 8px 20px -6px color-mix(in srgb, var(--fh-accent-base) 55%, transparent)`                                                                         | `0 8px 20px -6px color-mix(in srgb, var(--fh-accent-base) 55%, transparent)`                                                                           |
| `shadow-popup`  | `0 20px 60px rgba(10, 20, 30, 0.22)`                                                                                                                 | `0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)`                                                                                   |
| `backdrop`      | `rgba(12, 18, 24, 0.32)`                                                                                                                             | `rgba(0, 0, 0, 0.55)`                                                                                                                                  |

<!-- /values -->

### Checking a change

Look at both styles, light and dark, on a phone (375 px) and a desktop, with the invented home from `docs/project-brief.md`.
