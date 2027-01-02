<div align="center">

# 🏠 Full House Dashboard

**A Home Assistant dashboard that builds itself from your rooms and devices.**

<code>areas and devices</code> &nbsp;→&nbsp; <code>finished dashboard</code> &nbsp;→&nbsp; <code>your changes on top</code>

[![License](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE)
[![TypeScript](https://img.shields.io/badge/typescript-lit-3776ab?style=flat-square&logo=typescript&logoColor=white)](https://lit.dev/)
[![Home Assistant](https://img.shields.io/badge/home%20assistant-2026.11%2B-0ea5e9?style=flat-square&logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)
[![Marketplace](https://img.shields.io/badge/marketplace-custom-8b5cf6?style=flat-square)](https://www.home-assistant.io/integrations/marketplace/)

<br>

<img src="docs/images/overview.png" alt="Home view with weather, rooms and the devices that are on" width="900">

</div>

---

## 🎯 What it is

Add the dashboard and it is ready: a home view, a view for every room, a page for what concerns the whole home, and a popup for every device. It takes the areas, devices and entities you already have, chooses what matters, and new devices appear on their own.

- 🪄 **No configuration needed**, and no other community cards
- 🔎 **It finds what matters**: machines, windows, locks, detectors, calendars and to-do lists, and says why
- ⏰ **The right thing at the right time**: an area that changes with the time of day, the date or your calendars, if you want it ([how](docs/configuration.md#moment))
- 💡 **One design for all popups**: lights, heating, covers, media, fans, locks, vacuums
- 🧩 **Your own content in any popup**: text, entities or any card
- 🃏 **Cards for your own dashboards**: rooms, devices and more, with visual editors
- 🛠 **Changed in the UI**, so YAML is optional
- 🌓 **Light and dark**, in five styles, three of which follow the time of day
- 🌎 **17 languages**, following your Home Assistant language ([which ones](#-languages))

<div align="center">
<img src="docs/images/popup-light.png" alt="Popup of a group of lights" width="24%">
<img src="docs/images/popup-heating.png" alt="Popup of a thermostat" width="24%">
<img src="docs/images/room.png" alt="View of a room in dark" width="24%">
<img src="docs/images/popup-vacuum.png" alt="Popup of a robot vacuum in dark" width="24%">
<br>
<sub>An invented home.</sub>
</div>

---

## 📥 Installation

You need Home Assistant 2026.11 or newer, an administrator account there, and a free GitHub account. Home Assistant asks for the latter because this dashboard is not in the catalogue of its [Marketplace](https://www.home-assistant.io/integrations/marketplace/) (formerly HACS). Without one, use the [manual installation](#manual-installation).

1. Open this repository in the Marketplace of your Home Assistant, in one of two ways. If a warning about community content appears, accept it.
   - **With the button:**

     [![Open this repository in your Home Assistant](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=JtheGunner&repository=ha-full-house-dashboard&category=plugin)

     Confirm with **Add**, and the page of the repository opens. If you are asked to connect GitHub first: Home Assistant shows a code, which you enter on GitHub. Then select the button again and confirm with **Add**.

   - **By hand:** go to _Settings_ → _Marketplace_ → _Add from link_, enter `https://github.com/JtheGunner/ha-full-house-dashboard` and choose **Add**. If you are asked to connect GitHub, enter the code that Home Assistant shows on GitHub. If you are asked for the type, choose **Dashboard** and then **Add** again. The dialog closes: open _Browse_, search for **Full House Dashboard** and open it.

2. Choose **Install**, and **Install** once more in the dialog. Then reload the browser.
3. Go to _Settings_ → _Dashboards_ → _Add dashboard_, choose **Full House Dashboard** and then **Create**. The dashboard is now in the sidebar, under the title from that dialog.

> [!NOTE]
> **Full House Dashboard** is not in the list? Reload the browser once more. If that does not help, restart Home Assistant: on a new installation it only finds files for dashboards after a restart.

### Manual installation

1. Download [`ha-full-house-dashboard.js`](https://github.com/JtheGunner/ha-full-house-dashboard/releases/latest/download/ha-full-house-dashboard.js) and copy it into the folder `www` beside your `configuration.yaml`, for example with the app _Samba share_. Create the folder if it is missing.
2. If the folder is new, or Home Assistant has not been restarted since it was made, restart it: _Settings_ → menu at the top right → _Restart Home Assistant_.
3. Go to _Settings_ → _Dashboards_, open the menu at the top right and choose _Resources_ → _Add resource_. Enter the URL `/local/ha-full-house-dashboard.js`, choose **JavaScript module** and then **Create**.
4. Reload the browser and go on with step 3 above.

To update, replace the file and change the end of the URL of the resource, for example to `/local/ha-full-house-dashboard.js?v=2`. Otherwise browsers keep the old file for up to a month.

> [!TIP]
> The dashboard follows your areas. Lights, thermostats, covers, media players, fans, locks and vacuums without one are still shown, but apart from the rooms, so assign your devices to areas.

---

## 🔎 What it finds by itself

Next to the rooms, the home view shows what concerns the whole home. Each topic has a page of its own and appears only when there is something for it.

|     | Topic            | What it shows                                                                                                                           |
| --- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 📅  | **Today**        | The next event beside the date, a calendar with agenda and month, and your to-do lists, where you can tick tasks off                    |
| 🧺  | **Household**    | Washing machines, dryers and other machines with the time that is left, robots, plants, and filters, brushes or ink that run out        |
| 🛡️  | **Security**     | Windows, doors, locks, alarm systems, detectors for smoke, water and gas, and who is at home                                            |
| 🌿  | **Projects**     | Failed builds, critical tickets, open pull requests and the projects you worked on last, from a code host and an issue tracker together |
| 🖥️  | **Technology**   | Servers, storage that is nearly full, and the speed of your connection                                                                  |
| ⚡  | **Energy**       | What comes from the grid and the sun now, the price of electricity, the last seven days and what uses most, for everybody               |
| 💡  | **Good to know** | Single prices and meters, the air outside, warnings and wishes for films, for everybody                                                 |
| 🚶  | **Activity**     | Your steps today, the last seven days, your sleep, pulse and weight, from a watch, a phone or a scale. Only you see them                |

The dashboard looks at what a device can do, never at its name, so it works in every language. Under **What was found**, at the end of each of these pages, it gives the reason for every decision. One tap corrects it. [How it decides](docs/configuration.md#topics)

Projects and Technology are for administrators until you show them to everybody. [Projects and Technology](docs/configuration.md#projects-and-technology). Activity is there only for the person whom the values are about: [Activity](docs/configuration.md#activity).

Energy has its page where a meter of the grid is recognised or there are three values such as a price, a solar system or a device that measures. With less, it stands under "Good to know". [Energy and Good to know](docs/configuration.md#good-to-know)

The dashboard also recognises sensors about energy, media and the environment. Where it cannot know whether you want them, it asks on the same page, with at most three questions at a time. [Fields and suggestions](docs/configuration.md#fields-and-suggestions)

> [!NOTE]
> The socket of a washing machine gets no switch on its card, because one tap would stop the program. Its popup asks before it switches off.

---

## 🛠 Make it yours

|     | Where                                                                                          | What you can change                                                                                                                                                                                       |
| --- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🏠  | The gear beside the title of every page, or **Edit dashboard** in the menu                     | Title, weather, style, backgrounds and colours, rooms, moment area, lamps with a switch, hidden devices, left-out hints, all pages with their names and their order in the bar, names and icons of popups |
| 🔎  | **What was found**, at the end of the page of a topic and of the settings                      | What the topics show, suggestions, such as a lamp and its switch as one light, rooms for devices without one, machines behind smart plugs, and which sockets have a switch                                |
| ⚙️  | The same gear after "Take control"                                                             | Title, weather, style, backgrounds and colours, look of the rooms, moment area, lamps with a switch, hidden devices, left-out hints, names of the automatic pages, the bar, names and icons of popups     |
| 💬  | **Customise popup**, at the end of every device popup                                          | What a popup shows, for one device or for all of its kind                                                                                                                                                 |
| 🃏  | Your own pages under **Edit dashboard**; **Add card** and **Edit card** in any other dashboard | Single cards: what they show and what a tap does, see [cards](docs/configuration.md#cards)                                                                                                                |
| 📝  | YAML                                                                                           | All of the above, see [all options](docs/configuration.md)                                                                                                                                                |

> [!WARNING]
> "Take control" in Home Assistant turns the dashboard into a fixed copy that you arrange yourself. New rooms, devices and topics then no longer appear on their own, and updates no longer reach its layout. Style, rooms, topics and popups can still be changed in one place: with the gear beside the title, on **What was found** and with **Customise popup**. See [after "Take control"](docs/configuration.md#after-take-control).

---

## 🎨 Styles

Choose one under **Style and background** in the settings (the gear beside the title, or **Edit dashboard**). Except in `focus` and `theme`, the background follows the sun: morning, day, evening and night.

|     | Style                    | What it looks like                                                   |
| --- | ------------------------ | -------------------------------------------------------------------- |
| 💡  | `lamplight`, the default | Rooms glow in the light of their lamps, as in the picture at the top |
| 🏠  | `rooms`                  | Every room has a colour of its own                                   |
| 🌄  | `sky`                    | Everything floats in front of the sky of the hour                    |
| ⚪  | `focus`                  | Plain: one colour of your choice for whatever is on                  |
| 🎨  | `theme`                  | Like `focus`, in the colours of your Home Assistant theme            |

Each style can also have a background of your own: a colour, a gradient or a picture, for the whole day or only for its morning, day, evening or night, and text stays legible in front of it.

🖼️ Open the gear beside the title and open **Style and background**, or see [own backgrounds](docs/configuration.md#own-backgrounds) for YAML.

<div align="center">
<img src="docs/images/style-rooms.png" alt="The home view in the style rooms" width="32%">
<img src="docs/images/style-sky.png" alt="The home view in the style sky, in dark" width="32%">
<img src="docs/images/style-focus.png" alt="The home view in the style focus" width="32%">
</div>

---

## 🤖 Robot vacuums

A vacuum often brings hundreds of entities. For Dreame, Roborock, Ecovacs, Xiaomi and Roomba the popup knows which of them matter: warnings, single rooms, cleaning settings, the station, and when brushes and filters are due. [What single rooms need](docs/configuration.md#robot-vacuums)

> [!NOTE]
> This was built from the source code of the integrations and has not been tried on a vacuum of each make. If something is missing on yours, please open an issue.

---

## 🌬️ Air purifiers

For Xiaomi air purifiers, including Airfresh, the popup shows how long the filters last, fine dust, temperature, humidity and CO2, and leaves out technical values. [What is recognised](docs/configuration.md#air-purifiers)

---

## 🌎 Languages

The dashboard speaks the language of your Home Assistant profile: Chinese (Simplified), Czech, Danish, Dutch, English, French, German, Hungarian, Italian, Norwegian (Bokmål), Polish, Portuguese, Portuguese (Brazil), Russian, Spanish, Swedish and Ukrainian. In any other language it is in English.

All but English and German are translated by machine. If something reads wrong in your language, please open an issue or a pull request: every language is one file in [`src/core/locales/`](src/core/locales).

---

## 🤝 Contributing

Issues and pull requests are welcome. To run the project locally:

```bash
npm install
npm run format:check && npm run lint && npm run typecheck && npm test
npm run build   # writes dist/ha-full-house-dashboard.js
```

`npm run test:e2e` checks the dashboard in a browser against a real Home Assistant; the [project brief](docs/project-brief.md#browser-tests) says what it needs.

Commit the rebuilt `dist/` together with your change. The [project brief](docs/project-brief.md) explains the decisions and how to start a local Home Assistant with an invented home; [DESIGN.md](DESIGN.md) describes how everything looks. Please never include names, ids or screenshots of a real home.

---

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md).

---

## 📜 License

MIT, see [LICENSE](LICENSE). The fonts and Lit inside the built file have their own licences, see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

---

<div align="center"><sub>Every room, every device, one look.</sub></div>
