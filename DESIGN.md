# Design

How the Full House Dashboard looks and moves. Read this before you change or add anything visible, and follow it, so that every part looks as if it came from one hand.

**To change the design:** edit this file first, then carry the change over to `src/core/tokens.ts`, which holds the values, and to the components. The file alone changes nothing on the screen. A test compares the tables below with the code and fails when they differ.

## Principles

1. **Colour means something.** It shows what is running or which room it is, what gives light, and what a chip is about. A device card stays neutral; only its icon, slider and switch are coloured. Never use a colour as mere decoration. The one exception is the small stroke that tells calendars apart on the page of Today, always beside their name. In `focus` and `theme` there is one colour, and it means "on".
2. **Few things, clearly.** Remove before you add. One card shows one thing: what it is, how it is, and its most frequent control.
3. **The number is the picture.** A temperature or a count is large. No banners and no photos of our own; the only pictures are the quiet ones behind the page, and one the user puts there.
4. **Readable from a distance.** The dashboard hangs on walls. Text is at least 13 px and keeps a contrast of 4.5:1, icons, sliders and switches 3:1. Colours that come from outside, from a bulb or the configuration, are made darker or lighter until they do (`src/core/color.ts`).
5. **Nothing moves away from under a finger.** Cards keep their place and size when something is switched: the control of a device that is off stays, faint and without effect. Only these still work then, in the popup: brightness, colour, speed and preset of a light or fan, which switch it on, and the lists of a thermostat, which it keeps for later. The state on a card is one line; the popup has the full text. The upper edge of the popup is fixed. For the same reason the chip for lights stays with "0 lights on", and where a lock, a gate, a garage door or a motorised window can be operated, the chip for what is open stays with "0 open". Every chip with a count but the one for people is as wide as its longest form for counts with as many digits. A hint that comes or goes moves nothing either: its chip has a row of its own and always the same size, and "All good" keeps its space among the chips. Only the list "Active now" beside the rooms and, on dashboards that have it, the card with the hints show and hide whole cards, because they hold what is running and what needs the user; they therefore come last. Where "Active now" is above the rooms, it is a row that is always equally high. The line about suggestions comes and goes as well, and is therefore the last in its column. Where a list still moves, a tap or a long press counts only on the button, list or link it began on; what has moved below the finger meanwhile does nothing.
6. **It is not Home Assistant's look.** No Roboto, no filled icons, no square cards with hard shadows. Sidebar and history chart stay Home Assistant's.
7. **Calm colours.** Muted tones, no signal colours except for a warning. When in doubt, take the quieter one.

## The five styles

Set with `style:` in the configuration; `lamplight` is the default. They share layout, components, sizes, font, words and behaviour, and differ in colour, surface and background only.

|                    | `lamplight`                                                    | `rooms`                                                        | `sky`                                                                                      | `focus`                            |
| ------------------ | -------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------- |
| Idea               | Rooms glow in the light of their lamps                         | Every room has its own colour                                  | Everything in front of the sky of the hour                                                 | One colour for what is on          |
| Page               | A breath of the time of day at the top                         | A large quiet disc that moves with the time of day             | A soft gradient with one wandering light, at night stars                                   | Almost white, or almost black      |
| Room without light | Neutral, the icon in the colour of the room                    | A delicate tint of its colour                                  | Glass                                                                                      | Neutral                            |
| Room with light    | Lit softly from above in the colours of its lamps, dark text   | A richer tint of its colour                                    | White, in dark lighter glass; its colour glows behind the icon, which has it, too          | Filled with the accent, white text |
| Device that is on  | Solid and raised; icon, slider and switch in its light or kind | Solid and raised; icon, slider and switch in the room's colour | White, in dark lighter glass, without a glow; icon, slider and switch in its light or kind | Filled with the accent, white text |
| Device that is off | Steps back: see-through, thin outline, no shadow               | Like `lamplight`                                               | Glass                                                                                      | Thin outline                       |
| Without a device   | The text colour is the accent                                  | Like `lamplight`                                               | Like `lamplight`                                                                           | The accent                         |

