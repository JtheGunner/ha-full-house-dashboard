# Design

How the Full House Dashboard looks and moves. Read this before you change or add anything visible, and follow it, so that every part looks as if it came from one hand.

**To change the design:** edit this file first, then carry the change over to `src/core/tokens.ts`, which holds the values, and to the components. The file alone changes nothing on the screen. A test compares the tables below with the code and fails when they differ.

## Principles

1. **Colour means something.** It shows what is running or which room it is, and what gives light. A device card stays neutral; only its icon, slider and switch are coloured. Never use a colour as mere decoration. In `focus` and `theme` there is one colour, and it means "on".
2. **Few things, clearly.** Remove before you add. One card shows one thing: what it is, how it is, and its most frequent control.
3. **The number is the picture.** A temperature or a count is large. No banners and no photos; the only pictures are the quiet ones behind the page.
4. **Readable from a distance.** The dashboard hangs on walls. Text is at least 13 px and keeps a contrast of 4.5:1, icons, sliders and switches 3:1. Colours that come from outside, from a bulb or the configuration, are made darker or lighter until they do (`src/core/color.ts`).
5. **Nothing moves away from under a finger.** Cards keep their place and size when something is switched: the control of a device that is off stays, faint and without effect. Only these still work then, in the popup: brightness, colour, speed and preset of a light or fan, which switch it on, and the lists of a thermostat, which it keeps for later. The state on a card is one line; the popup has the full text. The upper edge of the popup is fixed. For the same reason the chip for lights stays with "0 lights on". Only the list "Active now" shows and hides whole cards, because it holds what is running; it therefore comes last.
6. **It is not Home Assistant's look.** No Roboto, no filled icons, no square cards with hard shadows. Sidebar and history chart stay Home Assistant's.
7. **Calm colours.** Muted tones, no signal colours except for a warning. When in doubt, take the quieter one.

## The five styles

Set with `style:` in the configuration; `lamplight` is the default. They share layout, components, sizes, font, words and behaviour, and differ in colour, surface and background only.

|                    | `lamplight`                                                    | `rooms`                                                        | `sky`                                                       | `focus`                            |
| ------------------ | -------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------- | ---------------------------------- |
| Idea               | Rooms glow in the light of their lamps                         | Every room has its own colour                                  | Everything in front of the sky of the hour                  | One colour for what is on          |
| Page               | A breath of the time of day at the top                         | A large quiet disc that moves with the time of day             | Sky with sun or moon, hills, at night stars                 | Almost white, or almost black      |
| Room without light | Neutral, the icon in the colour of the room                    | A delicate tint of its colour                                  | Glass                                                       | Neutral                            |
| Room with light    | Lit softly from above in the colours of its lamps, dark text   | A richer tint of its colour                                    | White, in dark lighter glass                                | Filled with the accent, white text |
| Device that is on  | Solid and raised; icon, slider and switch in its light or kind | Solid and raised; icon, slider and switch in the room's colour | Like the room; icon, slider and switch in its light or kind | Filled with the accent, white text |
| Device that is off | Steps back: see-through, thin outline, no shadow               | Like `lamplight`                                               | Glass                                                       | Thin outline                       |
| Without a device   | The text colour is the accent                                  | Like `lamplight`                                               | Like `lamplight`                                            | The accent                         |

