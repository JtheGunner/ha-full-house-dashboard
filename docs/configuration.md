# Configuration

Everything is optional. Without any configuration the dashboard shows what it finds, and new devices appear on their own. Only what you change is stored.

Most of it needs no YAML:

- **The gear** beside the title of every page, or **"Edit dashboard"** in the menu of the dashboard: title, style, [own backgrounds](#own-backgrounds), colour of the style `focus`, colour of the theme, weather, rooms, the [moment area](#moment), lamps with a switch, hidden devices, left-out hints, [all pages](#pages-in-the-settings) with their names and their order in the bar, title and icon of popups.
- **"What was found"** at the end of the page of a topic and of the settings: what the [topics](#topics) show, which [lamp and switch](#lamp-and-switch) belong together, which [room](#room-suggested) a device without one is in and which machine is behind a smart plug.
- **"Customise popup"** at the end of every device popup: what the popup shows.
- **The editor of a single card**, on your own pages and in a dashboard you arrange yourself: see [Cards](#cards).

Changes are for administrators. "What was found" is open to everybody, only without its buttons. A dashboard in YAML mode cannot be saved by Home Assistant; the settings, the popup editor and "What was found" then show the finished block to copy.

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
  moment:
    enabled: true
    rules:
      - name: Evening
        when: { type: time, start: "18:00", end: "23:00" }
        tiles: [light.living_room, media_player.tv]
  light_pairs:
    light.wall_switch: light.arc_lamp
  topics:
    leave_out: [calendar.waste]
  hide_found: true
  hints:
    leave_out: [sensor.remote_battery]
  views:
    - title: Energy
      icon: mdi:lightning-bolt-outline
      path: energy
      cards: [{ type: energy-distribution }]
  bar:
    order: [energy]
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

| Option          | Meaning                                                                                                                                               | Without it                                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `title`         | Title of the dashboard and of its home view in Home Assistant's bar at the top. The greeting stays                                                    | No title                                                             |
| `style`         | `lamplight`, `rooms`, `sky`, `focus` or `theme`, see [the styles](../README.md#-styles). The former `air` shows `lamplight`                           | `lamplight`                                                          |
| `accent_color`  | Colour of what is on, as `"r, g, b"`. Seen in `focus` only                                                                                            | Teal                                                                 |
| `theme_color`   | `true`: lit rooms take the primary colour of your Home Assistant theme instead of the colours of their lamps. Only in `lamplight`                     | `false`                                                              |
| `backgrounds`   | Own background per style, see [Own backgrounds](#own-backgrounds)                                                                                     | The built-in background                                              |
| `weather`       | Weather entity                                                                                                                                        | The first one found                                                  |
| `room_order`    | Area ids, in the order you want; the others follow by name. The first one gets a wide tile                                                            | By name; the room with the most devices comes first, on a wide tile  |
| `hide`          | Entities to leave out everywhere                                                                                                                      | Nothing is hidden                                                    |
| `rooms`         | Per area id: `name`, `icon`, `color` as `"r, g, b"` (seen in `lamplight`, `rooms` and, while a light is on, `sky`), `hide`                            | Name and icon of the area                                            |
| `moment`        | An area on the home view that shows what matters now, by time, date or calendar, see [Moment](#moment)                                                | The area is not there                                                |
| `light_pairs`   | Lamps by the smart switches that give them their power, see [Lamp and switch](#lamp-and-switch)                                                       | Both are lights of their own; the dashboard suggests to connect them |
| `assumed_rooms` | By device id, see [Room suggested](#room-suggested): `false` for no assumed room, or the area id of a room you accepted                               | A room is assumed where the past of the home tells it clearly        |
| `topics`        | What the topics show, see [Topics](#topics)                                                                                                           | The dashboard decides                                                |
| `hide_found`    | `true`: no link leads to "What was found", see [Topics](#topics)                                                                                      | Links on the pages of the topics and in the settings                 |
| `hints`         | `leave_out`: entities without a hint, see [Hints](#hints)                                                                                             | Every hint is shown                                                  |
| `views`         | Own pages. The [bar at the bottom](#bar-at-the-bottom) shows them, too, and sorts them with `bar`                                                     | Only the automatic pages                                             |
| `bar`           | Which pages the [bar at the bottom](#bar-at-the-bottom) leaves out (`hide`), which come first (`order`), and the name of the home page there (`home`) | All pages in their usual order, "Home" first                         |
| `popups`        | Changes to popups, for all devices of a kind (`domains`) or for one device (`entities`). One device wins over a kind                                  | Every popup shows what matters by itself                             |

Lists of entities, in `hide`, `topics`, `hints` and popups, accept `light.status_led` as well as `{ entity: light.status_led }`.

The style `theme` takes its colours from the Home Assistant theme you chose in your user profile and follows it at once when you change it. Colours that would be hard to read are made darker or lighter, and what the theme lacks comes from `focus`. A background picture and a theme set for a single page are not used.

An area id is the last part of the address when you open the area in Home Assistant's settings.

## Own backgrounds

A style can have a background of your own in place of the built-in one: a colour, a gradient or a picture, for the whole day or for single times of day.

It needs no YAML. Open the gear beside the title of a page and open **Style and background**; below the style is the background of the style that is chosen there:

- **Through the day** shows morning, day, evening and night. Tap one to give only that time a background of its own.
- **Colours** is a gradient for the whole day: tap the bar to add a colour, drag a point to move it, or start with a template.
- **Picture** takes an upload or a picture from Home Assistant's media. The slider says how strongly the colour of the page covers it.

A preview shows light and dark; for the style `theme` it shows the present mode. The dashboard changes when you save, and "Back to built in" removes your background.

In YAML the same is `backgrounds`:

```yaml
strategy:
  type: custom:full-house
  backgrounds:
    sky: # the same all day
      colors: ["#2A7B9B 0", "#57C785 50", "#EDDD53 100"]
      shape: linear # or radial; linear is the default
      angle: 90 # linear only; CSS degrees, 180 (top to bottom) is the default
    rooms:
      colors: ["#dfe8e4"]
    lamplight: # only the evening is own
      evening:
        image: /local/evening.jpg
        veil: 70
```

- The keys are the five style names. A style has either one background for the whole day (`colors` or `image`) or any of `morning`, `day`, `evening` and `night`, each with `colors` or `image`. The two cannot be mixed.
- `colors` holds one to eight colours, each `#rgb`, `#rrggbb` or `"r, g, b"`, optionally followed by its place in percent. A colour without a place is spread evenly by its position in the list. One colour is a plain area.
- `image` is a `media-source://` id or an address that starts with a single `/`, such as `/local/evening.jpg` for a file in the folder `www`. An uploaded picture has an id such as `media-source://image_upload/…`, which the settings enter for you. Other addresses are refused, so the dashboard loads nothing from the internet by itself; a media source that leads to another host is not shown either. Cameras are streams and are refused as well.
- An image entity, `media-source://image/image.…`, shows its still picture and follows its changes.
- A picture covers the page from the upper edge, centred. While it loads, and when it cannot be loaded, the built-in background shows. The reason is in the console of the browser; the dashboard tries again after five minutes, and at once when another page is opened or the connection returns.
- `veil` is how strongly the page colour covers a picture, from 0 to 100 percent. Where less would make text hard to read, the legible minimum counts, also without `veil`: 56 in the light, 63 (`sky`) or 66 in the dark. In `theme` it depends on your theme: one whose text is hardly legible on its own plain page can need so strong a veil that the picture is not visible.
- A mistake is reported in place of the dashboard. After "Take control", or in a card written by hand, the block is not checked when the dashboard loads: with one mistake anywhere in it, no own background is shown, and the console of the browser names the place and the reason.
- What is missing stays built in. One definition serves light and dark, and choosing another style keeps it.

## Moment

An area on the home view, below the header and above everything else, that shows what matters now: the curtains and the weather in the morning, the television when a film is about to begin. It is off until you switch it on under **Moment** in the settings. **Fill in suggestions** there adds three rules to start with, for morning, day and evening, made from the devices you have.

```yaml
moment:
  enabled: true
  height: medium
  rules:
    - name: Formula 1
      icon: mdi:racing-helmet
      when: { type: calendar, calendar: calendar.sports, search: Formula 1, before: 30, after: 30 }
      cards: [{ type: "custom:some-race-card" }]
    - name: Advent
      when: { type: date, from: "12-01", to: "12-26", start: "17:00", end: "22:00" }
      tiles: [light.fairy_lights, switch.christmas_tree]
    - name: Morning
      when: { type: time, start: "05:00", end: "10:00", weekdays: [mon, tue, wed, thu, fri] }
      tiles: [events, weather, cover.bedroom]
  otherwise:
    tiles: [weather, lights]
```

| Key         | Meaning                                                                                      | Without it                                                 |
| ----------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `enabled`   | `true`: the area is shown. Switching it off keeps the rules                                  | The area is not there                                      |
| `height`    | `small`, `medium` or `large`: one, two or three rows of tiles. It is the same for all rules  | `medium`                                                   |
| `rules`     | When to show what. Each has a `name`, `when`, either `tiles` or `cards`, and maybe an `icon` | Only `otherwise` is shown                                  |
| `otherwise` | `tiles` or `cards` for the time when no rule applies                                         | Weather, lights, openings and open tasks, if you have them |

**The first rule in the list that applies wins.** So put the special ones at the top and the ones for every day at the end. The settings do that for a new rule, and there you can drag it to another place. A rule is skipped while nothing of what it names exists. If nothing of `otherwise` exists any more, the area shows the same as without it.

`when` has one of three kinds:

| `type`     | Applies                                                                                                                                                                                                                                                                    |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `time`     | From `start` until `end`, also past midnight. `weekdays` are the days on which it starts: `mon`, `tue`, `wed`, `thu`, `fri`, `sat`, `sun`; without them it is every day                                                                                                    |
| `date`     | From the day `from` to the day `to`, both included. `"12-24"` comes every year, `"2026-12-24"` once; both ends have the same form. With `start` and `end` only at that time of each day                                                                                    |
| `calendar` | While an event of `calendar` is on, from `before` minutes ahead until `after` minutes behind it. Both are 0 to 180, and 30 without a value. `search` picks the events with this text in their title, in capital letters or not. An event for the whole day applies all day |

> [!IMPORTANT]
> Put times and days in quotes, such as `"18:00"` and `"2026-12-24"`. Without them, YAML reads some of them as a number or a date. All times are those of your home, not of the device you look at.

- **`tiles`** are entities, or one of five words: `events` (the next event), `tasks` (how many are open), `weather`, `lights` (how many are on) and `openings` (what is open). A tap does the same as on the [buttons of a room](#taps). A [lamp and its switch](#lamp-and-switch) are one tile, whichever of them is named.
- **`cards`** are any cards, one below the other. What is higher than the area is cut, and **Show all** opens the rest in a popup. The [moment card](#moment-card) itself cannot be one of them: in its place stands a note.

The dots at the end of the title stand for everything that comes up today; the one that applies now has a ring. A tap on them, or a swipe, shows the next one. After 20 seconds without a touch the area returns to what applies.

The content changes only when nobody has used the page for a minute and no popup is open. The minute begins anew when a popup opens or closes. The area keeps its height all the time, so nothing below it moves.

After "Take control" the rules stay in the settings behind the gear, see [there](#after-take-control).

## Topics

What concerns the whole home has a page: **Today**, **Household** and **Security**. The next event stands beside the date at the top of the home view, or the number of open tasks where nothing is planned for seven days; the other two have a tile there. [**Projects** and **Technology**](#projects-and-technology) follow where the home has something of them, and last [**Activity**](#activity), which only the person sees whom it is about. A home with too little for both Household and Security gets one shared tile, and a single machine or contact stays in its room.

The dashboard decides in three steps:

1. **What can it do?** It reads the kind of an entity, its device class, its unit and the key its integration gives it. Names, entity ids and translated texts play no part, and neither do states.
2. **How useful is it?** Points say how much something helps in everyday life. There is one more for what is in a room and for what you can operate here, and there are fewer for services, for lists that only repeat those of another service, for calendars that only count days, and for the calendar of a device with a schedule, such as a mower. From two points on it is shown. Detectors for danger are always shown. One integration can fill at most 20 calendars and 20 lists. The shopping list that Home Assistant sets up itself does not bring up Today alone, only beside a calendar or another list.
3. **Where does it go?** With enough devices, a topic gets a tile of its own.

The page **What was found** lists the result with its reasons. Buttons on it correct a decision and store it, also [after "Take control"](#after-take-control): under `topics`, for a pair of lights under [`light_pairs`](#lamp-and-switch), and for a room under [`assumed_rooms`](#room-suggested). Where the dashboard recognised something only in part, it asks there instead of guessing. The rest is only counted. If you do not need the page, hide it with the switch at the end of the settings or with `hide_found: true`: every link to it is gone then, the line about suggestions on the home view included, while your choices still count. Its address, with `topic-found` at the end, still opens it.

```yaml
topics:
  show: [todo.tickets, sensor.robot_brush]
  used: [sensor.robot_brush]
  leave_out: [calendar.waste]
  switchable: [switch.kitchen_socket]
  machines:
    switch.pantry_socket: cooling
  hide: [security]
  presence:
    person.ada: binary_sensor.ada_home
  names:
    household: Chores
    development: Work
  show_to_everyone: true
  fields:
    energy: show
  sources:
    github: leave_out
```

| Key                | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Without it                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `show`             | Entities that are shown whatever their points are, as long as the dashboard recognised what they can do. It also answers an open question with yes, such as "Is this a window?" A calendar here also shows events that only count, such as week numbers                                                                                                                                                                                                                                           | The points decide; an open question stays open                      |
| `used`             | Levels of a part, such as a filter, that say what is used up and therefore rise. This alone also answers the question                                                                                                                                                                                                                                                                                                                                                                             | Read from the key; if that is unclear, it asks                      |
| `leave_out`        | Entities the topics do not show. Any entity that the dashboard reads of a machine or a robot, such as its state or the time left, leaves out the whole device with its parts to replace. The level of a part leaves out only that part. A value on the page Activity leaves out only that value, which stays hidden from others                                                                                                                                                                   | Nothing is left out                                                 |
| `switchable`       | Switches that were taken for the socket of a machine, because they measure power in its area or on the machine itself, or anywhere while the machine or the switch has no area. This includes sockets with a light, such as a night light, and groups of switches with such a socket. Their cards have a switch again, which acts without a question, except that a valve always asks before it opens and a switch for watering before it starts, and the room tile counts them while they are on | No switch on the card, and the popup asks first                     |
| `machines`         | Which machine gets its power from a switch: `cooling` (a refrigerator or a freezer), `dishwasher` or `washing_machine`. The card of that switch has no switch then, and its popup asks first. `false`: none, do not ask again. A valve or a switch for watering is never taken for a socket: it closes at once. `switchable` wins over it                                                                                                                                                         | The dashboard asks where the power of a plug looks like one of them |
| `hide`             | Whole topics: `today`, `household`, `security`, `development` (Projects), `technology`, `activity`, `energy`, `environment` or `media`. They have no tile, no page and nothing beside the date; a machine that runs is still under "Active now"                                                                                                                                                                                                                                                   | Every topic that has something to show                              |
| `presence`         | For a person, the entity that tells whether it is at home, see [Who is at home](#who-is-at-home)                                                                                                                                                                                                                                                                                                                                                                                                  | The dashboard decides                                               |
| `names`            | What the pages are called instead: `today`, `household`, `security`, `development` (Projects), `technology` and `activity`, and the sections `energy`, `environment` and `media` of [Good to know](#good-to-know), see [Names of the pages](#names-of-the-pages)                                                                                                                                                                                                                                  | The usual names                                                     |
| `show_to_everyone` | `true`: everybody sees the pages Projects and Technology, see [Projects and Technology](#projects-and-technology)                                                                                                                                                                                                                                                                                                                                                                                 | Only administrators see them                                        |
| `owners`           | Whose a watch, a phone or a scale is: the id of the device, then the person, see [Activity](#activity)                                                                                                                                                                                                                                                                                                                                                                                            | Only what is beyond doubt; else an administrator is asked           |
| `hide_weight`      | `true`: the page Activity has no weight                                                                                                                                                                                                                                                                                                                                                                                                                                                           | The last weight is at the end of the page                           |
| `fields`           | Whether a whole field of life is wanted: `show` or `leave_out`, see [Fields and suggestions](#fields-and-suggestions)                                                                                                                                                                                                                                                                                                                                                                             | What is clear is shown, the rest is suggested                       |
| `sources`          | Where one integration or device belongs: the name of a field, or `leave_out`, see [Fields and suggestions](#fields-and-suggestions)                                                                                                                                                                                                                                                                                                                                                               | The dashboard decides                                               |

What wins, the strongest first:

1. `hide` of the whole dashboard: the entity is gone everywhere, also from "What was found". It still counts for one decision: a switch that may stop a machine stays without a switch on its card when you hide a sensor of the machine or the socket.
2. `topics: hide`: the topic has no tile, card or page.
3. `leave_out`, also over `show`.
4. `show` and `used`, for what was recognised.
5. The points.

### Names of the pages

Every automatic page can have a name of your own, in the settings under [Pages](#pages-in-the-settings) or with `names`. It is used wherever the page is named: on its tile, as its title, in the bar, on "What was found" and in the moment area. An empty field in the settings brings the usual name back. After "Take control" the title of a page and the headings of Household and Security on a shared page are cards that you change yourself, see [there](#after-take-control).

- **A shared page** keeps its usual name until one of its two topics has a name of its own. Then it is called after both, such as "Chores and Security". In the settings its row has a field for each topic. When each topic gets a page of its own later, the names are already there.
- **[Good to know](#good-to-know)** always keeps its own name. The names of `energy`, `environment` and `media` stand above their parts of the page.
- **A page that is not there**, because its topic is hidden or has too little to show, is not in the settings. Its name stays stored and counts again when the page is back. Only [Activity](#activity) has its row before.
- **The home page** has its name in the bar only: `home` under [`bar`](#bar-at-the-bottom).
- "Today" as a day stays as it is, such as in the calendar.

### The page Today

The page shows the calendars and to-do lists that the topic has. It needs no options.

- **Agenda** is what it opens with: seven days from today on. **Month** shows how many events each day has, and those of the day you choose below it. The arrows go back and on, **Today** returns.
- A tap on an event shows when it is, its calendar, place and description. Events can only be read; you change them where you keep your calendar.
- From two calendars on, a button for each switches it off and on. This applies to this page only and until you open it again. To leave a calendar out for good, use `leave_out`.
- The first day of the week is that of your profile in Home Assistant.
- **Waste collection** lists the next day for each kind of waste, if an integration has sensors for it. Those of today and tomorrow also stand beside the date in the header. **Departures** shows the next one of each stop or connection of a public transport service. `leave_out` removes a sensor.

### Projects and Technology

Two pages collect what belongs together, whichever integrations it comes from:

- **Projects:** repositories of a code host and projects of an issue tracker. First what needs you: a failed build, critical tickets and, in one line, the open pull requests. Then a few figures, whose heading says for which time they are, and the projects that were worked on last. Where not all of them tell a number, the figure says what it is for, such as "2 of 3 projects" or the name of a host.
- **Technology:** servers, storage, and the connection to the internet. First what needs you: a fault, a server or a single storage that does not answer, and a storage that is at least 90 % full. What was stopped on purpose is no fault, and while Home Assistant starts, nothing counts as out.

They appear by themselves, after Household and Security and in the bar. Three projects, or projects of two integrations, are enough for a page, and so are three devices of technology or one server with a storage. Where both are small, they share the page "Projects and technology". A router, a phone, a camera or a printer alone is not enough, also when it tells its load or how much data it moved. With less, there is no page, and "What was found" lists them under **Without a page yet**. Lists are short; their last line opens the rest.

The pages only show. Nothing on them switches, starts or stops anything, and the popups they open have no such buttons either, except what you add to them yourself: a project or a server lists its values, and a tap on one shows its history. Where several integrations have projects, each has its own section with its own figures.

At first, only administrators see tile, page and entry in the bar. Show them to everybody with `show_to_everyone: true` or in the settings: under [Pages](#pages-in-the-settings), the row of each of the two has the switch **Show to everybody**. It is one setting and counts for both.

> [!IMPORTANT]
> This is no access control. It only keeps the dashboard of others tidy: every user of Home Assistant can still read the values, in other dashboards and in the details of an entity.

### Good to know

What your home uses and what is around it has one list: prices, meters and solar systems under **Energy**, air, pollen, water levels and warnings under **Environment**, and wishes for films and series under **Media**. It appears by itself for everybody, with one line for each device or service and what counts first. A warning that is active stands above the others under "Needs you".

Energy leaves the list for a page of its own where a meter of the grid is recognised, or where there are three of these: the price, that of the next hour, the carbon intensity, a solar system, a device that measures its own use. What that page does not show, such as the gas of a contract, a battery alone or the load that an inverter tells besides the sun and the grid, stays in the list. A meter is that of the grid only if one of its values names the grid or a tariff. A charger that counts what it took from the grid or the sun is a device, and the phases of a meter belong to it. While there is less than a page needs, "What was found" says how many values are in the list. A dashboard [edited by hand](#after-take-control) that has neither the tile nor the page of Energy keeps these values in the list, except for sockets and lamps that measure themselves, which are in no list unless you add them. While the saved dashboard cannot be read, the list lacks what the page of Energy would show.

From three lines on, the list has a page and an entry in the bar. With fewer, a tap on the tile opens them. Meters also stay in their rooms. Sockets that measure what they use are not listed; add them with `fields: { energy: show }` or `sources`. To take something away, use `hide`, `fields`, `sources` or `leave_out`, or the buttons on "What was found". The page of Energy also leaves out what you left out where the energy page of Home Assistant uses it; without a part, it shows no use, no cost or no sun rather than a wrong number.

### Activity

A small tile shows the steps of today, and its page the rest: distance, floors and active calories, the last seven days, the last night, and at the end the pulse at rest and the weight. It reads watches, phones, scales and sleep trackers of any integration. What a device does not tell is not there, and there are no goals and no judgement.

**Only the person whom the values are about sees them:** tile, page and entry in the bar are missing for everybody else, also for administrators. For that, the dashboard has to know two things:

- **Who you are:** the person in Home Assistant needs its user, under **Settings > People**.
- **Whose the device is:** this is clear where only one person is in Home Assistant, or where a tracker of exactly one person is on the same device, as with a phone. A name that looks alike is no proof. Otherwise "What was found" asks an administrator whose it is. The question names the device and what kinds of values it has, never a value. Until it is answered, nobody sees anything. If you delete the person you chose, the device does not pass to anybody else: it is asked about again. A tracker of a pet that tells pulse and breathing looks like one of a person: leave it out on "What was found", and its values stay hidden from others.

Everything else on such a device is for its owner only as well, such as a calendar with workouts, a list, a picture, a camera or a goal. Visible to everybody stay where it is, its battery and charging state, its connection and faults, danger, and what operates it.

The answer is stored under `owners`:

```yaml
topics:
  owners:
    0123456789abcdef0123456789abcdef: person.ada # a device, by its id in Home Assistant
  hide_weight: true
```

In the settings, the row of the page under [Pages](#pages-in-the-settings) has its name and the switch **Hide the weight**. Every administrator sees this row, without a value and without the name of a device or a person.

What the page says about time:

- **Today** is the day where your home is. Values that are not from today never stand there. With none yet, the page says so and when the device was synchronised last, and shows the day before with its date.
- If a service fails during the day, the steps that were known today stay, with the time of the last one.
- What has had no value since before yesterday is at the end of the page, with the date of the last one. The last seven days stay, with a dash for each day without values.
- A pulse or a weight stays with its date while its sensor is not reachable, such as a scale between two weighings. Only a pulse that has been missing since before yesterday moves to the end.
- A watch and a phone that count the same steps are never added. The watch counts, and the phone only once the watch has fallen silent.
- Where clocks differ from UTC by a part of an hour, as in India or Nepal, the statistics do not know the last minutes before midnight: an earlier day then ends with its last value before them.
- A phone often counts all steps since it was switched on. The page shows what was added on a day, so a new phone has no number on its first day.
- Whether a device starts from zero every day is told by its past. Until that is clear, only the days are shown that are certain, the others have a dash, and for today the page says that it is not known from when the values are. With a watch that is synchronised once each evening, this mostly takes about a week. One that is synchronised only in the morning has no number, because nobody knows what the rest of the day added.
- The last seven days come from the long-term statistics and the history of Home Assistant. Where neither has them, they are missing, and the rest of the page is there.

> [!IMPORTANT]
> This is no access control. The dashboard shows the values to nobody else, but Home Assistant itself does: every user can still read them in other dashboards, in the history and in the details of an entity. On a device that is not one of a person, such as a radar for presence that feels pulse and breathing, a value is kept from others only where the key, class or unit that the integration gives it says that it is about a human body: pulse, breathing rate, values of the blood such as its pressure, temperature of body or skin, body fat and steps. A value whose integration does not say so, such as a plain temperature or percentage, is not recognised and stays visible, whatever its name is. The weight on a kitchen scale or of a cat, the oxygen in an aquarium and the sleep mode of a device stay visible. Whether somebody lies in bed also stays visible as presence in the room, when a sensor of class `occupancy` says so. Hiding an entity or leaving it out never shows others more of its device: without its hidden steps, a phone is still one of a person. An entity that is disabled in Home Assistant is unknown to the dashboard, though. If the rest of a device no longer tells that it is one of a person, name that person under `owners`. An entity that you choose yourself, for a card, a room tile or the moment area, is shown to everybody who sees that card.

### Fields and suggestions

Many sensors belong to no topic, but still say something useful. The dashboard sorts them into seven **fields** of life. It goes by class, unit and the key of the integration, never by names or present values, and one sensor alone is mostly not enough:

| Field         | Recognised by                                                                                                                                                | Without your choice                                                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| `activity`    | Steps. Distance, floors, calories and active minutes only count on the same device                                                                           | Recognised at once                                                                                  |
| `health`      | Two different values such as weight, pulse, sleep or body fat on one device, two about a night, or one beside steps                                          | Recognised at once                                                                                  |
| `technology`  | Two different values such as storage, traffic, load, response time or a fault; one of the first three is needed; or the diagnostics of a server or a storage | Recognised at once                                                                                  |
| `development` | Three different values about repositories, changes, tickets, builds or releases. It is called "Projects" in the dashboard                                    | Recognised at once                                                                                  |
| `energy`      | Three devices that measure power or energy, or one meter for the grid, a solar system, a price or the carbon intensity of electricity                        | Shown if it is the grid, a solar system, a price, the carbon intensity or a service, else suggested |
| `media`       | A player of an online service, or wishes for films and series. Speakers and televisions belong to their rooms                                                | Shown                                                                                               |
| `environment` | Air quality, pollen, UV, the level of a river or warnings, from outside. What measures a room, or also tells the weather, is none                            | Shown if a service tells it, else suggested                                                         |

> [!NOTE]
> `development` and `technology` have [pages](#projects-and-technology), and `activity` and `health` share [Activity](#activity). `energy` has a page of its own once there is enough for it; until then it shares [Good to know](#good-to-know) with `environment` and `media`.

**Suggestions** are questions the dashboard cannot answer itself. An administrator finds them under **Could be useful** on "What was found", and a line on the home view says how many there are: at the end of the main column, below the rooms and the topics. There is one question per field, whatever the number of integrations, and there are at most three at a time; when one is decided, the next moves up. A device that fits no field, such as a pool or a tank, is suggested on its own if it measures something people read in everyday life, for example a fill level, a flow, pH, costs or rain. Its "Show" asks where it belongs. Several such devices of one integration are one question under its name, and the answer also covers those that are added later. If the integration has other things as well, such as sockets, or only carries devices of others, such as MQTT, ESPHome or Zigbee, devices that measure the same are one question ("MQTT · 300 devices"), and the answer is stored for each of them. After "Show", devices of that kind that are added later are therefore a new question. Once you leave a device out, the dashboard does not ask about others of the same integration that measure nothing further, also when they are added later; you can still add them at the end of the page. What you left out is listed in the same way under **Left out**, and **Show** there takes it back for all of them, so that the question comes again. Different integrations take turns, so that one with many kinds of devices does not push out the others.

Nothing is suggested that the dashboard shows already, that has no value at the moment, or whose values are old: 24 hours for activity and health, 7 days for everything else. If the device says when it was last synchronised, that time counts. Home Assistant sets the time of every value anew when it starts, so something old can be suggested again for that long after a restart.

What fits nowhere is only counted at the end of the page, and so is everything that could be a question but is none at the moment. An administrator can put both into a field there with **Add**. Once opened, the list says for the latter which field it speaks of or what it measures, and why it is no question: it has no current value, other questions come first, the dashboard shows it elsewhere already, or you left out a device like it. Where an integration only carries devices of others, such as MQTT, this stands at each device.

Lines about activity and health are shown to administrators and to the person whom they are about, and never have a value. Lines about Projects and Technology are only for those who can open these pages. Whose a device is comes first among the questions.

The buttons store your choice, so you need not write it yourself:

```yaml
topics:
  fields:
    energy: show # or leave_out
    health: leave_out # no pulse, sleep and weight on the page Activity
  sources:
    github: leave_out # an integration
    0123456789abcdef0123456789abcdef: environment # a device, by its id in Home Assistant
    sensor.pool_ph: environment # an entity without a device
```

- **What wins:** `sources` over `fields`, and both over what the dashboard decides. In `sources`, a device wins over its integration.
- A choice about a field also applies to integrations you add later. You are not asked again.
- A device keeps its choice when you rename it or its entities. An entity without a device loses it when its id changes.
- Some integrations, such as MQTT, ESPHome or ZHA, only connect devices of others. There every device is judged on its own. In activity and health this is so for all integrations, because a watch belongs to one person.

### Browsers

Browser Mod makes a device with a media player of every browser that shows the dashboard. Such a browser is left out of the rooms, the devices without a room and "Active now". "What was found" lists it under "Left out", and **Show** brings the whole device back, not only its player. In YAML, `show` with one of its entities, such as the player, does the same:

```yaml
topics:
  show: [media_player.wall_browser]
```

A wall tablet with Fully Kiosk stays, because many people use it as a speaker.

### Who is at home

People are not a topic of their own: the header says who is at home, and Security lists everybody. Both work with `hide: [security]`, and `leave_out` with a `person.*` takes somebody out of both.

For every person, the dashboard looks for something that can tell:

- the person itself in Home Assistant, the trackers assigned to it, and other trackers on the same devices, unless the device is a router with several of them. A tracker that belongs to nobody, such as that of a switch or an access point, never counts
- helpers, such as a group, that combine only these. A template or Bayesian helper does not say what it reads. With the class `presence` and without an area, it belongs to the only person of the home; with several people, "What was found" asks whose it is

What it says counts only while it can be believed. A source is left aside while it is unknown or unavailable, when it changed between home and not home more than 35 times in 7 days, when there are less than 2 days of history, and when it is a position (GPS) that is older than 24 hours. If the rest contradict each other, the person is "Not sure".

What wins, the strongest first: your choice in `presence`, a helper, then the person and its trackers. Your choice counts in spite of many changes or a missing history. While it says nothing or is too old, the person is unsure, and nothing else takes its place.

"What was found" names the source of every person and the reason, such as that the reliable sources agree or how often it changed, with a button for each source and "Automatic". In `presence` you can also name any other entity that is `home` or `not_home`, `on` or `off`. A person without a tracker is always unsure, unless a helper tells more; leave it out if it should not count.

Vehicles and animals with a GPS tracker that is assigned to no person stand below the people, in Security and in the list that a tap on the header's `people` opens. Everybody sees only "At home" or "Away", never a place, and they never count as somebody at home. `leave_out` with the `device_tracker.*` removes one. A tracker that says nothing but its position could be a phone; name it in `topics: show` to have it there.

In a room, `topics` changes only the sockets of machines, with `switchable` and `machines`. A window that you leave out here is still in its room. A machine that you leave out also disappears from "Active now", but its socket still asks before it switches off, because the machine runs as before.

## Lamp and switch

A smart lamp behind a smart switch is two lights in Home Assistant, and the lamp cannot be reached while the switch is off. `light_pairs` makes them one light everywhere on the dashboard, with the id of the switch as the key and the lamp as the value:

```yaml
light_pairs:
  light.wall_switch: light.arc_lamp
  light.hall_switch: false # not one light, do not ask again
```

You need not write it yourself. While the switch is off and the lamp is unavailable, the dashboard asks under **Could be useful** on "What was found" whether the two belong together. It does so where an area has exactly one light that only turns on and off and exactly one lamp that can be dimmed or change its colour, on different devices. With the past of a week it also asks in rooms with more lights, and while they are on: about a lamp that was gone again and again just while one switch was off, and back as soon as it was on. Nothing is connected before an administrator says so. **Lamp and switch** in the settings lists all pairs, connects others and releases them. Releasing stores `false`, so that the question does not come back.

- **One light:** the pair has the name of the lamp and counts once. On and off go to the switch, brightness and colour to the lamp.
- **The switch is off:** the light is off, not unavailable. If you choose a brightness or a colour in the popup, the switch turns on, and the lamp gets the value as soon as it answers, for up to 60 seconds. Turning the light off discards it.
- **The switch is on, but the lamp does not answer:** the light says "On · lamp not reachable" and can still be switched. For the first 60 seconds after turning on it only says "On", because the lamp may still be starting.
- **The lamp was turned off by itself,** for example by voice: the light is off. Turning it on also turns on the lamp.
- **The switch cannot be reached:** the light is unavailable, also if the lamp answers.
- **Popup:** the history and the Home Assistant details are those of the switch. Changes to the popup are stored under the id of the switch; those of the lamp stay and count again once the pair is released.
- **Cards and lists of your own** can name either of the two; both show the pair. A list that names both shows it once. An own value or second line of a room tile says what the light does, and an action `toggle` goes by what is shown, also with a confirmation.
- **The room:** a pair is in one room. A part without an area takes that of the other one.
- **Found out from the past:** where the last seven days show that a lamp only has power while a switch is on, "What was found" asks about the two at once, also with several lights in the room. A switch of the kind `switch`, one that feeds several lamps, and a lamp or switch without a room cannot be asked about as a pair; administrators see them under **Lamps behind a switch**, only for information.
- **Limits:** both must be entities of the kind `light`, not in two different areas, and each can be in one pair only. While one of them is hidden or missing, for example after you renamed it, the pair has no effect and the other one is a light as usual.

## Room suggested

A device without a room in Home Assistant can still show where it is: a sensor that answers on the same walks as those of a room, for example. The dashboard finds that out from the last seven days and keeps it in the browser. Where it is clear and at least three quarters of the motion sensors have an area already, it shows the device in that room; with fewer it only asks, because it is wrong more often then. "What was found" lists it under **Room suggested**, with the reason. Home Assistant does not learn of it by itself. Only administrators see these lines and can answer:

- **Enter in Home Assistant** writes the area into the device registry of Home Assistant, so that it counts everywhere, also outside this dashboard. The dashboard remembers the area under `assumed_rooms`.
- **Not there** makes the dashboard assume no room for the device, and stores `false`.

Where the past of a motion or presence sensor leaves several rooms open, the line asks **Which room is it in?** instead, with the three most likely rooms, **Another room** for all others and **No room**. It does so only while at least three quarters of these sensors have an area, because with fewer the right room is often missing. A press on a room enters it in Home Assistant at once and can be changed or taken back with another answer at any time. **No room** stores `false`; when you open the page the next time the question is under **Left out**, as long as its past still leaves several rooms open.

A device with several parts that can be in different rooms is not shown in a room by itself, but only asked about: one with several lights or switches, such as a relay with two channels, or with several sensors of one kind (motion, presence, contact, light or power), such as an alarm panel with its detectors. The same is true of a device that only goes with such a part, unless that part has an area of its own.

To take an accepted room back, press **Not there** on its line. It stays under **Room suggested** while Home Assistant has exactly that area for the device, and this removes the area from the registry again. When you open the page the next time, the line has its room, **Another room** and **No room** instead. If Home Assistant has no area for the device any more, for example because the connection broke while you changed the room, the line asks for the room again. An area that somebody else has set is never touched. A refused room is under **Left out**, where you can enter it after all. Once the dashboard no longer has a reason for the room, the line offers **Ask again**, which forgets the refusal. A refused machine behind a plug is brought back in the same way.

```yaml
assumed_rooms:
  0123456789abcdef: false # no room is assumed for this device
  fedcba9876543210: hallway # accepted, and entered in Home Assistant
```

Where the dashboard is a file, copy the lines that the page shows: without them it does not know later that it entered the room.

The key is the id of the device, the last part of the address of its page in Home Assistant's settings. An area id alone does not move a device: it only records what the button did. It means nothing once Home Assistant has another area for the device, or none.

## Own pages

A page is written like a view in any other dashboard. It needs a `title` and either `cards` or `sections`. Panels and views with a strategy are not possible, because the bar has no place in them. `path` is optional. It may contain letters, digits, `-` and `_`, must be unique, and cannot be `home`, a number, start with `room-` or be one of the paths of the topics: `topic-today`, `topic-household`, `topic-security`, `topic-home`, `topic-projects`, `topic-technology`, `topic-projects-technology`, `topic-activity`, `topic-unassigned` and `topic-found`. Cards that are not from this project take on the colours, corners and font of the dashboard.

## Bar at the bottom

The bar changes between the pages, from every page and every room. It appears as soon as there is a second page besides the home page, and shows them in this order: the home page, Today, Household and Security, or the shared page of these two, then Projects and Technology, or the shared page of those two, then Activity for the person whom it is about, and last your own pages as they stand in `views`. `order` changes this, also for your own pages. In a room, on devices without a room and on "What was found", the home page is marked, and a tap leads there.

A small number says how much is open, dangerous or needs you on a page. In the colour of a warning it means danger.

```yaml
bar:
  home: Start
  hide: [topic-security]
  order: [energy, topic-today]
```

| Key     | Meaning                                                                                        | Without it      |
| ------- | ---------------------------------------------------------------------------------------------- | --------------- |
| `home`  | What the home page is called in the bar. The name is shown nowhere else                        | "Home"          |
| `hide`  | Paths of pages that the bar leaves out. You still reach them with their address and their tile | All pages       |
| `order` | Paths of the pages that come first, after the home page. The others follow in the order above  | The order above |

The paths of the automatic pages are `topic-today`, `topic-household`, `topic-security` and `topic-home`, the shared page of the last two, then `topic-projects`, `topic-technology` and `topic-projects-technology`, which is theirs, `topic-energy`, `topic-good-to-know` and `topic-activity`. An own page has its `path`. The home page always comes first and cannot be hidden. A path without a page is ignored.

The bar also leaves out a page whose topic is hidden with [`topics: hide`](#topics), a page that `visible` does not show to the user, and own pages with `subview: true`.

### Pages in the settings

In the settings, **Pages** lists every page once, in the order of the bar. The automatic ones are there as soon as your home has enough for them. [Activity](#activity) is there as soon as a device tells about somebody: below the others while it has no page, for example because nobody has said yet whose the device is.

| Page                             | Sort and hide in the bar        | What you can change                                                                 |
| -------------------------------- | ------------------------------- | ----------------------------------------------------------------------------------- |
| The home page                    | No, it is always first          | Its name in the bar                                                                 |
| Today, Household, Security       | Yes                             | Its name                                                                            |
| Projects, Technology             | Yes                             | Its name, and whether everybody sees both                                           |
| Activity                         | Yes, once somebody has the page | Its name, and whether it has the weight                                             |
| A page that two topics share     | Yes                             | A name for each topic; for Projects and Technology also whether everybody sees them |
| An own page                      | Yes                             | Title, icon, address and cards; you can also remove it                              |
| An own page with `subview: true` | No, it is not in the bar        | The same                                                                            |

- The handle sorts, with the mouse, a finger or the arrow keys, and stores `bar: order`. The order of `views` stays as it is. **Default order** removes what is stored.
- The eye hides a page in the bar only. To leave out a whole topic, use [`topics: hide`](#topics).
- After "Take control" the list is shorter, see [there](#after-take-control).

## Popups

| Key             | Meaning                                                    |
| --------------- | ---------------------------------------------------------- |
| `title`, `icon` | Instead of those of the device                             |
| `sections`      | Replaces the automatic content, in this order              |
| `add`           | Own content after the automatic one, but above the history |

Sections that exist already:

| Name       | Shows                                                     |
| ---------- | --------------------------------------------------------- |
| `controls` | The controls of the device                                |
| `members`  | The single lights of a group                              |
| `upkeep`   | The level of every part of the device that wears out      |
| `device`   | "More from this device"                                   |
| `history`  | The history, always last unless `sections` says otherwise |

Without `upkeep` in `sections`, it is hidden only while no part is due. If one is due when the popup opens, it is shown after the controls, so that you find what the line in Household speaks of.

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

Administrators change it with the **gear** beside the title in the header card, as before. It is not there while you edit the dashboard: leave the edit mode first. Without any header card, add one from the card picker.

| Setting                                                                    | After "Take control"                                                                                                                                       |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `style`, `backgrounds`, `accent_color`, `theme_color`, `weather`, `popups` | As before                                                                                                                                                  |
| `topics`                                                                   | Applies to the cards, tiles and pages that are there, to the header, "Active now" and popups. None of them is added for something new.                     |
| `hide_found`                                                               | As before. The switch is missing once you have deleted the page                                                                                            |
| `hints`                                                                    | Applies to the chip in the header card and to the hints card                                                                                               |
| `moment`                                                                   | Applies to the moment card. If the area was off before, there is none: add it from the card picker                                                         |
| `light_pairs`                                                              | As before. A card for the lamp alone is not added when you release a pair                                                                                  |
| `title`                                                                    | Also changes the title of the page with the path `home`                                                                                                    |
| `rooms`: `name`, `icon`, `color`                                           | Name and icon also change on the page with the path `room-<area id>`                                                                                       |
| `hide`                                                                     | Applies to counts, popups and automatic buttons. A list with chosen devices that is already on a page keeps them; remove them there                        |
| `bar`                                                                      | Applies to the bars that are there, without the pages you deleted. A dashboard taken over before it had a bar gets none.                                   |
| `room_order`, `views`, `rooms`: `hide`                                     | Not in the settings, because you arrange rooms and the content of your pages yourself. What is stored stays, and a room hidden before is still not counted |

- **Pages:** the settings list the pages in the bar card that are still on the dashboard, then the other automatic pages that are still there, with their name only. An own page is listed only while the bar card has it, and there you can only sort and hide it; you edit it in Home Assistant. An own page that you add later, or one with `subview: true`, is not listed. A new name is used by tiles, the bar and "What was found", and an empty field brings the usual one back there, or the title that you gave the page in the bar card; only Projects and Technology do without the latter. The title at the top of a page is an ordinary header card that you change yourself, and so are the headings of Household and Security on a page that they share. A topic that you hide loses its tile and what is on its page, and the heading above the tiles goes with the last of them; the heading of a dashboard that was saved with an older version has no `for_topics` and stays. On a dashboard without a bar, or whose bar card has no `pages`, only the automatic pages are listed, each with its name only.
- **What was found:** the page still explains and corrects the selection. The gear leads there as well as the link on the page of a topic, as long as you keep the page. It names only places that are on your dashboard: tiles, and the cards that always show a device of Security or Household. Without a card for today and without `next_event` in a header card, calendars and lists cannot be chosen; without a tile for a topic, the header card says what needs you. As with the gear, there is no choice while you edit the dashboard.
- **Taken over earlier:** a dashboard without the block uses the first copy it finds on a card. The first change creates the block. If the copies differ, all cards then follow the block; the copies stay but no longer count.
- **YAML mode:** Home Assistant cannot save such a dashboard. The settings and "What was found" show the finished block to copy.

## Cards

The dashboard is made of cards that also work one by one: on your [own pages](#own-pages), in any other dashboard, and after "Take control". Every card in the list of cards has a visual editor, apart from the hints card, which has nothing to set, and the moment card, which is set up in the settings of the dashboard. Where you find it depends on the dashboard:

- **On your own pages:** choose **Edit dashboard** in the menu of the dashboard and open the page under **Pages**. Search for "Full House" in the list of cards and pick one, or choose the pencil beside a card that is there already. **Another card** adds a further one. These pages have no edit mode of their own, and the cards of a page made of `sections` can only be changed in the code.
- **In any other dashboard, and after "Take control":** switch to edit mode, choose **Add card** and search for "Full House" under **By card**. **Edit card** changes one that is there already.

The automatic pages offer no editor for their cards. The bar at the bottom and the cards for today, the topics, suggestions, single machines and devices without a room belong to these pages and are not in the list of cards. After "Take control", those can only be changed as code.

Every option is optional, apart from `room` on the room card, `entity`, `entities` and `heading`. Leave a field empty for the automatic result. A list of entities also accepts `{ entity: light.living_group }` instead of the plain id.

A card follows the settings of the dashboard it is on, such as style, rooms and popups. In a dashboard made without this project it uses the defaults. After "Take control" every card carries a copy of the settings in `dashboard`. It only counts when the dashboard has no [`full_house` block](#after-take-control).

**"Customise popup"** appears only on a dashboard with settings of this project, also after "Take control". Elsewhere the change cannot be saved.

### Room card

One room at a glance: name, temperature, whether somebody is there, what is going on, and buttons for its most important devices.

| Option               | Meaning                                                                                                                         | Without it                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `room`               | Area id. Required                                                                                                               | The card asks you to choose a room                  |
| `wide`               | `true`: up to five automatic buttons, and twice as wide in a view of the type sections. Elsewhere the view decides on the width | Normal width, up to three buttons                   |
| `name`, `icon`       | Title and icon                                                                                                                  | Those of the room                                   |
| `color`              | `"r, g, b"` or `[r, g, b]`. Seen in `lamplight`, `rooms` and, while a light is on, `sky`; no effect in `focus` and `theme`      | The colour of the room                              |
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
| `color`        | `"r, g, b"` or `[r, g, b]`. No effect in `focus` and `theme`                                                | The colour of the device                         |
| `hide_control` | `true`: without slider and buttons. The switch stays                                                        | Shown                                            |
| `tap_action`   | What a tap on the card does: `more-info`, `toggle`, `navigate`, `url`, `perform-action`, `assist` or `none` | The popup of the device                          |

A switch that measures power in an area with a machine, such as a washing machine, probably gives that machine its power. It has no switch on its card; its popup asks before it switches off. A `tap_action` you choose yourself runs without a question.

```yaml
type: custom:fh-entity-card
entity: cover.living_curtain
name: Curtain
color: "90, 160, 110"
hide_control: true
```

### Device list card

Several devices as device cards side by side.

| Option      | Meaning                                                                                                  | Without it |
| ----------- | -------------------------------------------------------------------------------------------------------- | ---------- |
| `entities`  | The devices, in this order. Each is an id, or `entity` with `name` and `icon`. Required without `robots` | –          |
| `robots`    | `true`, instead of `entities`: the robots that vacuum, mop or mow, as the topic Household has them       | –          |
| `machines`  | `true`, together with `robots`: in front of them the machines that the topic Household has               | –          |
| `full_name` | `true`: keep the name of the room in the automatic names                                                 | Left out   |

```yaml
type: custom:fh-devices-card
entities:
  - light.kitchen_ceiling
  - entity: switch.coffee
    name: Coffee
    icon: mdi:coffee
full_name: true
```

While the list is empty, the card asks you to choose devices. With `robots: true` it follows [`topics`](#topics) and `hide`, and is empty without a robot, or says so where there is no machine either; the page of Household uses it together with `machines: true`, which the visual editor does not offer. A list with `entities` always shows exactly these devices. Where lights of a group of a room directly follow it in the list, its card says how many.

### Active now card

The media players, thermostats, fans, humidifiers, vacuums and lawn mowers that are running, and machines such as a washing machine while they run or need you.

| Option    | Meaning                                                                                  | Without it             |
| --------- | ---------------------------------------------------------------------------------------- | ---------------------- |
| `areas`   | Area ids: only these rooms                                                               | All rooms              |
| `exclude` | Entities that are never listed                                                           | Nothing left out       |
| `row`     | `true`: one flat row to swipe sideways, always equally high, also when nothing is active | Cards below each other |

```yaml
type: custom:fh-active-card
areas: [wohnzimmer, kuche]
exclude: [media_player.living_speaker]
```

The home view shows the list beside the rooms, and on a phone the row above them. It has both, and the condition `view_columns` under `visibility` shows the one that fits the number of columns. A dashboard on which you took control earlier stays as it is. To have the row there, add the card above the rooms:

```yaml
type: custom:fh-active-card
row: true
visibility:
  - condition: view_columns
    max: 1
```

Give the card in the sidebar and its heading the same condition with `min: 2` instead of `max: 1`, and the sidebar as well, so that no gap is left at the end of the page. With that condition on the sidebar, everything else you add to it is missing on a phone, too.

In the row a device has at most one button: pause or play for a player, pause or resume for a robot vacuum or lawn mower, else its switch. A machine has none; its popup has what it can do.

A machine is listed with the area it is in, and not at all when one of the entities its card reads is in `exclude`.

Of the `areas`, those that no longer exist are passed over. When none of them exists, the card says so.

### Hints

Everything that needs you, the most urgent first: dangers, faults such as a robot that is stuck or a machine that has stopped, maintenance and parts that are due, plants, and low batteries.

A chip under the greeting shows them one after the other, each for 6 seconds or until a long text has run through. A danger stays until its detector says that it is over, also while the detector cannot be reached; the hint then says "Detector not reachable". A tap lists them all, and a tap on a line opens the device. The chip is in every [header card](#header-card) without a room, also on a dashboard after "Take control"; leave it out with `hide_chips: [hints]`.

A page that you open after the detector fell silent knows of the alarm from the history of the last 10 days. Without that history, such as for a detector that the recorder leaves out, it only says that the detector is not reachable. If a detector never comes back, remove or disable it in Home Assistant, or leave it out with [`topics: leave_out`](#topics) or `hide`; then its danger is gone.

The hints are also a card, for your own pages. It has no options of its own:

```yaml
type: custom:fh-hints-card
```

A phone shows three hints and a larger screen five; "and 2 more" opens the rest. Without a hint the card is not there.

A finished machine is no hint, and neither is a device that cannot be reached: the tile of Household says so.

To leave out a hint for good, choose the entity under **Left-out hints** in "Edit dashboard", or write it down:

```yaml
hints:
  leave_out:
    - sensor.remote_battery # its low battery
    - sensor.robot_filter # this part; other parts of the device still count
    - plant.palm # what the plant lacks
    - binary_sensor.washer_maintenance_due # this maintenance
```

It is the entity that tells the problem. This changes only the chip and the card: the page of Household still lists everything, and nothing says "All good" because of it. Dangers cannot be left out here. To drop a detector altogether, use [`topics: leave_out`](#topics) or `hide`.

A dashboard with the chip or the card does not repeat its hints: the header has no chips `problems` and `batteries`, and the tiles say only what is not in the list. Danger is also on the tile of Security.

### Moment card

The [moment area](#moment) as a card, for a dashboard [after "Take control"](#after-take-control) or your own pages:

```yaml
type: custom:fh-moment-card
```

It has no editor. What it shows is in the settings of the dashboard, behind the gear, and it takes no space while the area is switched off there.

### Header card

Without a room: a greeting, the date and what matters in the home. With a room: its name and climate.

| Option       | Meaning                                                                               | Without it                     |
| ------------ | ------------------------------------------------------------------------------------- | ------------------------------ |
| `room`       | Area id                                                                               | The header of the whole home   |
| `title`      | Instead of the greeting or the name of the room                                       | Greeting or name of the room   |
| `hide_date`  | `true`: no date. A room has none anyway                                               | Shown                          |
| `next_event` | `true`: the next event beside the date, which is short then                           | Only the date                  |
| `hide_chips` | List of the chips below the title, and of the button for light and dark, to leave out | All that have something to say |

- Without a room: `weather`, `hints`, `problems`, `lights`, `openings`, `device`, `batteries`, `all_good`, `people`
- With a room: `temperature`, `humidity`, `presence`
- In every header: `dark_mode`, the round button for light and dark

`next_event` shows one event of the next seven days, such as "Tomorrow 15:00 Dentist". Without one it says how many tasks are open, and nothing when there are none. A tap opens the page Today; on a dashboard without that page the line is only text. It takes the calendars and lists that the topic [Today](#topics) has, so `topics: hide: [today]` empties it. The home view that builds itself has this option already. On a dashboard that still has the card for today above the rooms after "Take control", you switch it on in the editor of the header card, and may then remove the card `fh-today-card`. It has no effect with `hide_date` and for a room.

`hints` shows the [hints](#hints) one after the other and stays with "No hints at the moment" when there are none. It is missing where nothing in your home can tell a hint. `problems` and `batteries` appear only on a dashboard that has neither this chip nor the hints card.

`device` stands for devices that need you or cannot be reached, and for an alarm system that is about to go off, where no tile of a topic on the dashboard says so. A tap lists them. The home view of this project has such a tile as soon as there is more than one device to watch; a dashboard made without this project has none.

`openings` counts windows, doors, locks that are not locked, and covers of the class `garage`, `gate`, `door` or `window`, such as a motorised skylight. Blinds, shutters, curtains, awnings and shades do not count. Where a lock or such a cover can be operated from the dashboard, the chip stays with "0 open", so that nothing moves when you unlock a door. While all is good, "All good" takes its place; while one of them cannot be reached, it says that, unless the chip `device` already says it of all of them.

`people` says who is at home, such as "Ada at home", "2 at home" or "1 at home · 1 unsure", and does nothing when you tap it, unless there are vehicles or animals with a tracker; then it opens the list. It appears once the sources were checked, a moment after the first card, and is missing while nothing is sure. See [Who is at home](#who-is-at-home).

Two round buttons stand beside the title of every header. The gear opens the settings of the dashboard. Only administrators see it, only on a dashboard with settings of this project, and not while cards are edited. The other one, `dark_mode`, is for everybody: a tap switches between light and dark, for your user and in all of Home Assistant; your theme and its colours stay. To let the mode follow your device again, choose "Auto" for the theme in your Home Assistant user profile. It is missing when the chosen theme does not have both modes. On a dashboard taken over with an earlier version, the headers of the topic pages name `dark_mode` in `hide_chips`; remove it there to get the button.

"All good" counts hidden warnings as well: while there is a problem, an open window or door, a low battery or a device that needs you or cannot be reached, it does not appear. That includes contacts without an area or in a hidden room, and all of Security while that topic is hidden. What you left out or hid yourself does not count.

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

Hold a button of a room tile for half a second to open its popup, also where a tap switches or does nothing. A right click does the same.

The automatic buttons are one per kind of thing, such as light, media or cover, and more of a kind if space is left.

A room with a presence sensor shows with its icon whether somebody is there: on a filled disc for occupied, plain for empty, in a dashed circle for not reachable. Several sensors count as one. This is no button, and it is there only with automatic buttons: with `buttons` or `hide_buttons` it is missing. To see the presence among your own buttons, add the sensor to `buttons`; "Use automatic selection as a start" in the editor does so.

While somebody is there and no light is on, the whole tile also has a soft tint and a fine ring, with own or hidden buttons too. With a light on, it looks like every lit room. A sensor that is not reachable highlights nothing.

`tap_action` is written as in other Home Assistant cards. `more-info` opens the popup of this dashboard; on the room tile it lists the devices of the room. Home Assistant runs the other actions, with its own confirmation and error messages.

## Robot vacuums

The popup knows the vacuums of Dreame (community integration), Roborock, Ecovacs, Xiaomi and Roomba, and shows only what matters out of their many entities. Other vacuums get the basic controls.

To clean single rooms, assign the rooms of the vacuum to your areas once, in the settings of the vacuum in Home Assistant. The buttons then appear by themselves, if the integration supports it.

## Air purifiers

The popup knows the air purifiers of the integration Xiaomi Miio (`xiaomi_miio`), including Airfresh, as well as others that use the same keys (such as IKEA `tradfri`). "Upkeep" shows how long the filters last, with a button to reset them where the device offers one. "More from this device" shows only PM2.5, PM10, temperature, humidity and CO2, as far as the device measures them. Speed and preset are among the controls, as with every fan.

If no filter or no reading is recognised, "More from this device" lists what the device offers, as for any other fan.

## What counts as a room

An area appears as a room when it has a light, thermostat, cover, presence sensor or contact. A meter, an air sensor or a button alone makes no room, and is not shown then: give it the area of a room. Hidden, configuration and diagnostic entities are left out. If something is missing, check first that it is assigned to an area.