- `theme` is built like `focus`, but page, cards, controls, text and accent come from the Home Assistant theme of the user, see [Colours of the user](#colours-of-the-user).
- **A card that the dashboard places is as wide as its content needs at most:** half a column for one device or one room, a whole one for a list, a topic or a page. The width never depends on what the card says right now, so nothing moves when a device starts or stops.
- The first room is twice as wide: the first of `room_order`, else the room with the most devices.
- The card follows what a device does, the switch whether it is switched on. The card of a thermostat that is not heating right now steps back, its switch stays coloured.
- The temperature beside the state of a thermostat is always the measured one, on cards, in rows, on tiles and in the header of its popup. The target stands only between minus and plus and in the ring. A thermostat that measures nothing shows its state alone.
- Popups and settings are solid in every style (`src/core/surfaces.ts`).
- The former style `air` is shown as `lamplight`.

## Time of day

Morning, day, evening and night follow the sun where Home Assistant knows it: night below −6°, day above 6°, in between morning while it rises and evening while it sets. Else they follow the clock, in the hours of the greeting. The background changes at once and lies still while the page scrolls. It starts at the upper edge of the screen. The bar at the top always shows the piece of it that lies there, solid and without a shadow: the page looks of one piece, and no text shines through under the menus. In `focus` and `theme` without an [own background](#own-backgrounds), on pages for which Home Assistant has a background and while cards are edited, the bar has one colour. In `sky` light mode is always a light sky with dark text and dark mode a deep one with light text, also at night.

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

`sky`, four tones from the top to the bottom edge, at 0, 42, 74 and 100 % of the height, then the colour of its light:

|         | Light                                                   | Dark                                                    |
| ------- | ------------------------------------------------------- | ------------------------------------------------------- |
| Morning | `#f7b48f` `#f9d3b4` `#e7dfe0` `#efd9dc` `255, 240, 210` | `#2f1c2b` `#553038` `#472d2d` `#3d2733` `224, 140, 105` |
| Day     | `#7fc0ea` `#b5dcf3` `#dcebf1` `#d6ece6` `255, 246, 207` | `#0c2438` `#153c53` `#1d4a5c` `#16384a` `120, 190, 205` |
| Evening | `#cdbbea` `#f2c8cb` `#fbdfc0` `#f6d3c9` `255, 217, 166` | `#15122f` `#372044` `#4e2a37` `#3a2140` `226, 132, 105` |
| Night   | `#a5b4e3` `#c3ccee` `#dfe2f3` `#d6d5ef` `246, 248, 255` | `#060a1a` `#0d142e` `#141d3c` `#101935` `130, 150, 220` |

The sky is calm: no sun, no moon and no shapes, whose edges would travel behind the text while the page scrolls. What lives in it is one soft light on the gradient, 110 % of the width and 55 % of the height, which wanders through the day: low on the left in the morning (`0% 78%`), at the top by day (`70% 0%`), low on the right in the evening (`100% 70%`) and at the top left at night (`20% 0%`). Its strength is 0.8 in the light and 0.2 in the dark, where more would make soft text on a card that is on hard to read. For the same reason the dark sky stays deep where the light is warm and low. In the evening and at night a few small stars stand in the top 6 %, faint in the evening (0.25) and brighter at night (0.63).

Values are in `src/core/scenes.ts`. No `backdrop-filter`: glass is a see-through colour, because blurring is slow on a wall tablet.

### Own backgrounds

With `backgrounds` in the configuration, a style has colours or a picture of the user in place of its built-in background, for the whole day or for single times of day. One colour is a plain area, several are a gradient, linear or as a circle from the middle. It fills page and bar like the built-in ones, also in `focus` and `theme`, whose bar then has no shadow.

The user may choose any colours, and all text stays legible in front of them:

- **Text** has the neutral colour of the mode in every style, in `theme` that of the theme. Soft text is 88 % of it.
- **Colours give way, not the text.** Normal and soft text reach 4.5:1 on the bare page, on a see-through card at rest and on a see-through card that is on. Where they do not, the colour is mixed with the plain page (`#fbfbfc`, in the dark `#101215`, in `theme` that of the theme) in steps of 2 %, each colour only as far as needed. What lies between two colours is checked as well, because yellow and blue have a dark middle; there both give way. The configuration keeps what the user chose.
- **In `theme`** a text can be hard to read even on the plain page or on the cards when it is softer. Soft text then has the full colour of the text, and if that is not enough, the text moves towards black or white.
- **The glass of a card at rest in dark `sky` becomes denser** in front of light colours, with as much of the plain page behind its white as it takes. The card is then never lighter than in front of the built-in sky (`SKY_AT_REST`), and a warning on it stays a colour instead of turning almost white.
- **Colours of devices and warnings** are made legible on the cards in front of the own background as well, for the least favourable time of day, so that they do not change with the hour. So are an own accent in `focus` and that of `theme`, also on the page. The built-in accent stays as it is. A warning is written on cards at rest only, so only those count for it. The icon of a warning chip takes the colour of a written warning then.

**A picture** cannot be changed colour by colour, so it lies under a veil in the plain page colour of the mode, in `theme` that of the theme:

- **The veil** is as strong as text needs in front of a white and a black pixel and everything in between: 56 % in the light, in the dark 63 % in `sky` with its white text and 66 % in the other styles. In `theme` it depends on the colours of the theme. The user may choose a stronger one; a weaker one counts as the minimum.
- **`sky` changes its glass:** white glass would need a veil of about 79 % in the dark. In front of a picture a card at rest therefore has glass in the page colour, in the dark as dense as a warning needs, and a card that is on is solid (`#fff`, in the dark `#2a2f37`). The other styles keep their cards.
- **It covers the page,** centred, from the upper edge: as wide as the page, or wider where its height would not reach the lower edge. The bar has another size than the page, so this size is written out (`--fh-background-size`) and the same for both; no seam shows between them.
- **Colours of devices and warnings** are legible in front of the picture and of the built-in background, which shows until the picture is loaded and after a failure. The change is made in one step, once the picture is decoded.

`src/core/background-legible.ts` works this out, `background-paint.ts` turns it into values for the page, and `background-picture.ts` loads the pictures.

## Colour

- **Accent:** in `focus`, unless the configuration names another with `accent_color`. `#12707a` carries white text. `#6cc7d0` is the same hue for text and icons on dark. Both are the constant `ACCENT` in `src/core/tokens.ts`, the only place to change them. White on the accent needs a contrast of at least 4.5:1.
- **Kinds of devices**, on light / on dark: `light` (`#ffc05c` / `#ffc05c`) a lamp that reports no colour, `heat` (`#9c523b` / `#cf9079`) heating, `cool` (`#3b7186` / `#86b3c4`) cooling, `cover` (`#3f7568` / `#86afa4`) covers, vacuums, fans, plants and presence, `media` (`#4f6791` / `#8fa5c9`) media, switches, locks, cameras, machines and everything else.
- **A device** takes the colour of its light or its kind in `lamplight` and `sky`, that of its room in `rooms`, and the accent in `focus` and `theme`. `src/core/accent.ts` makes it legible and sets it on the card or popup; controls only read the tokens and know nothing about styles.
- **Lights in `sky`, light mode,** look like light, not brown. Their colour is made legible for what they really lie on: a card that is on, which is almost white, a card at rest, or the popup. A warm colour, from orange to yellow with at least 30 % saturation, which a white lamp has up to about 4300 K, is never mixed with black: it gets its full saturation and moves towards orange only as far as it takes to stay bright, so that pure yellow becomes amber. The icon on such a colour is dark. On a card at rest, which is darker, it is a deep orange. Every other colour of a lamp keeps its hue, and white turns grey. The rule is for the colour a lamp reports and for the one of a lamp that reports none, not for `color` of a card, other devices or other styles. In dark mode a light is only made lighter, as in the other styles (`legibleWarm` in `src/core/color.ts`, `LIGHT_GROUNDS` in `src/core/accent.ts`). In front of an [own background](#own-backgrounds) the darker of the built-in card and the one in front of it counts in light mode, and both count in dark mode.
- **A popup** has the colour of its device, one with a list that of the kind (`kind` of `PopupTarget`).
- **Chips** stay neutral, text and surface alike. In `lamplight`, `rooms` and `sky` their icon lies on a round disc of 28 px, filled with the colour of what the chip stands for, on light / on dark (`CHIP_COLORS` in `src/core/tokens.ts`): lights in that of the kind `light`, weather and temperature `media`, what is open `cover`, humidity blue-green (`#237b87` / `#7dbdc6`), people and presence violet (`#6f5a94` / `#b3a3d3`), "All good" green (`#567a38` / `#a5c288`).
  - The icon is white where that is legible, else dark, and keeps its 18 px. The disc uses the padding of the chip, so the chip is no larger than without it.
  - Problems and low batteries have the disc in the colour of a warning with the icon in `on-warning`. No other disc is red or orange-red.
  - The chip for devices and a chip that shows a zero have a disc in `control`, with the icon in the text colour, for a zero in that of quiet text.
  - In `focus` and `theme` there is no disc: the icon has the accent, that of a warning the colour of a warning.
- **Settings and the bar at the bottom** show no device, so their accent is the text colour, in `focus` and `theme` the accent.
- **Cards that are not ours** use `accent-foreign` as their general accent.
- **Rooms** take these colours in turn, unless the configuration names one: `47, 122, 76`, `178, 84, 26`, `106, 86, 184`, `28, 115, 146`, `168, 66, 92`, `122, 108, 40`, `52, 92, 176`, `140, 72, 140`.
- **A lit room in `lamplight`** has a bright, warm ground from `#fff8ea` to `#ffeccb`, also in the dark, with the text `#2a1a08`. On it lies one light per lamp from above the upper edge, larger and stronger the brighter it is, at one of three places from right to left, and fades softly towards the bottom. A light is 62 % the colour of its lamp and 38 % `#fff3dc`, so that no lamp glares; that of a white lamp gets a little `#ffdca8`, so that the room stands out from a white one. The more lamps are on, the less each adds: many together stay as soft as a few. A lamp keeps its place also while it is off, so switching one never moves the light of another. A group counts as one lamp. Deep colours are lightened until the text is legible (`src/core/lamp-light.ts`).
- **With `theme_color`** all lamps of a lit room shine in the primary colour of the Home Assistant theme, muted in the same way with white, on white with 8 to 17 % of that colour, with the text `#15181c`. Brightness counts as before. A very pale theme colour is darkened until a lit room stands out from a white one. Only the lit room tiles of `lamplight` take the colour of the theme; if it cannot be read, the lamps keep their own (`src/core/theme-color.ts`).
- **A room in `rooms`** has 13 % of its colour on the surface, in the dark 20 %; with light 30 to 42 %, in the dark 46 to 36 %. Its icon appears once more, large and pale, cut off by the lower right corner (`src/core/room-look.ts`).
- **A lit room in `sky`** has the surface of a card that is on, and on it its own colour as a soft light from behind the icon: an ellipse around the middle of the icon that reaches 190 px across and 160 px down, with at most 26 % of the colour there, in the dark 58 %, about a third of that at 62 % of the way, and none at the edge. The icon has the colour of the room, as far as needed darker or lighter. A loud colour gives way until soft text is legible on it, at every time of day and in front of every [own background](#own-backgrounds). The light is a layer of its own (`glow`), so the surface below stays the one of the page. A room at rest has no colour, and cards of devices stay neutral: their colour tells the device, not the room (`src/core/room-look.ts`).
- **The small round icons** of a tile are filled with the colour of their device while it is on; on a lit tile, except in `sky`, they are white with a coloured icon. In `focus` and `theme` they have the colour of the text on the tile instead, which is dark on a light accent. What has to be legible is the icon on its disc; the disc itself needs no contrast of 3:1 to the tile, be it a white one on a tinted tile or a coloured one in the glow of `sky`.
- **Warning** is `#be4a32`, stronger than the colour of heating, in `theme` made darker or lighter where the cards need it: an open lock, low battery, problem, a part or maintenance that is due, a machine that has stopped, danger in the topic Security, the icon of every hint, a task that could not be saved, and the question before unlocking, resetting or switching off a socket. Where it is written on a card, it is made darker or lighter until it is legible there, and no further, so that it is still a colour in front of a dark sky (`warningStyle` in `src/core/accent.ts`). It is written only on cards at rest.
- Components read `var(--fh-…)` only. A colour written directly into a component is a mistake; the exceptions are the colours of the rooms (`ROOM_COLORS` in `src/core/tokens.ts`) and what `room-look.ts`, `lamp-light.ts`, `accent.ts`, `filled.ts`, `theme-colors.ts`, `scenes.ts` and `background-paint.ts` in `src/core/` compute, the white knob of switch, slider and ring with its shadow, the white and the dark ring around a point of the gradient editor and the colours of its templates, the white that `tint-white` mixes into a colour, the scales for colour temperature and hue, and the six colour swatches of a lamp.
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

| Use                                | Size                                                       | Weight         |
| ---------------------------------- | ---------------------------------------------------------- | -------------- |
| Title of a view                    | 30 px, in a narrow header 22 px                            | `weight-title` |
| Large figure in the ring           | 30–54 px, with the ring                                    | `weight-title` |
| Figure of a machine                | 24 px, in the popup 30 px                                  | `weight-title` |
| Figure of a topic                  | 24 px                                                      | `weight-title` |
| Title of a popup                   | 19 px                                                      | 600            |
| Title of a group                   | 18 px, in the popup 17 px                                  | 600            |
| Name on a card                     | 16 px, on a room tile 17 px, in the row "Active now" 14 px | 600            |
| Name of a room or page above lines | 15 px                                                      | 600            |
| Day in the month grid              | 16 px, the count 13 px                                     | 600            |
| Caption of a control               | 15 px                                                      | 600            |
| State, secondary text, chips       | 14 px                                                      | 400 to 500     |
| Text under an icon, code           | 13 px                                                      | 600, code 400  |

Digits are tabular, so that changing values do not jitter. The fonts are part of the built file; nothing is loaded from the internet.

## Components

- **Icons:** Material Design Icons, always the `-outline` variant where one exists. Plain signs such as close, plus and those for playback stay as they are, because their outlines are hard to read. What can stand open, such as a window, a door, a gate or a lock, shows in its icon whether it does.
- **Room tile** (`fh-room-card`): the automatic buttons are one per kind of thing, at most three, on a wide tile five. Own buttons all show, in their order; what does not fit wraps to a further row and the tile grows. The automatic line below the name is never cut: where any text it can say needs two lines, every tile always has space for two, so that switching a light moves nothing. A second line of the user's own stays one line and can be cut. The button of something that is neither on nor off, such as a sensor, never looks switched on. The button of an entity that is gone stays, faint, with a warning icon. A tile that cannot show its room says why, on the surface colour of its style; the header of a room that no longer exists, an empty device list and "active now" without a room that exists do the same.
  - **Presence:** every tile with automatic buttons whose room has a presence sensor says so with the icon of the room, whatever else the room contains. It is never among the automatic buttons. A room without such a sensor always has the plain icon, and one with nothing else has no row of buttons. A tile with own or hidden buttons does not have it; "Use automatic selection as a start" takes the first sensor over as the last button.
  - **The icon** tells it without a further symbol. Somebody is there: it lies on a round disc of 36 px in the colour it has otherwise, and is itself white or dark, whichever is legible on it; on a filled tile of `focus` and `theme` it has the colour of the tile. Nobody is: the plain icon, so that an empty room stays quiet. Not reachable: the plain icon in a dashed circle of quiet text. On the disc and in the circle it is 22 px instead of 28 px. The disc reaches 4 px into the gaps around it, so that a change moves nothing. Several sensors give one answer: one that is on is enough, and only when all are off is the room empty. A sensor that loses its state while the tile is shown counts as not reachable for as long as it belongs to the room. A screen reader hears "Presence: Occupied", "Presence: Empty" or "Presence: Not reachable". It only tells; a tap opens the room like the rest of the tile.
- **Switch** (`fh-switch`): for everything that can be on or off, at the top right of the card and in the header of the popup. There is no second button "Turn on". It moves at once and returns if the device does not follow. The socket of a machine is the exception, see below.
- **Active now** (`fh-active-card`): what is running and which machines need the user. Beside the rooms it is a list of cards. Where Home Assistant has only one column, as on a phone, it is one flat row between the header and the rooms, and the list is gone.
  - **The row** scrolls sideways up to both edges of the screen, never the page. Each device is a piece of 206 × 60 px, so that the next one is cut and shows that there is more: icon of 24 px, name and state on one line each, both cut, and one round button of 44 px. A tap on the rest opens the popup.
  - **The button** does what the control on the card of the device does: pause or play for a player, neutral like there, else the switch, round and with `mdi:power`, in the colour of a switch. A robot vacuum or lawn mower, whose card has no control, has a neutral button here as well: pause while it works or returns, play to go on while it is paused. The button is missing where a device cannot do its action, and for a machine, whose program is paused in its popup. There are no sliders.
  - **The height stays** with one device, with ten and with none; then "Nothing is active right now" stands there in quiet text. Machines come first, as in the list. While a finger is on the row, and half a second longer, nothing comes or goes. Once the row is scrolled, what is in view stays in its place when others come or go before it.
- **Slider** (`fh-slider`): 6 px on cards, `size-bar` in the popup, always with a white knob. Sends the value once the user lets go.
- **Lamp and its switch:** one light with the name of the lamp. Off is off, also while the lamp has no power. Where the switch is on and the lamp does not answer, the text is "On · lamp not reachable", the switch stays as it is, and slider and colours are faint and without effect. In the first 60 seconds after turning on it only says "On" and the controls work, because a lamp needs a moment to start. A value that waits for the lamp shows on the slider as if it had arrived, so the knob does not jump back. In the header of the popup, that text has space for two lines from the start, so nothing moves when it comes or goes.
- **List to choose from** (in the popup): a field of 48 px on `control`, the text 12 px from the start and `mdi:chevron-down` (20 px) in the same colour, whose visible edge is 12 px from the end. A long text is cut before the arrow. Without effect, both are equally faint. What opens is the list of the browser.
- **Ring** (`fh-dial`): for one target temperature, with minus and plus beside it. The text below the figure stays inside the ring and wraps. Only the ring takes the finger, so the page still scrolls.
- **Card:** the whole card opens the popup; controls lie above it. The ring for keyboard focus is drawn inside the card, so that it is visible on a coloured one, too.
- **Machine** (`fh-appliance-card`): as wide as the card of any other device and built like it. From top to bottom: icon, name, the time that is left as a large figure of 24 px, the program, the end, then the bar. Without a known time, the figure is what the machine does, in 15 px and on up to two lines, because words are longer than times and our own are never cut. While it is paused or waits for its start, the word for that stands in front of the program. Name and program are cut, never wrapped. Every line keeps its place while it is empty, so the card keeps its height. It stands out while a program runs or the machine needs the user, and steps back otherwise. A machine that has stopped has the warning as its colour. In its popup the figure comes first, then bar, program, phase and end, one button for what can be done now, then maintenance that is due. Its parts that wear out follow under "Upkeep". Which lines there are depends on what the machine has, not on what it says now: an unknown value is a dash, a missing bar or button leaves its space. A machine that cannot be reached says so in place of the figure.
- **Tile of a topic** (`fh-topic-card`): below the rooms, icon and name, one large figure and one line for what is meant, the most urgent first. What needs the user is named there also behind something more urgent: "Living room · needs you: Washing machine", with the words first, because the end of the line can be cut. It has no colour, because a topic is not "on"; only danger has the warning, on icon and figure. It stays while its detector is silent, and the line then also says "1 not reachable". When nothing is going on it steps back and says so, but it never vanishes. Name, figure and line are cut, never wrapped. A tile is as wide as the large room, so that a figure such as "2 not reachable" fits. A tap opens the page of the topic.
- **Next event** (in `fh-header-card`): beside the date, below the greeting, the same on a phone and a desktop: "Wed, Dec 30 · 20:30 Film night". It is there in passing and takes no height of its own. The date is short and in quiet text, time and title in 600 in the text colour, then a small arrow (`mdi:chevron-right`, 18 px). It is one event: of the earliest day within seven, one with a time before one for the whole day, holidays last. Today it says the time, "Now" or "All day", later the day as well: "Tomorrow 15:00", "Sun 14:00". Without an event it says how many tasks are open, unless there are none. When a calendar cannot be read and no event is known, it says so in quiet text, also with open tasks. While calendars are loading and with nothing to say, only the date is there, already in its short form.
  - **One line, always equally high,** so that nothing below it moves. Only the title is cut, never the date, the time or our own words.
  - **A tap** on the line opens the page of Today; 44 px take the finger, the round buttons beside the title lie above them. The date alone is no button, and neither is the line where the page was deleted; the arrow is missing then.
- **Card for today** (`fh-today-card`), for dashboards edited by hand; the home view does not have it. It belongs between the title and the rooms, with a heading of its own that also says how many tasks are open, unless there are none. One card with three places, side by side where there is space, else one below the other: when, what, and one more line, each cut, never wrapped; only the time takes two lines on a phone, beside the other two. All three places are always there, also empty, while loading, and with "Nothing planned" or an error in the first, so the rooms below never move. It shows events, or open tasks where there is no calendar. It has no colour and no icons. The whole card opens the page.
- **Page of Today** (`fh-today-page-card`): the calendar, and beside it, on a phone below it, the to-do lists. Without a calendar there are only the lists, without a list only the calendar.
  - **Two views:** "Agenda", with which the page opens, has seven days from today on as a list, each day with its events below its name, and only days that have some. "Month" is a grid with the events of the chosen day below it. View, period, chosen day and filter are not saved: opened again, the page begins with the agenda, today and all calendars.
  - **Bar above the calendar:** two round arrows, then the period as the title, on up to two lines. Beside them, or in a second row where there is no space, stand the two views and "Today". The arrows go by seven days or by one month, both ways without an end. They stand before the title, so that its length never moves them. "Today" keeps its place and is faint while today is shown. The bar, the filter and the grid stay while events are loading. In `sky` the switch for the views lies on glass like a card and has both names in the text colour, so that it is legible in front of every own background.
  - **An event** is a line of at least 64 px and opens its details: begin and end in front on up to two lines, title, calendar. "Now" stands before the calendar while it is running. An event over several days is there on each of them: all-day ones say "All day", one with times says from when on its first day, until when on its last and "All day" in between. The day on which an event ends counts only when it goes on after midnight. All-day ones come first, then by begin; events that overlap are lines of their own, one below the other. All events of a day are there, however many; only what has the same title, begin and end is one line. Today, the agenda leaves out what is over; earlier days and the month show everything.
  - **Calendars** are told apart by their name, which every event has, and by a small upright stroke of 4 px in front of the title. This is the one exception to the rule that a colour stands for something running or a room: the stroke takes the colours of the rooms in turn, in the order of the calendars, made legible like an icon. In `focus` and `theme` there is no stroke.
  - **Filter:** from two calendars on one button for each, with stroke, name and an eye. All are on at first. One that is off has a crossed-out eye, no ground and quiet text, and keeps its size. With all of them off the page says "No calendar is selected". It changes nothing outside this page.
  - **Month grid** (`fh-month-grid`): always six weeks, so that nothing below it moves, beginning with the day that the profile in Home Assistant names, else the language, else Monday. A cell has the number of the day and below it the number of events in a small neutral field, on every screen the same; no title and no colour of a calendar. Days of the months before and after are in quiet text. The chosen day is filled with the accent, today has a ring. A cell is at least 44 px high.
  - **Nothing to show:** "Loading …" while a calendar has not answered, "No events" once all have. Calendars that cannot be read are named in a quiet line at the end of the events, also when others have some; "No events" is not said then.
  - **Details of an event:** the popup of the dashboard with a neutral calendar icon and the title. Then one card with when, calendar, place and description, each with a small caption and only if it is known. Everything is plain text as the calendar has it, without links. Events can only be read.
  - **To-do lists** follow neither period nor filter. Each is there with up to five open items, the due ones first, then "and 7 more". An item is a line with a round box, in the colour of secondary text; the whole line ticks it off. It is then crossed out in its place, with a tick in the box, and a second press brings it back. If that cannot be saved, it returns and says "Not saved" in the warning colour, in place of its date, so that nothing moves. A list that does not let anybody tick off has no boxes. A list that cannot be read says so on a card as high as one line, never "No open tasks". Items keep their place until the page is opened again, also when the list removes them.
- **Devices without a room** (`fh-unassigned-card`): after the rooms and before the topics. Where fewer than half of the devices have an area, it shows them under "Not assigned": one sentence on how to assign them, then the tiles of the devices by kind, with the kinds one level below (`h3` instead of `h2`). A heading and its tiles keep the space of a room page. Kinds with up to six devices sit side by side where there is room and share the width of their row, so that none ends in an empty space; a longer one takes the whole width, with as many tiles side by side as fit. Else it is one line of at least 64 px with an icon and "5 devices without a room", cut, never wrapped, which opens a page with one section per kind like that of a room. Below the title of that page, across the whole width, a text of 14 px in the text colour, without a surface, says what to do with the devices (`fh-unassigned-note-card`). The line has no colour, because nothing is wrong. Without any room, the heading "Rooms" is left out.
- **Lines** (`src/cards/line-list.ts`): several devices on one card, each a button of at least 64 px with icon, name and one line of text, and at the end a small bar where a level is known. What stands open has its icon and text in the full text colour, a warning in that of the warning. The bar is there only where the text says the same level. Where the text has a level, it is that of the most worn part, and "and 2 more" follows when more parts are due, by their number and not by the space. Names are cut, the figure and this count never are. The popup lists all parts. In Household, a line keeps its place while the page is open: one that was dealt with says "Done", a new one comes last. When the page is opened again, everything is sorted anew. In Security, lines stay by room and always show their state.
- **Page of a topic:** the title, then its sections side by side. Household has its machines and robots in one list, so that a robot stands beside a single machine, or one quiet line when none is left on a dashboard that is edited by hand, and beside them "Needs you", "Not reachable" and "All good", each only when it has something, "Needs you" also when all is done. Security has one line for danger, then the alarm system, what can be open by room, and people. Somebody whose sources cannot be believed stays there with "Not sure", and with a dash while they are being checked, so that no line comes or goes. The line for danger is always there when something could tell one, with space for two lines of text, so that an alarm moves nothing. A danger stays there while its detector is silent, with "1 not reachable" behind it. On a shared page each topic is a section with its name, and the titles of the lists are one level below it (`h3` instead of `h2`) and look the same.
- **Tile of Projects and Technology** (`fh-field-card`): the same tile, after Household and Security. Its figure is how much needs the user, and its line names the first of it, such as "Build failed: notes". While all is well it steps back and says what there is. It never has the warning on it, because nothing here is a danger.
- **Page of Projects and Technology** (`fh-field-page-card`): three columns where there is space. "Needs you" always comes first and says in one quiet line when nothing does; then Projects has figures and the projects that were worked on last, Technology has servers, storage and the connection to the internet. Two or three **figures** stand side by side on one surface, 24 px with what they count in 13 px below, and the heading above says for which time; four, which only a connection has, stand in two rows. A list has at most five lines, the last of which opens the rest as on "What was found". A bar stands only behind a level that is known. While the page is open, a line that no longer needs anybody keeps its place: it says "Done" with a tick, "Build running" while a failed build has started again, and "Not reachable" with a question mark where nobody knows. The warning is for what failed or is critical, for a fault and for a storage that is nearly full, from 90 % on; nothing else has a colour. Here the text below a name wraps instead of being cut, because it changes only by the day. What needs the user is not repeated in the list below. The page only shows: it has no button and no switch, and a tap on a device with something to press opens the details of Home Assistant instead of our popup, because a slip on a server costs too much. Both tiles and pages are for administrators until the user shows them to everybody; to others the page says so in one quiet sentence.
- **What was found** (`fh-found-card`): one column of at most 760 px, so that a button stays near its name. Five groups: "Could be useful" first, while it has something and only for administrators, then "Shown", by the page that shows it, with its name in 15 px so that it stays below its group, then people under a heading of their own, and last "Without a page yet", then "Unsure", "Sockets of machines" and "Left out", which is closed at first and says how much it holds. Every line has an icon, a name, the reason in plain words and its buttons, beside the text or below it where there is no space. Texts wrap here, because the reason is the point. A person has a button for "Automatic" and one for each source, with the one that applies filled as an answer, then "Leave out". Its text follows the sources while the page is open, so its line always has the space of the longest text that can come, with the buttons below it. From six lines of the same kind and reason on, they are one line that opens. **Whatever opens on this page looks the same:** a line of at least 64 px on `surface` with an icon, its name, how many it holds, and at the end an arrow in a circle of 36 px on `control`, down while it is closed and up while it is open. The whole line takes the tap. "Left out" is such a line on a surface of its own, with its name in the size of a heading, and what it holds follows below. The circle has no colour, because nothing is "on". A choice counts at once: the line keeps its place and says what applies now, such as "Now left out". After "Take control" it names only pages that still have a card on the dashboard, and where no card is left for something, the line says so and has no button. Devices that no tile and no list of Security or Household always shows come first below "Shown", after a sentence that says so, and keep their buttons. It mentions the header only where one speaks for them. While the dashboard is edited there are no buttons, and the text at the top says why. Text and label of before keep their space, so nothing moves. The answers to a question are buttons that stay pressed, in the accent; a line without a question has one button that turns into its opposite. Whatever cannot be saved is said at its line in the colour of the warning, with the details in a panel that floats above the end of the page. A button without an effect is not there, or faint once another choice took its effect. Until it is known whether a choice can be saved, the buttons look as usual but do nothing. The buttons of a socket say what they do ("Add a switch"), the text beside them how it is. The icon is that of the kind, never of a state.
  - **Could be useful:** at most three questions, each about a field of life or what fits none: a device, an integration with several of them, or devices of one integration that measure the same. Up to three devices are named, more are told by their integration and number ("MQTT · 300 devices"). The name says the field and where it comes from ("Energy · Tibber, Shelly", from the fifth on "and 3 more"), the text how much that is or what it measures, for an integration both. "Show" and "Leave out" are answers and stay pressed. Where something fits no field, "Show" has a small arrow and opens "Where does it belong?" across the line, with one button per field; it changes nothing itself and stays open after an answer, so that nothing moves. Where the devices of one question were all decided, but differently, no answer is pressed and the text says that another choice settled it. From two questions on, "Leave all out" stands below them at the end. It keeps its place, and is faint once fewer than two are open.
  - **A lamp and its switch** come first among these questions, because they are about a light in daily use: "Lamp and switch · Hall", with both names in the question, and "Connect" and "Do not connect" as answers that stay pressed.
  - **Without a page yet:** one line for each source of a field, with the field in the text ("Activity · Recognised, its page follows") and one button.
  - **The rest:** what is only counted, closed at first. For administrators each line has "Add", which opens the same question with all seven fields, or for an integration that only carries devices of others first its devices, indented, 50 at most and then "and 12 more". What has only settings has no button. The button is faint where every device of an integration has a choice of its own, which would win. What could be a question but is none says why in a second line, in the colour of secondary text: the field or what it measures, a dot, and the reason in a few words ("Health · No current value"). Several fields with the same reason share it, different reasons are parted by a semicolon. For an integration that only carries devices, it stands at the device, and these devices come first. The line stays as it is while the page is open and keeps its space when a choice takes its place.
  - **Health is private:** its lines, the names of its devices and even their count are missing for everybody but administrators. Where a line needs such a device, as the source of a person, it says "A private device".
  - **Left-out devices that measure the same** are one line under "Left out", named like their question, and its "Show" brings all of them back.
  - **A browser that shows the dashboard** is under "Left out". Once somebody chose to show it, it is first under "Shown", with the way back.
- **Link to it** (`fh-found-link-card`): the last thing on the page of every topic, one quiet line of 44 px in the colour of secondary text.
- **Line about suggestions** (`fh-suggestions-card`): the last thing in the main column of the home view, a line like that link: a light bulb, "1 suggestion" or "3 suggestions", and an arrow to "What was found". Only for administrators, and only while a suggestion is open. Without one, or without that page, and while cards are edited, nothing is left of it, not even its gap. A tap only opens the page.
- **Chip with the hints** (`fh-hint-chip`): what needs the user, one hint after the other, in a row of its own between the date and the other chips, in every header without a room. It is 44 px high, 340 px wide and on a phone as wide as the page, whatever it shows. From left to right: the icon in the warning colour within a ring, the name in 600 with the problem in quiet text behind it, and "2/6". The most urgent comes first. The ring fills until the next hint comes, see [Motion](#motion). Values such as "8 %" stand only in the list. A single hint stays, without ring and number.
  - **Danger** appears at once, fills the whole chip with the warning colour, names its place and stays until what told it says that it is over. While a detector is silent after its alarm, the chip and the list say so behind the danger, such as "Smoke · Detector not reachable", in the same warning colour. Nothing blinks. "+6" says how many more hints there are. A second danger does not replace the first.
  - **Without a hint** the chip steps back and says "No hints at the moment". It is missing only where nothing in the home could ever tell a hint.
  - **Before the settings are known**, on a dashboard edited by hand, only a danger shows. Otherwise the chip is as quiet and as large as without a hint, but says "Hints" with a bell instead of a tick: nothing is claimed that is not known. A dashboard that builds itself never waits.
  - **A tap** always opens the popup with all hints, in the lines of the card. A line opens its device, and "Back" leads to the list again. While the popup is open, a hint that is gone keeps its place and a new one comes last. It says "Done" with a tick only when everything that told the problem reports that it is over. While that cannot be reached, it says "Not reachable" with a question mark; only a danger stays as it is.
  - **It rests** under the mouse, with keyboard focus, under a finger and 4 seconds after it, below a popup, out of view and on a hidden page.
  - **A screen reader** hears "6 hints", whichever is shown; only a danger is named. Nothing is announced when the hint changes.
- **Moment area** (`fh-moment-card`): what matters now, by the rules of the user, in the full width between header and rooms. It is there only where it was switched on. Then its height is always the same, whatever it shows and also while it loads: 104, 172 or 240 px for small, medium and large. That is a head of 44 px and a stage of 60, 128 or 196 px, for one, two or three rows of tiles.
  - **Head:** the icon (20 px), the name of the rule in 16 px and 600, and in quiet text why it is shown, such as "until 10:00" or "14:00 in the calendar". Name and reason stand side by side, or one below the other where the buttons leave little space, and are cut, never wrapped further. Without a rule it says "At home". The buttons are at the end, "Show all" before the dots, so that the dots never move.
  - **Tiles:** two columns, 60 px high, 8 px apart, with a round icon of 40 px, a name on one line, which is cut, and the state on up to two, so that our own words are never cut. Where a tile is narrower than about 164 px, as on the narrowest phones and in the popup of narrow ones, the round icon is 28 px and the gaps are 6 px. The names of the tiles for weather and security are texts of their own, short enough for that in every language. A machine that runs a program has the name and icon of its card, and a lamp and its switch are one tile, which says only "Lamp not reachable" where the lamp does not answer, because its icon shows that it is on. At rest a tile steps back like a device that is off. While it is on, it is solid and raised and its icon has the colour of its kind, an open lock that of the warning; in `focus` and `theme` it is filled with the accent. What has nothing to report keeps its tile and says so in quiet words, such as "No events" or "All closed". A tile that leads nowhere is no button.
  - **Cards of the user** stand one below the other in the full width and look like all cards that are not ours.
  - **Show all:** what is higher than the stage is cut at its lower edge. Only then is there this button, which opens a popup with all of it.
  - **Dots:** one for each content of the day, 6 px and 8 px apart, in the order of their time. The quiet ones, too, have a contrast of at least 3:1 to the page; in `theme` it depends on the theme. The one that is shown is larger and in the text colour, the one that applies now has a ring. Together they are one button of at least 44 px that shows the next one; with more than 8 it says "3/12" instead, and with one it is missing. A swipe does the same, but only over head and tiles, because a card of the user may need the finger itself. A swipe to the left shows the next one; where the writing runs from right to left, a swipe to the right does. After 20 s without any input the area returns to what applies.
  - **It waits** until nobody has used the page for 60 s and no popup is open. Opening and closing a popup counts as using the page, also with the gesture for going back. What nobody can see changes at once, without a fade, and so does a device that wakes up.
  - **A tap never reaches what was not there yet** when the finger came down. New content takes taps only from the middle of its fade on, and after the end of a fast one. The dots always take them. "Show all" fades with the content that needs it.
  - **With nothing to show** it says "Nothing right now" in quiet text on one surface. It is never a hole, except for at most 2 s at first, while a calendar could still decide what applies. Where nothing of "Otherwise" exists any more, the area picks for itself, as without a choice.
  - **Within itself** the card shows only one surface with the quiet text "This area cannot contain itself", as high as the text needs, also in the popup and in the preview of the settings.
- **Card with the hints** (`fh-hints-card`): the same hints as a list, for dashboards edited by hand; the home view does not have it. The title says how many there are. Each is a line of at least 64 px that opens the popup of its device: icon in the warning colour, name, problem, and at the end the value in quiet text. Only a danger is written in the warning colour as well. The order is danger, fault, upkeep, plants, batteries, then that of the rooms. A device has one line per problem. Three lines show on a phone and five on a desktop, then "and 2 more", which opens the rest in place and closes it again. Without a hint, nothing is left of the card; while cards are edited it says "No hints at the moment".
- **What the hints say is not repeated.** On a dashboard with their chip or card, there are no chips for problems and low batteries, and the tiles and the chip for devices name only what is no hint: what is open, finished or not reachable. When nothing else is left to say, a tile that would claim "All done" or "All good" says "5 watched". There is one exception: danger is also on the tile of Security. The number in the bar at the bottom still counts all that its page lists. A dashboard with neither has the chips and the texts described below.
- **Chips and tiles** say the same: the chips for problems and for what is open take their figures from Security, and "All good" is there only when no topic has anything to report. There is one exception: the chip for what is open also counts a contact, wherever it is, of which it is not known yet whether it belongs to the building, because "All good" must not stand above an open window; while it cannot be reached, "All good" is missing without a word. The tile does not count such a contact, but while it is open or cannot be reached, the tile does not say "All closed" either, nor anything else that sounds as if all was well: it says how many things it watches, such as "3 watched", and names the contact in its line, "Unsure: Cool box". Where something can be opened or closed from the dashboard, the chip for what is open is always there and as wide as its longest text: "2 open", else "All good" in the same place, else "1 not reachable" while one of them does not answer, unless the chip for devices below says so of all of them, else "0 open", faint and without effect. A single device in a room has no tile, and a dashboard of another kind has none at all. What such devices report is then one chip, such as "1 needs you" or "2 not reachable", without the colour of a warning; a tap lists them all. Devices that the chips for problems and for what is open name are not repeated. Where the page of a tile was deleted after "Take control", the tile keeps its content and place but is no button; the same applies to the next event, the card for today and the line for devices without a room.
- **Bar of a program** (`src/components/progress.ts`): 6 px, in the colour of the device, without a knob because it cannot be moved. It is there only with a known progress; a machine that reports one at other times keeps its space.
- **Socket of a machine:** a switch that measures power in an area with a machine or on the machine itself, or anywhere while the machine or the switch itself has no area, has no switch on its card, because one tap would cut a running program off. That also holds for a machine that the user left out of the topics, because it still runs, for a socket with a light on its device, such as a night light, for a group that switches a socket, and when sensors of the machine or the socket are hidden. Its popup has a button instead of the switch in the header; switching off asks first, like unlocking, switching on does not. This button is always there, and the editor does not offer to hide it.
- **Asking first** (`src/popup/controls/ask-controller.ts`): the same button asks in the colour of a warning and waits five seconds for the second press. It keeps its size and the keyboard focus, and a screen reader says the question, with the name of the part when resetting one. Only one button of a panel asks at a time.
- **Popup:** on a large screen in the middle, with a fixed upper edge; on a phone from the bottom edge, always as high as the screen allows. Its upper edge is at least 24 px below that of the screen and at least 12 px below the status bar of a phone, also when the phone is held sideways, and its content ends above the bar at the bottom of the phone. That holds for everything in this frame. Icon, name, room and state, switch, close, and nothing else in the header. Where a device has nothing but parts that wear out, such as a printer, the header has the name and state of the device, never the level of one part, and the heading of the history names the part it is about; below that cards on the surface colour `popup`: the controls first, then what else the device has and tells, own content, and the history last; at the end, quietly, "Customise popup" and the Home Assistant details.
- **Vacuum:** the four main buttons come first and never move. Below them one line for warnings, which is always there: on a tint of red with the warning, else quietly "All good". A tap shows a long one in full; its height then stays until the next tap. What follows the rooms appears together with them. Rooms are buttons that stay pressed, in the accent, until "Clean selected rooms" starts them. A setting that has no effect right now stays, faint, with a dash.
- **Upkeep** (`fh-upkeep-controls`): in the popup of every device with parts that wear out, also of a machine or a printer: one line for each part, due or not, with its level, neutral, red when it is due. A part is there once, also where several sensors tell its level, such as in percent and as a time, and not again under "More from this device". The percentage is shown if it is known, but a sensor that says the part is due comes first. The most urgent comes first; lines and order then stay while the popup is open, with a dash for a part that drops out. Except for a robot vacuum, a part has its line, with a dash, also when nothing is known about it at the start. No heading without a line. If a part is due when the popup opens, the section is shown even where saved sections leave it out, and stays until the popup is closed. Resetting asks first, like unlocking.
- **Bar** (`fh-navigation-card`): on every page, as soon as there is a second one to change to. It floats at the bottom in the middle, in every style, with an icon and a word per page: home, Today, Household, Security or their shared page, Projects and Technology or theirs, then the pages of the user, unless the user has sorted them. The current page lies on `control` and has the full text colour; not the accent, because a page is not "on". In a room, on devices without a room and on "What was found", that is home. A small number at the icon, 13 px in a field of 18 px, says how much is open, dangerous or needs the user there, by the same functions as the tile; what cannot be reached or is unsure does not count, except for Projects and Technology, where a server or an integration that does not answer is itself what needs the user; Today has none, and there is never a 0. It has the text colour as its ground, with danger the warning, and lies above the entry, which keeps its size with every number. Five pages fit on a phone (375 px), where a very long name is cut; with more the bar scrolls sideways, never the page, and begins with the current one in view. Every entry is at least 44 px wide and high. The page keeps space for the bar at the end.
- **Settings** (`fh-settings-editor`): inside Home Assistant's own dialog, whose frame and buttons stay as they are. The groups lie on `popup` and fold; what can be sorted or changed is a row on `surface`, as in the popup editor. Fields for text, icons, colours and entities are Home Assistant's, in our colours. A rule of the moment area says below its name, in quiet text, when it applies, then "Applies now" or why it cannot. "Otherwise" says there whether it applies now, and when nothing of it exists any more, that the area chooses for itself. This last row has neither handle nor bin, because it always comes last. "Lamp and switch" has one row per pair, with the lamp as its name, the switch below it and a button that releases both; a pair without effect stays and says why. Below the rows are two fields, which connect as soon as both are chosen; what cannot be connected is said below them, and the choice stays. The link to "What was found" comes last and looks like a closed group, with an arrow to the side; below it is the switch that hides the page, which stays when the link goes.
- **Own background in the settings** (`fh-background-settings`), below the style and for the style that is chosen: "Through the day", "Colours" or "Picture". "Through the day" is chosen while nothing is stored.
  - **Four tiles**, one per time of day, each with a small preview, its name and "Built in" or "Own" with a pencil. A tap opens the choice of colours or picture for that time below the tiles, another one closes it. The tile that is open has a ring inside, because the ring around it is for the keyboard focus. Four in a row, on a phone two.
  - **Colours** start with those of the built-in background, for the whole day with those of the present time, which the preview shows, too. As long as nobody changes them, or no picture is chosen, the built-in background stays, and a sentence says so. A picture that is of no use, such as a camera, or that cannot be loaded gets a sentence as well, right at its field.
  - **The veil** of a picture goes from the least that counts in light or dark, whichever is lower, to 95 %. Where the other mode needs more, painting raises it, and a sentence below the slider says so.
  - **The preview** (`fh-background-preview`) is a small page with a heading, a card at rest and one that is on, in light and in dark; in `theme` in the present mode only, because Home Assistant tells the colours of a theme for that one alone. It is painted by the functions that paint the page. Its ground is as high as the screen and made smaller, to a quarter and in a tile to 15 %, so that light, disc and picture lie as on the page. The cards stand side by side where their words fit in every language, else below each other, as on a phone. In a tile a line stands for the heading, and the cards are empty.
  - **Back to built in** is there for one time and for everything. What was entered comes back with the next choice while the settings are open, also after another style was chosen; only what is shown is saved. A picture whose upload ends after the user went on stays with its style and time; that of another style is saved once that style is shown again.
- **Gradient editor** (`fh-gradient-editor`), for the colours of an [own background](#own-backgrounds): a bar of 44 px with a point per colour, below it a row per colour with the colour field of the browser, the colour as text, its place in percent and a button to remove it. Then "Add colour", the shape, the angle of a linear gradient, and six templates. Where there is space, the shape and what follows stand beside the rows; on a phone everything is in one column.
  - **The bar** always runs from the first to the last colour, whatever shape and angle are, from right to left where the language does. It shows the colours as they were chosen; how they give way to the text is for the preview to show. One colour is a plain area.
  - **A point** is a knob of 24 px in its colour with a white and a dark ring, one of which stands out from any colour, and takes the finger on 44 px. The one in use has a thicker dark ring, and its row an outline. It lies above the others, so that it stays within reach where several lie close together; any other is chosen by its row or with the keyboard.
  - **A tap** on the bar adds a point in the colour that is there. Dragging moves a point, also past another one. The rows keep their order then, so that none moves away from under a finger. Scrolling the page over the bar changes nothing.
  - **Keys:** arrows by 1 %, with Shift by 10 %, Home and End to the ends, Delete removes. The last colour stays, and there are at most eight; the button is then faint and says why.
  - **What is typed** counts as soon as it is valid. A text that is not stays, with a frame in the warning colour and the reason below it: at once where no more letters can make it valid, else when the field is left. The configuration accepts the same colours.
  - **Templates** change the colours only. The one that is shown has a ring inside, because the ring around it is for the keyboard focus. The first two are bright, the next two dark, both legible as they are in that mode; the last two suit both modes and keep their hue where they have to become darker.
- **Settings behind the gear** (`fh-settings-dialog`): the same groups in the frame of a popup, without icon and switch, with "Cancel" and "Save" at the bottom edge as in the popup editor.
- **Round buttons in the header:** at the end of the title of every page, on the left light and dark (`mdi:theme-light-dark`, the same in both modes, so that nothing changes under the finger), on the right the settings (`mdi:cog-outline`). Both are circles of 44 px with 8 px between them, on the surface and with the shadow of a chip, with an icon of 20 px in the text colour, because they stand for no device. `aria-label` and `title` name what a tap does. The chips only show states.
  - **Place:** their middle is that of the first line, and they do not make the header higher. One alone stands at the end, and without both the title has the whole width. The gear keeps its place while it is not known yet whether it is needed.
  - **A long title** wraps beside them. Where at most 280 px are left for title and buttons, it has 22 px. Only a long word is hyphenated, and broken where the browser has no rules for the language.
  - **Light and dark** is for everybody and missing where Home Assistant cannot show both modes. **The settings** are for administrators, not there while cards are edited, and missing on a dashboard that is not ours.
- **Chip for people:** the last one, with `mdi:account-outline` for one person and `mdi:account-multiple-outline` for several, on the violet disc of people. It only tells and is no button. It says what is known and how many are unsure, never "nobody" while somebody is. Only "All good" follows it on a dashboard with the hints, unless it shares the place of the chip for what is open: there, the space it leaves is not seen. The chip is missing while nothing is sure. While the sources are being checked after the page was opened, it is not seen, but its place is kept as wide as what it will most likely say, so that no new row moves the rooms.
- **Cards that are not ours**, in a popup or on an own page, get colours, corners, shadow and font through Home Assistant's own variables (`src/core/ha-theme.ts`). Their structure stays as it is.
- **Targets for a finger** are at least 44 px. The small device icons on a room tile are 40 px; own buttons keep at least 36 px on a narrow tile, automatic ones shrink on a tile narrower than the default width, so that three fit in a row. On a phone narrower than 360 px all of these may shrink further, the temperature buttons to 30 px in width. Where a control looks smaller, such as switch and chip, the area around it takes the finger, too.

## Motion

Motion answers a person or shows what changed. Nothing moves on its own, with three exceptions:

- the background: it changes with the time of day;
- the chip with the hints: it goes from one to the next, moves only inside its own fixed space and rests as soon as somebody touches it or nobody sees it. It uses only transforms and opacity, and one timer per hint;
- the moment area: it changes at most when its content does, in place, by opacity only, and never while somebody uses the page.

No other part may move on its own.

| What                            | How                                                                                                                                                                                           |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Card changes between on and off | Colour, 0.25 s                                                                                                                                                                                |
| Switch                          | Knob slides with a slight overshoot, 0.25 s; it widens while pressed                                                                                                                          |
| Slider and ring                 | Follow the finger directly; otherwise 0.2 to 0.3 s                                                                                                                                            |
| Bar of a program                | Grows, 0.3 s                                                                                                                                                                                  |
| Button                          | Shrinks slightly while pressed, 0.12 s                                                                                                                                                        |
| View                            | Cards fade in and rise by 8 px, 0.28 s, all together; not again when only a change was saved                                                                                                  |
| Popup                           | Slides in from the bottom on a phone, 0.32 s; fades in elsewhere, 0.24 s                                                                                                                      |
| Next hint in its chip           | The text slides up by 18 px and the new one follows from below, its icon grows into place, 0.42 s; after 6 s, the time in which the ring fills                                                |
| Hint that is too long           | Rests for 2 s, runs through once at 40 px per second, rests for 2 s; one that stays begins again after 30 s                                                                                   |
| Next content of the moment area | The old one fades out in 0.45 s, the new one fades in for 0.7 s and starts 0.4 s after it, when the old one is almost gone; both in 0.18 s when somebody turns to it with the dots or a swipe |

With "reduce motion" in the system settings all of this is off. The hints still change then, but at once, without the ring, and a long text is cut. The moment area still waits for the user, then changes at once.

## Words

Short and plain, in every language of `src/core/locales/`. The words for a count follow the count ("1 light on", "2 lights on"), in languages with more than two forms as well. Leave room for longer words: a text that fits in English can be half as long again in another language, so no control may depend on its length. Names may be cut, our own words not: they wrap, and long ones on a small button with an icon are hyphenated. "2 lights on", not "Status: 2 active". Sentence case. Names leave out the room when the room is clear.

## Values

<!-- values -->

### Values of `lamplight`

| Token                | Value                                         |
| -------------------- | --------------------------------------------- |
| `icon-rest`          | `var(--fh-text-soft)`                         |
| `on-icon`            | `var(--fh-surface-solid)`                     |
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
| `on-icon`            | `var(--fh-surface-solid)`                     |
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
| `on-icon`            | `var(--fh-surface-solid)`                     |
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
| `surface`        | `rgba(255, 255, 255, 0.54)`                                                          | `rgba(255, 255, 255, 0.11)`                                                                                  |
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
| `surface-on`     | `rgba(255, 255, 255, 0.95)`                                                          | `rgba(255, 255, 255, 0.19)`                                                                                  |
| `text-on`        | `#15181c`                                                                            | `#fff`                                                                                                       |
| `text-soft-on`   | `#5b636d`                                                                            | `rgba(255, 255, 255, 0.88)`                                                                                  |
| `control-on`     | `#eef1f4`                                                                            | `rgba(255, 255, 255, 0.14)`                                                                                  |
| `track-on`       | `#d5dae0`                                                                            | `rgba(255, 255, 255, 0.25)`                                                                                  |
| `shadow-on`      | `0 16px 34px -14px rgba(0, 0, 0, 0.4)`                                               | `inset 0 1px 0 rgba(255, 255, 255, 0.31), inset 0 0 0 1px rgba(255, 255, 255, 0.18), 0 16px 34px -18px #000` |

### Values of `focus`

| Token                | Value                                                                         |
| -------------------- | ----------------------------------------------------------------------------- |
| `icon-rest`          | `var(--fh-text-soft)`                                                         |
| `on-icon`            | `var(--fh-surface-solid)`                                                     |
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