- `theme` is built like `focus`, but page, cards, controls, text and accent come from the Home Assistant theme of the user, see [Colours of the user](#colours-of-the-user).
- The first room is twice as wide: the first of `room_order`, else the room with the most devices.
- The card follows what a device does, the switch whether it is switched on. The card of a thermostat that is not heating right now steps back, its switch stays coloured.
- Popups and settings are solid in every style (`src/core/surfaces.ts`).
- The former style `air` is shown as `lamplight`.

## Time of day

Morning, day, evening and night follow the sun where Home Assistant knows it: night below −6°, day above 6°, in between morning while it rises and evening while it sets. Else they follow the clock, in the hours of the greeting. The background changes at once and lies still while the page scrolls. The sun of `sky` stands beside the title and leaves with it, so that no text ever lies in front of it. In `sky` light mode is always a light sky with dark text and dark mode a deep one with light text, also at night.

`lamplight`, two tones from the top, which end in the page:

|         | Light               | Dark                |
| ------- | ------------------- | ------------------- |
| Morning | `#ffd9c2` `#fdeee3` | `#4a2f3a` `#251d25` |
| Day     | `#c3e2f7` `#e6f3fb` | `#173a52` `#14242f` |
| Evening | `#d9d0f0` `#fbe6da` | `#3c2458` `#2a1c30` |
| Night   | `#cdd3f1` `#e9ebf8` | `#1a2350` `#131829` |

`rooms`, page and disc:

|         | Light               | Dark                |
| ------- | ------------------- | ------------------- |
| Morning | `#fdf5ef` `#fbe0cd` | `#17130f` `#33241c` |
| Day     | `#f3f8fb` `#fdf1cb` | `#0f1519` `#2a2a1c` |
| Evening | `#faf2f4` `#f5d3c4` | `#161118` `#3a222c` |
| Night   | `#eef0f8` `#d6dcf0` | `#0b0e16` `#26304c` |

`sky`, three tones from the top, then the hills:

|         | Light                                   | Dark                                    |
| ------- | --------------------------------------- | --------------------------------------- |
| Morning | `#f7b48f` `#f9d3b4` `#e7dfe0` `#b98f8c` | `#2f1c2b` `#553038` `#5b3a3a` `#1c1219` |
| Day     | `#7fc0ea` `#b5dcf3` `#dcebf1` `#7fae9e` | `#0c2438` `#153c53` `#1d4a5c` `#0b1f28` |
| Evening | `#cdbbea` `#f2c8cb` `#fbdfc0` `#b085a4` | `#15122f` `#372044` `#5a3040` `#170d1e` |
| Night   | `#a5b4e3` `#c3ccee` `#dfe2f3` `#7f8cbf` | `#060a1a` `#0d142e` `#141d3c` `#04070f` |

Values and drawings are in `src/core/scenes.ts`. No `backdrop-filter`: glass is a see-through colour, because blurring is slow on a wall tablet.

## Colour

- **Accent:** in `focus`, unless the configuration names another with `accent_color`. `#12707a` carries white text. `#6cc7d0` is the same hue for text and icons on dark. Both are the constant `ACCENT` in `src/core/tokens.ts`, the only place to change them. White on the accent needs a contrast of at least 4.5:1.
- **Kinds of devices**, on light / on dark: `light` (`#ffc05c` / `#ffc05c`) a lamp that reports no colour, `heat` (`#9c523b` / `#cf9079`) heating, `cool` (`#3b7186` / `#86b3c4`) cooling, `cover` (`#3f7568` / `#86afa4`) covers, vacuums, fans, plants and presence, `media` (`#4f6791` / `#8fa5c9`) media, switches, locks, cameras and everything else.
- **A device** takes the colour of its light or its kind in `lamplight` and `sky`, that of its room in `rooms`, and the accent in `focus` and `theme`. `src/core/accent.ts` makes it legible and sets it on the card or popup; controls only read the tokens and know nothing about styles.
- **A popup** has the colour of its device, one with a list that of the kind (`kind` of `PopupTarget`). **Chips** have icons in the colour of what they stand for in `lamplight` and `rooms`, in the text colour in `sky`, in the accent in `focus` and `theme`. The chip for light and dark stands for no device and keeps `accent-text` in every style.
- **Settings and the bar at the bottom** show no device, so their accent is the text colour, in `focus` and `theme` the accent.
- **Cards that are not ours** use `accent-foreign` as their general accent.
- **Rooms** take these colours in turn, unless the configuration names one: `47, 122, 76`, `178, 84, 26`, `106, 86, 184`, `28, 115, 146`, `168, 66, 92`, `122, 108, 40`, `52, 92, 176`, `140, 72, 140`.
- **A lit room in `lamplight`** has a bright, warm ground from `#fff8ea` to `#ffeccb`, also in the dark, with the text `#2a1a08`. On it lies one light per lamp from above the upper edge, larger and stronger the brighter it is, at one of three places from right to left, and fades softly towards the bottom. A light is 62 % the colour of its lamp and 38 % `#fff3dc`, so that no lamp glares; that of a white lamp gets a little `#ffdca8`, so that the room stands out from a white one. The more lamps are on, the less each adds: many together stay as soft as a few. A lamp keeps its place also while it is off, so switching one never moves the light of another. A group counts as one lamp. Deep colours are lightened until the text is legible (`src/core/lamp-light.ts`).
- **With `theme_color`** all lamps of a lit room shine in the primary colour of the Home Assistant theme, muted in the same way with white, on white with 8 to 17 % of that colour, with the text `#15181c`. Brightness counts as before. A very pale theme colour is darkened until a lit room stands out from a white one. Only the lit room tiles of `lamplight` take the colour of the theme; if it cannot be read, the lamps keep their own (`src/core/theme-color.ts`).
- **A room in `rooms`** has 13 % of its colour on the surface, in the dark 20 %; with light 30 to 42 %, in the dark 46 to 36 %. Its icon appears once more, large and pale, cut off by the lower right corner (`src/core/room-look.ts`).
- **The small round icons** of a tile are filled with the colour of their device while it is on; on a lit tile, except in `sky`, they are white with a coloured icon. In `focus` and `theme` they have the colour of the text on the tile instead, which is dark on a light accent.
- **Warning** is `#be4a32`, stronger than the colour of heating, in `theme` made darker or lighter where the cards need it: an open lock, low battery, problem, a part that is due, and the question before unlocking or resetting.
- Components read `var(--fh-…)` only. A colour written directly into a component is a mistake; the exceptions are the colours of the rooms (`ROOM_COLORS` in `src/core/tokens.ts`) and what `room-look.ts`, `lamp-light.ts`, `accent.ts`, `filled.ts`, `theme-colors.ts` and `scenes.ts` in `src/core/` compute, the white knob of switch, slider and ring with its shadow, the white that `tint-white` mixes into a colour, the scales for colour temperature and hue, and the six colour swatches of a lamp.
- On a card that is on the tokens themselves change (`.surface.on` in `src/cards/base-card.ts`), so whatever sits on it needs no rule of its own. Tokens ending in `-on` hold what applies there, those ending in `-rest` what applies to a device that is off.

### Colours of the user

In `focus` with an `accent_color`, and in `theme`:

- A card that is on is filled with **exactly** the colour that was chosen. The text on it is white where that is legible, else dark, and its controls take the colour of the text (`src/core/filled.ts`).
- As text, icon, slider or switch on the page, on cards and in popups the colour is made darker or lighter until the contrast is right.

`theme` reads the theme of the user (`src/core/theme-colors.ts`):

| Here                    | Variable of the theme                        |
| ----------------------- | -------------------------------------------- |
| Page, bar on top, popup | `primary-background-color`                   |
| Cards                   | `card-background-color`                      |
| Controls                | `secondary-background-color`                 |
| Text, quiet text        | `primary-text-color`, `secondary-text-color` |
| Lines and outlines      | `divider-color`                              |
| Accent                  | `primary-color`                              |

- What the theme lacks comes from `focus`, not from Home Assistant, which fills in colours of its own. Its default theme counts as complete. So does the colour of cards or controls on which the text of the page would not be legible.
- Light or dark follows the page of the theme, because Home Assistant calls a dark theme without modes light.
- See-through cards become solid. Pictures, fonts, shapes and a theme set for a single page are left out.

## Type

| Use                          | Size                        | Weight         |
| ---------------------------- | --------------------------- | -------------- |
| Title of a view              | 30 px                       | `weight-title` |
| Large figure in the ring     | 30–54 px, with the ring     | `weight-title` |
| Title of a popup             | 19 px                       | 600            |
| Title of a group             | 18 px, in the popup 17 px   | 600            |
| Name on a card               | 16 px, on a room tile 17 px | 600            |
| Caption of a control         | 15 px                       | 600            |
| State, secondary text, chips | 14 px                       | 400 to 500     |
| Text under an icon, code     | 13 px                       | 600, code 400  |

Digits are tabular, so that changing values do not jitter. The fonts are part of the built file; nothing is loaded from the internet.

## Components

- **Icons:** Material Design Icons, always the `-outline` variant where one exists. Plain signs such as close, plus and those for playback stay as they are, because their outlines are hard to read.
- **Room tile** (`fh-room-card`): the automatic buttons are one per kind of thing, at most three, on a wide tile five. Own buttons all show, in their order; what does not fit wraps to a further row and the tile grows. The button of something that is neither on nor off, such as a sensor, never looks switched on. The button of an entity that is gone stays, faint, with a warning icon. A tile that cannot show its room says why, on the surface colour of its style; the header of a room that no longer exists, an empty device list and "active now" without a room that exists do the same.
- **Switch** (`fh-switch`): for everything that can be on or off, at the top right of the card and in the header of the popup. There is no second button "Turn on". It moves at once and returns if the device does not follow.
- **Slider** (`fh-slider`): 6 px on cards, `size-bar` in the popup, always with a white knob. Sends the value once the user lets go.
- **Ring** (`fh-dial`): for one target temperature, with minus and plus beside it. Only the ring takes the finger, so the page still scrolls.
- **Card:** the whole card opens the popup; controls lie above it. The ring for keyboard focus is drawn inside the card, so that it is visible on a coloured one, too.
- **Popup:** on a large screen in the middle, with a fixed upper edge; on a phone from the bottom edge, always as high as the screen allows. Icon, name, room and state, switch, close, and nothing else in the header; below that cards on the surface colour `popup`; at the end, quietly, "Customise popup" and the Home Assistant details.
- **Vacuum:** the four main buttons come first and never move. Below them one line for warnings, which is always there: on a tint of red with the warning, else quietly "All good". A tap shows a long one in full; its height then stays until the next tap. What follows the rooms appears together with them. Rooms are buttons that stay pressed, in the accent, until "Clean selected rooms" starts them. A setting that has no effect right now stays, faint, with a dash.
- **Upkeep** (`fh-upkeep-controls`): one line per part with its level, neutral, red when it is due. The most urgent comes first; lines and order then stay while the popup is open, with a dash for a part that drops out. A filter of an air purifier has its line, with a dash, also when nothing is known about it at the start. Resetting asks first, like unlocking.
- **Bar** (`fh-navigation-card`): only when the dashboard has more than one page. It floats at the bottom in the middle, in every style, with an icon and a word per page. The current page lies on `control` and has the full text colour; not the accent, because a page is not "on". The page keeps space for it at the end.
- **Settings** (`fh-settings-editor`): inside Home Assistant's own dialog, whose frame and buttons stay as they are. The groups lie on `popup` and fold; what can be sorted or changed is a row on `surface`, as in the popup editor. Fields for text, icons, colours and entities are Home Assistant's, in our colours.
- **Settings after "Take control"** (`fh-settings-dialog`): Home Assistant's dialog is gone then, so the same groups open in the frame of a popup, without icon and switch, with "Cancel" and "Save" at the bottom edge as in the popup editor. The way there is a gear at the end of the title in the header card (`mdi:cog-outline`, 24 px in 44 px, `text-soft`, without a surface). It is in line with the first line and does not make the header higher; in `sky` it stands to the left of the sun.
- **Chip for light and dark:** the last chip of the home header, only the icon `mdi:theme-light-dark`, the same in both modes, so that nothing moves. `aria-label` and `title` name what a tap does. It is missing where Home Assistant cannot show both modes.
- **Cards that are not ours**, in a popup or on an own page, get colours, corners, shadow and font through Home Assistant's own variables (`src/core/ha-theme.ts`). Their structure stays as it is.
- **Targets for a finger** are at least 44 px. The small device icons on a room tile are 40 px; own buttons keep at least 36 px on a narrow tile, automatic ones shrink on a tile narrower than the default width, so that three fit in a row. On a phone narrower than 360 px all of these may shrink further, the temperature buttons to 30 px in width. Where a control looks smaller, such as switch and chip, the area around it takes the finger, too.

## Motion

Motion answers a person or shows what changed. Nothing moves on its own, except that the background changes with the time of day.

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

### Values of `lamplight`

| Token                | Value                                         |
| -------------------- | --------------------------------------------- |
| `icon-rest`          | `var(--fh-text-soft)`                         |
| `round-on`           | `#fff`                                        |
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
| `accent`             | `var(--fh-text)`                              |
| `accent-text`        | `var(--fh-text)`                              |
| `on-accent`          | `var(--fh-surface-solid)`                     |
| `fill`               | `var(--fh-text)`                              |
| `switch-on`          | `var(--fh-text)`                              |
| `switch-knob`        | `var(--fh-surface-solid)`                     |
| `icon-on`            | `var(--fh-text)`                              |
| `shadow-accent`      | `none`                                        |

| Token            | Light                                                                                               | Dark                                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `surface`        | `#fff`                                                                                              | `#191c20`                                                                                                    |
| `surface-solid`  | `#fff`                                                                                              | `#191c20`                                                                                                    |
| `popup`          | `#f5f6f8`                                                                                           | `#15181b`                                                                                                    |
| `control`        | `#f1f3f5`                                                                                           | `#262a30`                                                                                                    |
| `track`          | `#d9dde2`                                                                                           | `#3a4048`                                                                                                    |
| `text`           | `#15181c`                                                                                           | `#f2f4f6`                                                                                                    |
| `text-soft`      | `#535b65`                                                                                           | `#a0a8b2`                                                                                                    |
| `line`           | `#eaecef`                                                                                           | `#23272c`                                                                                                    |
| `tint-white`     | `0%`                                                                                                | `45%`                                                                                                        |
| `shadow`         | `0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)` | `0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent), 0 8px 20px -14px rgba(0, 0, 0, 0.2)`          |
| `shadow-solid`   | `0 0 0 1px #e9ebee`                                                                                 | `0 0 0 1px #272b31`                                                                                          |
| `shadow-popup`   | `0 20px 60px rgba(10, 20, 30, 0.22)`                                                                | `0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)`                                         |
| `backdrop`       | `rgba(12, 18, 24, 0.32)`                                                                            | `rgba(0, 0, 0, 0.55)`                                                                                        |
| `accent-foreign` | `#4f6791`                                                                                           | `#8fa5c9`                                                                                                    |
| `surface-rest`   | `rgba(255, 255, 255, 0.58)`                                                                         | `rgba(26, 29, 34, 0.7)`                                                                                      |
| `shadow-rest`    | `0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)`                                      | `0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)`                                               |
| `surface-on`     | `#fff`                                                                                              | `#2a2f37`                                                                                                    |
| `text-on`        | `#15181c`                                                                                           | `#f2f4f6`                                                                                                    |
| `text-soft-on`   | `#5b636d`                                                                                           | `#b0b8c2`                                                                                                    |
| `control-on`     | `#eef1f4`                                                                                           | `rgba(255, 255, 255, 0.1)`                                                                                   |
| `track-on`       | `#d5dae0`                                                                                           | `rgba(255, 255, 255, 0.2)`                                                                                   |
| `shadow-on`      | `0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)`                        | `inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000` |

### Values of `rooms`

| Token                | Value                                         |
| -------------------- | --------------------------------------------- |
| `icon-rest`          | `var(--fh-text-soft)`                         |
| `round-on`           | `#fff`                                        |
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
| `accent`             | `var(--fh-text)`                              |
| `accent-text`        | `var(--fh-text)`                              |
| `on-accent`          | `var(--fh-surface-solid)`                     |
| `fill`               | `var(--fh-text)`                              |
| `switch-on`          | `var(--fh-text)`                              |
| `switch-knob`        | `var(--fh-surface-solid)`                     |
| `icon-on`            | `var(--fh-text)`                              |
| `shadow-accent`      | `none`                                        |

| Token            | Light                                                                        | Dark                                                                                                         |
| ---------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `surface`        | `#fff`                                                                       | `#191c20`                                                                                                    |
| `surface-solid`  | `#fff`                                                                       | `#191c20`                                                                                                    |
| `popup`          | `#f5f6f8`                                                                    | `#15181b`                                                                                                    |
| `control`        | `#f1f3f5`                                                                    | `#262a30`                                                                                                    |
| `track`          | `#d9dde2`                                                                    | `#3a4048`                                                                                                    |
| `text`           | `#15181c`                                                                    | `#f2f4f6`                                                                                                    |
| `text-soft`      | `#535b65`                                                                    | `#a0a8b2`                                                                                                    |
| `line`           | `#eaecef`                                                                    | `#23272c`                                                                                                    |
| `tint-white`     | `0%`                                                                         | `45%`                                                                                                        |
| `shadow`         | `0 0 0 1px #e9ebee`                                                          | `0 0 0 1px #272b31`                                                                                          |
| `shadow-solid`   | `0 0 0 1px #e9ebee`                                                          | `0 0 0 1px #272b31`                                                                                          |
| `shadow-popup`   | `0 20px 60px rgba(10, 20, 30, 0.22)`                                         | `0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)`                                         |
| `backdrop`       | `rgba(12, 18, 24, 0.32)`                                                     | `rgba(0, 0, 0, 0.55)`                                                                                        |
| `accent-foreign` | `#4f6791`                                                                    | `#8fa5c9`                                                                                                    |
| `surface-rest`   | `rgba(255, 255, 255, 0.58)`                                                  | `rgba(26, 29, 34, 0.7)`                                                                                      |
| `shadow-rest`    | `0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)`               | `0 0 0 1px color-mix(in srgb, var(--fh-text) 7%, transparent)`                                               |
| `surface-on`     | `#fff`                                                                       | `#2a2f37`                                                                                                    |
| `text-on`        | `#15181c`                                                                    | `#f2f4f6`                                                                                                    |
| `text-soft-on`   | `#5b636d`                                                                    | `#b0b8c2`                                                                                                    |
| `control-on`     | `#eef1f4`                                                                    | `rgba(255, 255, 255, 0.1)`                                                                                   |
| `track-on`       | `#d5dae0`                                                                    | `rgba(255, 255, 255, 0.2)`                                                                                   |
| `shadow-on`      | `0 0 0 1px rgba(20, 32, 44, 0.05), 0 14px 30px -16px rgba(20, 32, 44, 0.35)` | `inset 0 1px 0 rgba(255, 255, 255, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.08), 0 16px 30px -18px #000` |

### Values of `sky`

| Token                | Value                                         |
| -------------------- | --------------------------------------------- |
| `icon-rest`          | `var(--fh-text-soft)`                         |
| `round-on`           | `#fff`                                        |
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
| `accent`             | `var(--fh-text)`                              |
| `accent-text`        | `var(--fh-text)`                              |
| `on-accent`          | `var(--fh-surface-solid)`                     |
| `fill`               | `var(--fh-text)`                              |
| `switch-on`          | `var(--fh-text)`                              |
| `switch-knob`        | `var(--fh-surface-solid)`                     |
| `icon-on`            | `var(--fh-text)`                              |
| `shadow-accent`      | `none`                                        |

| Token            | Light                                                                                | Dark                                                                                                         |
| ---------------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `surface`        | `rgba(255, 255, 255, 0.4)`                                                           | `rgba(255, 255, 255, 0.08)`                                                                                  |
| `surface-solid`  | `#fff`                                                                               | `#191c20`                                                                                                    |
| `popup`          | `#f5f6f8`                                                                            | `#15181b`                                                                                                    |
| `control`        | `color-mix(in srgb, var(--fh-text) 14%, transparent)`                                | `color-mix(in srgb, var(--fh-text) 14%, transparent)`                                                        |
| `track`          | `color-mix(in srgb, var(--fh-text) 28%, transparent)`                                | `color-mix(in srgb, var(--fh-text) 28%, transparent)`                                                        |
| `text`           | `#15181c`                                                                            | `#fff`                                                                                                       |
| `text-soft`      | `color-mix(in srgb, var(--fh-text) 88%, transparent)`                                | `color-mix(in srgb, var(--fh-text) 88%, transparent)`                                                        |
| `line`           | `color-mix(in srgb, var(--fh-text) 14%, transparent)`                                | `color-mix(in srgb, var(--fh-text) 14%, transparent)`                                                        |
| `tint-white`     | `0%`                                                                                 | `45%`                                                                                                        |
| `shadow`         | `inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)` | `inset 0 1px 0 rgba(255, 255, 255, 0.18), inset 0 0 0 1px rgba(255, 255, 255, 0.09)`                         |
| `shadow-solid`   | `0 0 0 1px #e9ebee`                                                                  | `0 0 0 1px #272b31`                                                                                          |
| `shadow-popup`   | `0 20px 60px rgba(10, 20, 30, 0.22)`                                                 | `0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)`                                         |
| `backdrop`       | `rgba(12, 18, 24, 0.32)`                                                             | `rgba(0, 0, 0, 0.55)`                                                                                        |
| `accent-foreign` | `#4f6791`                                                                            | `#8fa5c9`                                                                                                    |
| `surface-rest`   | `var(--fh-surface)`                                                                  | `var(--fh-surface)`                                                                                          |
| `shadow-rest`    | `var(--fh-shadow)`                                                                   | `var(--fh-shadow)`                                                                                           |
| `surface-on`     | `rgba(255, 255, 255, 0.95)`                                                          | `rgba(255, 255, 255, 0.21)`                                                                                  |
| `text-on`        | `#15181c`                                                                            | `#fff`                                                                                                       |
| `text-soft-on`   | `#5b636d`                                                                            | `rgba(255, 255, 255, 0.88)`                                                                                  |
| `control-on`     | `#eef1f4`                                                                            | `rgba(255, 255, 255, 0.14)`                                                                                  |
| `track-on`       | `#d5dae0`                                                                            | `rgba(255, 255, 255, 0.25)`                                                                                  |
| `shadow-on`      | `0 16px 34px -14px rgba(0, 0, 0, 0.4)`                                               | `inset 0 1px 0 rgba(255, 255, 255, 0.31), inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 16px 34px -18px #000` |

### Values of `focus`

| Token                | Value                                                                         |
| -------------------- | ----------------------------------------------------------------------------- |
| `icon-rest`          | `var(--fh-text-soft)`                                                         |
| `round-on`           | `#fff`                                                                        |
| `font`               | `"Full House Figtree", system-ui, sans-serif`                                 |
| `weight-title`       | `700`                                                                         |
| `gap`                | `14px`                                                                        |
| `radius`             | `22px`                                                                        |
| `radius-control`     | `14px`                                                                        |
| `radius-icon`        | `50%`                                                                         |
| `radius-small`       | `50%`                                                                         |
| `radius-popup`       | `30px`                                                                        |
| `size-bar`           | `46px`                                                                        |
| `size-scale`         | `46px`                                                                        |
| `radius-bar`         | `14px`                                                                        |
| `size-dial`          | `7px`                                                                         |
| `dial-rest`          | `var(--fh-track)`                                                             |
| `size-dial-knob`     | `27px`                                                                        |
| `opacity-dial-ticks` | `1`                                                                           |
| `accent`             | `var(--fh-accent-base)`                                                       |
| `on-accent`          | `#fff`                                                                        |
| `fill`               | `var(--fh-accent-base)`                                                       |
| `switch-on`          | `var(--fh-accent-base)`                                                       |
| `switch-knob`        | `#fff`                                                                        |
| `icon-on`            | `var(--fh-accent-base)`                                                       |
| `shadow-accent`      | `0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)` |

| Token            | Light                                                                         | Dark                                                                          |
| ---------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `accent-text`    | `var(--fh-accent-base)`                                                       | `var(--fh-accent-bright)`                                                     |
| `background`     | `#fbfbfc`                                                                     | `#101215`                                                                     |
| `header`         | `#fbfbfc`                                                                     | `#101215`                                                                     |
| `surface`        | `#fff`                                                                        | `#191c20`                                                                     |
| `surface-solid`  | `#fff`                                                                        | `#191c20`                                                                     |
| `popup`          | `#f5f6f8`                                                                     | `#15181b`                                                                     |
| `control`        | `#f1f3f5`                                                                     | `#262a30`                                                                     |
| `track`          | `#d9dde2`                                                                     | `#3a4048`                                                                     |
| `text`           | `#15181c`                                                                     | `#f2f4f6`                                                                     |
| `text-soft`      | `#626a74`                                                                     | `#a0a8b2`                                                                     |
| `line`           | `#eaecef`                                                                     | `#23272c`                                                                     |
| `tint-white`     | `0%`                                                                          | `45%`                                                                         |
| `shadow`         | `0 0 0 1px #e9ebee`                                                           | `0 0 0 1px #272b31`                                                           |
| `shadow-solid`   | `0 0 0 1px #e9ebee`                                                           | `0 0 0 1px #272b31`                                                           |
| `shadow-popup`   | `0 20px 60px rgba(10, 20, 30, 0.22)`                                          | `0 0 0 1px rgba(255, 255, 255, 0.1), 0 20px 60px rgba(0, 0, 0, 0.5)`          |
| `backdrop`       | `rgba(12, 18, 24, 0.32)`                                                      | `rgba(0, 0, 0, 0.55)`                                                         |
| `accent-foreign` | `var(--fh-accent-text)`                                                       | `var(--fh-accent-text)`                                                       |
| `surface-rest`   | `var(--fh-surface)`                                                           | `var(--fh-surface)`                                                           |
| `shadow-rest`    | `var(--fh-shadow)`                                                            | `var(--fh-shadow)`                                                            |
| `surface-on`     | `var(--fh-accent-base)`                                                       | `var(--fh-accent-base)`                                                       |
| `text-on`        | `#fff`                                                                        | `#fff`                                                                        |
| `text-soft-on`   | `rgba(255, 255, 255, 0.86)`                                                   | `rgba(255, 255, 255, 0.86)`                                                   |
| `control-on`     | `rgba(255, 255, 255, 0.18)`                                                   | `rgba(255, 255, 255, 0.18)`                                                   |
| `track-on`       | `rgba(255, 255, 255, 0.34)`                                                   | `rgba(255, 255, 255, 0.34)`                                                   |
| `shadow-on`      | `0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)` | `0 10px 22px -8px color-mix(in srgb, var(--fh-accent-base) 65%, transparent)` |

### Values of `theme`

Those of `focus`, in whose place the colours of the theme are put while the dashboard is shown.

<!-- /values -->

### Checking a change

Look at every style, light and dark, at different times of day, on a phone (375 px) and a desktop, with the invented home from `docs/project-brief.md`.
