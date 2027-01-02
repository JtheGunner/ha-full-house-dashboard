import { describe, expect, it } from "vitest";
import { DOUBTS, phone, scale, watch } from "../../../test/activity";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import {
  adminOf,
  AREAS,
  buttons,
  configOf,
  deviceNamed,
  linesOf,
  NO_CARDS,
  page,
  type Page,
  pageOf,
  press,
  written,
} from "../../../test/found";
import { HOMES } from "../../../test/homes";
import { browser, machine, many, reading, single, socket } from "../../../test/homes/parts";
import { device, repository, speedTest, trackerProject } from "../../../test/homes/topic-pages";
import { checksWith, person, template, tracker } from "../../../test/presence";
import type { TopicsConfig } from "../config";
import type { HomeAssistant } from "../types";
import { placedByHand } from "./by-hand";
import { changedText, choicesOf, stateOf } from "./choices";
import { leaveAllOut } from "./field-choices";
import { foundIn } from "./lines";
import { addableIn, restOf } from "./rest";

const NAMES: Record<string, string> = {
  "component.mystery_air.title": "Air network",
  "component.mystery_pollen.title": "Pollen count",
  "component.mystery_server.title": "Server farm",
  "component.mystery_meters.title": "Flat meters",
  "component.mqtt.title": "MQTT",
};
const sensor = (device: string, key: string, rest: Partial<FixtureEntity> = {}): FixtureEntity => ({
  id: `sensor.${device}_${key}`,
  device,
  key,
  platform: `mystery_${device}`,
  ...rest,
});
const classed = (device: string, ...classes: string[]): FixtureEntity[] =>
  classes.map((name) => sensor(device, name, { attributes: { device_class: name } }));

const WATCH = deviceNamed("Watch", [sensor("watch", "steps"), sensor("watch", "heart_rate")]);
const SCALE = deviceNamed("Scale", [sensor("scale", "body_fat"), sensor("scale", "sleep")]);
const PEOPLE = [person("ada", "home"), person("ben", "home")];
const AIR = ["pollen", "uv_index", "carbon_intensity"].flatMap((key) =>
  many(2, (index) => ({
    ...sensor("air", key),
    id: `sensor.station_${index}_${key}`,
    device: `station_${index}`,
  })),
);
const POLLEN = ["pollen_birch", "pollen_grass"].map((key) => sensor("pollen", key));
const SERVER = [
  sensor("server", "disk_free", { attributes: { device_class: "data_size" } }),
  sensor("server", "cpu_load", { attributes: { unit_of_measurement: "%" } }),
];
const POOL = deviceNamed("Pool", classed("pool", "ph", "volume_flow_rate"));
const TANK = deviceNamed("Tank", classed("tank", "volume_storage"));
const BROWSER = deviceNamed("Wall browser", browser());

const homeOf = (entities: FixtureEntity[], language = "en"): HomeAssistant => ({
  ...fixtureHass(AREAS, entities, language),
  localize: (key: string) => NAMES[key] ?? "",
});
const at = (entities: FixtureEntity[], topics?: TopicsConfig) =>
  pageOf(adminOf(homeOf(entities)), configOf(topics));
const admins = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
  written(at(entities, topics));
const others = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
  written(pageOf(homeOf(entities), configOf(topics)));

describe("the lines of fields", () => {
  it("suggest a field with its integrations and how much there is", () => {
    expect(admins([...AIR, ...POLLEN])).toEqual([
      "suggested: Environment · Air network, Pollen count | 2 integrations, 3 devices or projects [show, leave_out]",
    ]);
  });

  it("suggest what fits no field with what it measures", () => {
    expect(admins([...POOL, ...TANK])).toEqual([
      "suggested: Pool | Measures pH and flow, fits no topic [show, leave_out]",
      "suggested: Tank | Measures fill level, fits no topic [show, leave_out]",
    ]);
  });

  it("list each source of a clear field without a question", () => {
    const lines = admins([...WATCH, ...SERVER]);
    expect(lines.filter((line) => line.startsWith("shown"))).toEqual([
      "shown: Server farm | Technology · Recognised by its values [leave_out]",
    ]);
    // The page of technology is not for everybody, so nobody else is told of it, nor of a watch.
    expect(others([...WATCH, ...SERVER])).toEqual([]);
    expect(others([...WATCH, ...SERVER], { show_to_everyone: true })).toHaveLength(1);
  });

  describe("of energy", () => {
    const placed = ({ lines }: Page): string[] =>
      lines.filter(({ group }) => group === "shown").map(({ place, text }) => `${place}: ${text}`);
    const service = (key: string, unit: string): FixtureEntity =>
      sensor("rates", key, { service: true, attributes: { unit_of_measurement: unit } });
    const PRICE = service("current_price", "€/kWh");
    const CARBON = service("carbon_intensity", "gCO2eq/kWh");
    const METER = sensor("grid", "grid_power", {
      attributes: { device_class: "power", unit_of_measurement: "W" },
    });
    const SOCKETS = many(3, (index) => reading("power", `meter_${index}`));

    it("name its page, and never say that one is missing", () => {
      const at = page([METER, PRICE, CARBON, ...SOCKETS]);
      expect(new Set(placed(at))).toEqual(new Set(["energy: Energy · Recognised by its values"]));
      expect(placed(at).length).toBeGreaterThan(1);
    });

    it("say how much a page needs while there is less", () => {
      expect(placed(page([PRICE]))).toEqual([
        "good_to_know: Energy · One value, under Good to know. Three are enough for a page",
      ]);
      expect(placed(page([PRICE, CARBON]))).toEqual([
        "good_to_know: Energy · Two values, under Good to know. Three are enough for a page",
      ]);
    });

    const plug = (name: string): FixtureEntity[] => [
      sensor(name, "power", {
        attributes: { device_class: "power", unit_of_measurement: "W" },
      }),
      { ...single("switch", name), device: name, platform: `mystery_${name}` },
    ];

    it("count only what is listed, and never say that a socket is", () => {
      expect(placed(page([PRICE, ...plug("kettle")])).sort()).toEqual([
        "fields: Energy · Too little for a page. Three values are enough",
        "good_to_know: Energy · One value, under Good to know. Three are enough for a page",
      ]);
      const two = page([PRICE, ...plug("kettle"), ...plug("lamp")]);
      expect(placed(two)).toEqual(Array(3).fill("energy: Energy · Recognised by its values"));
    });

    it("count a socket that the user put into the list", () => {
      const topics: TopicsConfig = { sources: { kettle: "energy" } };
      expect(placed(pageOf(homeOf([PRICE, ...plug("kettle")]), configOf(topics)))).toEqual(
        Array(2).fill(
          "good_to_know: Energy · Two values, under Good to know. Three are enough for a page",
        ),
      );
    });

    it("say nothing of a page for what would not count there", () => {
      const gas = sensor("contract", "gas", {
        service: true,
        attributes: { device_class: "gas", unit_of_measurement: "m³" },
      });
      expect(placed(page([gas, PRICE]))).toEqual([
        "good_to_know: Energy · Recognised by its values",
        "good_to_know: Energy · One value, under Good to know. Three are enough for a page",
      ]);
    });

    it("ask about three sockets, in place of saying so", () => {
      const at = pageOf(adminOf(homeOf(SOCKETS)));
      expect(at.lines.map(({ key }) => key)).toEqual(["field energy"]);
      expect(at.lines[0]!.text).not.toContain("Three are enough");
    });

    it("stay under what is good to know where a dashboard edited by hand has only that", () => {
      const { hass, config, discovery } = page([METER, PRICE, ...plug("kettle")]);
      const on = (...topics: string[]): string[] => {
        const byHand = placedByHand(discovery, { ...NO_CARDS, fieldTopics: new Set(topics) });
        return placed({
          hass,
          config,
          discovery,
          lines: foundIn(hass, config, byHand, checksWith()),
        });
      };
      const text = "Energy · Recognised by its values";
      // The list has no sockets.
      const without = "fields: Energy · Now included, without its own tile";
      expect(on("good_to_know").sort()).toEqual([
        without,
        ...[`good_to_know: ${text}`, `good_to_know: ${text}`],
      ]);
      expect(new Set(on("good_to_know", "energy"))).toEqual(new Set([`energy: ${text}`]));
    });
  });

  describe("of Projects and Technology", () => {
    const SPEED = speedTest();
    const CODE = many(3, (index) => repository(`repo_${index}`));
    const placed = (entities: FixtureEntity[], topics?: TopicsConfig): string[] =>
      at(entities, topics).lines.map(({ place, text }) => `${place}: ${text}`);

    it("tell others nothing about pages that only administrators can open", () => {
      const seen = (topics?: TopicsConfig): string[] =>
        pageOf(homeOf([...CODE, ...SPEED, ...SERVER]), configOf(topics)).lines.map(
          ({ name }) => name,
        );
      const hidden: TopicsConfig = { hide: ["development", "technology"] };
      const left: TopicsConfig = {
        fields: { development: "leave_out", technology: "leave_out" },
      };
      for (const topics of [undefined, hidden, left]) {
        expect(seen(topics)).toEqual([]);
        expect(seen({ ...topics, show_to_everyone: true })).not.toEqual([]);
        expect(at([...CODE, ...SPEED, ...SERVER], topics).lines).not.toEqual([]);
      }
    });

    describe("for somebody who cannot open these pages", () => {
      const ALL = [...CODE, ...SPEED, ...SERVER, ...POOL];
      const SOURCES: TopicsConfig = {
        sources: {
          mystery_server: "leave_out",
          mystery_code: "leave_out",
          mystery_pool: "leave_out",
        },
      };
      const seen = (topics: TopicsConfig, hass = homeOf(ALL)): string[] =>
        pageOf(hass, configOf(topics)).lines.map(({ name }) => name);
      const counted = (topics?: TopicsConfig): string[] => {
        const { hass, discovery, config } = pageOf(homeOf(ALL), configOf(topics));
        return (
          restOf(hass, discovery, undefined, undefined, config)?.sources.map(({ id }) => id) ?? []
        );
      };

      it("are missing where a single source of them was left out, and others are not", () => {
        expect(seen(SOURCES)).toEqual(["mystery_pool"]);
        expect(seen({ ...SOURCES, show_to_everyone: true })).toHaveLength(4);
        expect(seen(SOURCES, adminOf(homeOf(ALL)))).toHaveLength(4);
      });

      it("are missing where a single device of them was left out", () => {
        const topics: TopicsConfig = { sources: { server: "leave_out", repo_1: "leave_out" } };
        expect(seen(topics)).toEqual([]);
        const open = seen({ ...topics, show_to_everyone: true });
        expect(
          open.filter((name) => ["sensor.server_disk_free", "repo_1"].includes(name)),
        ).toHaveLength(2);
      });

      it("are missing where a router was left out, but not what is good to know for all", () => {
        const router = device("gate", "mystery_gate", [
          ["wan_status", "on", { device_class: "connectivity" }, "binary_sensor"],
        ]);
        const hass = homeOf([...ALL, ...router, ...POLLEN]);
        const sources = { mystery_gate: "leave_out", mystery_pollen: "leave_out" } as const;
        const open = seen({ sources, show_to_everyone: true }, hass);
        expect(open.filter((name) => /gate|Pollen/.test(name))).toHaveLength(2);
        const closed = seen({ sources }, hass);
        expect(closed.filter((name) => /gate|Pollen/.test(name))).toEqual(
          open.filter((name) => name.includes("Pollen")),
        );
      });

      it("are missing where there is too little for a page", () => {
        const hass = homeOf(SPEED);
        expect(seen({}, hass)).toEqual([]);
        expect(seen({ show_to_everyone: true }, hass)).toEqual(["speedtestdotnet"]);
      });

      it("are missing where the user wanted to see one of their values", () => {
        const topics: TopicsConfig = { show: ["sensor.server_cpu_load"] };
        expect(seen(topics)).toEqual([]);
        expect(seen({ ...topics, show_to_everyone: true })).toContain("sensor.server_cpu_load");
      });

      it("are missing in what is only counted", () => {
        const left: TopicsConfig = { fields: { technology: "leave_out" } };
        for (const topics of [undefined, SOURCES, left])
          expect(counted(topics).filter((id) => /server|code/.test(id))).toEqual([]);
        expect(counted({ ...SOURCES, show_to_everyone: true })).toEqual(
          expect.arrayContaining(["mystery_server", "mystery_code"]),
        );
        expect(counted(SOURCES)).toContain("mystery_pool");
      });
    });

    it("are on their page, and say how they came there", () => {
      expect(placed([...CODE, ...SERVER])).toEqual([
        "projects: Projects · Recognised by its values",
        "technology: Technology · Recognised by its values",
      ]);
      expect(placed(CODE, { fields: { development: "show" } })).toEqual([
        "projects: Projects · Chosen by you",
      ]);
    });

    it("are together on a shared page, with the name of each", () => {
      const both = [...CODE.slice(0, 10), ...SPEED, ...trackerProject("plan")];
      const names = { development: "Work" };
      expect(placed([...repository("a"), ...repository("b"), ...SPEED], { names })).toEqual([
        "projects_technology: Technology · Recognised by its values",
        "projects_technology: Work · Recognised by its values",
      ]);
      expect(placed(both)).toContain(
        "fields: Technology · Recognised, but too little for a page so far",
      );
    });

    it("are one line when the topic is hidden", () => {
      const { lines } = at([...CODE, ...SERVER], { hide: ["development"] });
      expect(lines.map(({ group, name }) => `${group} ${name}`)).toEqual([
        "shown Server farm",
        "left_out Projects",
      ]);
    });
  });

  it("list each source of an accepted field", () => {
    const topics: TopicsConfig = { fields: { environment: "show" }, sources: { pool: "energy" } };
    expect(others([...AIR, ...POLLEN, ...POOL], topics)).toEqual([
      "shown: Pool | Energy · Chosen by you [leave_out]",
      "shown: Air network | Environment · Chosen by you [leave_out]",
      "shown: Pollen count | Environment · Chosen by you [leave_out]",
    ]);
  });

  it("keep what was left out, with the way back", () => {
    const topics: TopicsConfig = {
      fields: { environment: "leave_out" },
      sources: { pool: "leave_out" },
    };
    expect(others([...AIR, ...POOL], topics)).toEqual([
      "left_out: Environment · Air network | Left out by you [show]",
      "left_out: Pool | Left out by you [show]",
    ]);
  });

  it("list a browser as left out, and once it is shown with the way back", () => {
    const browserPage = page(BROWSER);
    expect(written(browserPage)).toEqual([
      "left_out: Wall browser | A browser that shows the dashboard [show]",
    ]);
    const shown = press(browserPage, "Wall browser", "show");
    expect(shown.config.topics).toEqual({ show: ["media_player.browser"] });
    const line = "shown: Wall browser | A browser that shows the dashboard · Chosen by you";
    expect(written(shown)).toEqual([`${line} [leave_out]`]);
    const both = page(BROWSER, { show: ["light.browser", "media_player.browser"] });
    expect(written(both)).toEqual([`${line} [leave_out]`]);
    for (const start of [shown, both, page(BROWSER, { show: ["light.browser"] })]) {
      const back = press(start, "Wall browser", "leave_out");
      expect(back.config.topics).not.toHaveProperty("show");
      expect(written(back)).toEqual(written(browserPage));
      // The line of before says the same.
      expect(buttons({ ...back, lines: start.lines }, start.lines[0]!)).toEqual(["show"]);
    }
    expect(linesOf(BROWSER, { show: ["light.browser"] }).join()).toContain("Wall browser");
  });

  it("have none for an open field that is not suggested", () => {
    const old = SCALE.map((entity) => ({ ...entity, updated: "2020-01-01T00:00:00Z" }));
    expect(admins(old)).toEqual([]);
    expect(others(AIR)).toEqual([]);
    const { hass, discovery } = at(old);
    expect(restOf(hass, discovery)!.sources).toMatchObject([{ id: "mystery_scale", count: 2 }]);
  });

  it("come after the topics and people, under a heading of their own", () => {
    const ada = single("person", "ada", undefined, { state: "home" });
    const door = single("lock", "front", "hall");
    const back = { ...door, id: "lock.back", device: "back" };
    const { lines } = at([...SERVER, sensor("band", "steps"), ada, door, back]);
    expect(lines.map(({ place }) => place)).toEqual([
      "security",
      "security",
      "technology",
      "activity",
      "people",
    ]);
  });

  it("name only the first of many sources", () => {
    const plugs = many(7, (index) =>
      deviceNamed(`Meter ${index}`, [
        reading("power", `meter_${index}`, undefined, { platform: "mqtt" }),
      ]),
    );
    expect(admins(plugs)).toEqual([
      "suggested: Energy · Meter 1, Meter 2, Meter 3, Meter 4 and 3 more | 1 integration, 7 devices or projects [show, leave_out]",
    ]);
  });

  it("speak German", () => {
    const { lines } = pageOf(adminOf(homeOf([...POOL, ...AIR, ...SERVER], "de")));
    expect(lines.map(({ name, text }) => `${name} | ${text}`)).toEqual([
      "Umwelt · Air network | 1 Integration, 2 Geräte oder Projekte",
      "Pool | Misst pH-Wert und Durchfluss, passt zu keinem Thema",
      "Server farm | Technik · An den Werten erkannt",
    ]);
  });

  it("have the case and the forms of Russian", () => {
    const { lines } = pageOf(adminOf(homeOf([...POOL, ...AIR], "ru")));
    expect(lines.map(({ name, text }) => `${name} | ${text}`)).toEqual([
      "Окружающая среда · Air network | 1 интеграция, 2 устройства или проекта",
      "Pool | Измеряет pH и расход, не подходит ни к одной категории",
    ]);
  });

  it("list a source by hand in a field that was left out, and still offer the field", () => {
    const topics: TopicsConfig = {
      fields: { environment: "leave_out" },
      sources: { mystery_pollen: "environment" },
    };
    const here = at([...AIR, ...POLLEN], topics);
    expect(written(here)).toEqual([
      "shown: Pollen count | Environment · Chosen by you [leave_out]",
      "left_out: Environment | Left out by you [show]",
    ]);
    const back = press(here, "Environment", "show");
    expect(back.config.topics!.fields).toEqual({ environment: "show" });
    expect(back.lines.map(({ name }) => name)).toEqual(["Air network", "Pollen count"]);
  });
});

describe("what is private", () => {
  const HEALTH = "Health";
  const speaksOf = (lines: string[], word: string): boolean =>
    lines.some((line) => line.includes(word));

  it.each<[string, TopicsConfig | undefined]>([
    ["suggested", undefined],
    ["accepted", { fields: { health: "show" } }],
    ["left out", { fields: { health: "leave_out" } }],
  ])("is missing for others while health is %s", (_, topics) => {
    expect(speaksOf(admins([...PEOPLE, ...SCALE], topics), "Scale")).toBe(true);
    expect(speaksOf(others([...PEOPLE, ...SCALE], topics), "Scale")).toBe(false);
    expect(speaksOf(others([...WATCH, ...SCALE], topics), HEALTH)).toBe(false);
  });

  it.each(["leave_out", "activity", "technology", "health"] as const)(
    "is a watch with a pulse whose source is %s",
    (choice) => {
      const topics: TopicsConfig = { sources: { watch: choice } };
      expect(speaksOf(admins([...PEOPLE, ...WATCH], topics), "Watch")).toBe(true);
      expect(speaksOf(others([...PEOPLE, ...WATCH], topics), "Watch")).toBe(false);
    },
  );

  it("is also the name of a private device in the lines of the topics", () => {
    const brush: FixtureEntity = {
      ...sensor("brush", "head_left", { category: "diagnostic" }),
      key: "filter_left",
      attributes: { unit_of_measurement: "%" },
    };
    const device = deviceNamed("Toothbrush", [brush, sensor("brush", "heart_rate")]);
    const topics: TopicsConfig = { sources: { brush: "health" } };
    expect(speaksOf(admins(device, topics), "Toothbrush")).toBe(true);
    expect(others(device, topics)).toEqual([]);
  });
});

describe("names of private devices for others", () => {
  const BAND = deviceNamed(
    "Band",
    [...SERVER, sensor("band", "heart_rate")].map((entity) => ({
      ...entity,
      device: "band",
      platform: "mqtt",
    })),
  );
  const PLAIN = deviceNamed(
    "Shelf",
    SERVER.map((entity) => ({
      ...entity,
      id: entity.id.replace("server", "shelf"),
      device: "shelf",
      platform: "mqtt",
    })),
  );

  it("are missing in a field that was left out, with the line if nothing else is left", () => {
    const activity: TopicsConfig = { fields: { activity: "leave_out" } };
    expect(admins(WATCH, activity).join()).toContain("Activity · Watch");
    expect(others(WATCH, activity)).toEqual([]);
    const technology: TopicsConfig = {
      fields: { technology: "leave_out" },
      show_to_everyone: true,
    };
    expect(others(BAND, technology)).toEqual([]);
    expect(admins([...BAND, ...PLAIN], technology).join()).toContain("Technology · Band, Shelf");
    expect(others([...BAND, ...PLAIN], technology)).toEqual([
      "left_out: Technology · Shelf | Left out by you [show]",
    ]);
  });

  it("are missing where no topic takes what was chosen", () => {
    const topics: TopicsConfig = { show: ["sensor.watch_heart_rate"] };
    expect(admins(WATCH, topics).join()).toContain("no topic for it yet");
    expect(others(WATCH, topics)).toEqual([]);
  });

  it("are missing at a helper and a socket", () => {
    const people = [person("ada", "home"), person("ben", "home")];
    const helper = template("somebody", "on", { device: "watch" });
    expect(admins([...people, helper, ...WATCH]).join()).toContain("Somebody");
    expect(others([...people, helper, ...WATCH]).join()).not.toContain("Somebody");
    const plug = [...socket("coffee", "kitchen"), sensor("coffee", "heart_rate")];
    const home = [...machine("washer", "miele", "kitchen"), ...plug];
    expect(admins(home).join()).toContain("switch.coffee");
    expect(others(home).join()).not.toContain("switch.coffee");
  });

  it("are replaced where a phone is the source of a person", () => {
    const phone = tracker("phone", "home", { device: "phone" });
    const home = [
      person("ada", "home", ["phone"], "phone"),
      phone,
      sensor("phone", "heart_rate", { platform: "mobile_app" }),
    ];
    const topics: TopicsConfig = { presence: { "person.ada": phone.id } };
    expect(admins(home, topics).join()).toContain("Source: Phone");
    const { lines } = pageOf(homeOf(home), configOf(topics));
    expect(lines[0]!.text).toContain("Source: A private device");
    expect(lines.map(({ text, longest }) => text + longest).join()).not.toContain("Phone");
  });
});

describe("a device that only reports states of health", () => {
  const state = (key: string): FixtureEntity => ({
    id: `binary_sensor.band_${key}`,
    device: "band",
    key,
    platform: "mystery_band",
  });
  const BAND = deviceNamed("Band", [state("sleep"), state("heart_rate_alarm")]);

  it.each<[string, TopicsConfig]>([
    ["left out", { sources: { band: "leave_out" } }],
    ["put into a field", { sources: { band: "technology" } }],
    ["chosen without a topic", { show: ["binary_sensor.band_sleep"] }],
  ])("has no line for others when it is %s", (_, topics) => {
    expect(admins(BAND, topics)).toHaveLength(1);
    expect(others(BAND, topics)).toEqual([]);
  });

  it("is not even counted in the rest for others", () => {
    const [mine, theirs] = [adminOf(homeOf(BAND)), homeOf(BAND)].map((hass) =>
      restOf(hass, pageOf(hass).discovery),
    );
    expect(mine!.sources).toMatchObject([{ id: "mystery_band", count: 2 }]);
    expect(theirs).toBeUndefined();
  });

  it("has no name for others as the source of a person", () => {
    const phone = tracker("phone", "home", { device: "band" });
    const home = [person("ada", "home", ["phone"], "phone"), phone, ...BAND];
    const topics: TopicsConfig = { presence: { "person.ada": phone.id } };
    expect(admins(home, topics).join()).toContain("Source: Phone");
    expect(others(home, topics).join()).toContain("Source: A private device");
    expect(others(home, topics).join()).not.toMatch(/Phone|Band/);
  });
});

describe("a choice about a field", () => {
  it("leads back to the field alone after a source was left out and shown again", () => {
    const start = at([...AIR, ...POLLEN]);
    const accepted = press(start, "Environment · Air network, Pollen count", "show");
    expect(accepted.config.topics).toEqual({ fields: { environment: "show" } });
    const without = press(accepted, "Air network", "leave_out");
    expect(without.config.topics!.sources).toEqual({ mystery_air: "leave_out" });
    expect(written(without)).toEqual([
      "shown: Pollen count | Environment · Chosen by you [leave_out]",
      "left_out: Air network | Left out by you [show]",
    ]);
    expect(press(without, "Air network", "show").config).toEqual(accepted.config);
  });

  it("takes a clear field back by itself, and accepts another one", () => {
    const clear = at(SERVER, { fields: { technology: "leave_out" } });
    expect(press(clear, "Technology · Server farm", "show").config.topics).toBeUndefined();
    const open = at(AIR, { fields: { environment: "leave_out" } });
    expect(press(open, "Environment · Air network", "show").config.topics).toEqual({
      fields: { environment: "show" },
    });
  });

  it("leaves out a whole watch, and asks again whose it is", () => {
    const start = at([...PEOPLE, ...WATCH]);
    const without = press(start, "Watch", "leave_out");
    expect(written(without)).toContain("left_out: Watch | Left out by you [show]");
    expect(press(without, "Watch", "show").config).toEqual(start.config);
  });

  it("says that a source is left out with its field, and can still show it", () => {
    const topics: TopicsConfig = {
      fields: { environment: "leave_out" },
      sources: { mystery_pollen: "leave_out" },
    };
    const start = at([...AIR, ...POLLEN], topics);
    const [line] = start.lines.filter(({ name }) => name === "Pollen count");
    const says = (now: Page): string =>
      changedText(
        now.hass,
        now.config,
        now.discovery,
        line!.subject!,
        stateOf(now.hass, now.config, now.discovery, line!.subject!),
        line!.before!,
      );
    const withField = press(start, "Pollen count", "show");
    expect(says(withField)).toBe("Left out with its field");
    const again = press({ ...withField, lines: start.lines }, "Pollen count", "show");
    expect(again.config.topics!.sources).toEqual({ mystery_pollen: "environment" });
    expect(says(again)).toBe("Environment · Chosen by you");
  });

  it("calls nothing useful that is no suggestion", () => {
    const start = at([sensor("football", "goals")], { sources: { mystery_football: "media" } });
    const [line] = start.lines;
    const without = press(start, "mystery_football", "leave_out");
    const back = press({ ...without, lines: start.lines }, "mystery_football", "show");
    const state = stateOf(back.hass, back.config, back.discovery, line!.subject!);
    expect(back.config.topics).toBeUndefined();
    expect(
      changedText(back.hass, back.config, back.discovery, line!.subject!, state, line!.before!),
    ).toBe("Automatic");
  });

  it("puts what fits no field into one of three", () => {
    const start = at(POOL);
    const into = press(start, "Pool", "field_environment");
    expect(into.config.topics).toEqual({ sources: { pool: "environment" } });
    expect(written(into)).toEqual(["shown: Pool | Environment · Chosen by you [leave_out]"]);
  });

  it("lets a field without a source disappear", () => {
    const without = press(at(AIR, { fields: { environment: "show" } }), "Air network", "leave_out");
    expect(written(without)).toEqual(["left_out: Air network | Left out by you [show]"]);
  });

  it("can leave out all that is undecided, and nothing else", () => {
    const start = at([...PEOPLE, ...SCALE, ...AIR, ...POOL]);
    const subjects = start.lines
      .filter(({ group }) => group === "suggested")
      .map(({ subject }) => subject!);
    const change = leaveAllOut(subjects);
    expect(change(start.config).topics).toEqual({
      fields: { environment: "leave_out" },
      sources: { scale: "leave_out", pool: "leave_out" },
    });
    const owners = { scale: "person.ada" };
    const decided = configOf({ owners, sources: { pool: "energy" } });
    expect(change(decided).topics).toEqual({
      owners,
      fields: { environment: "leave_out" },
      sources: { pool: "energy" },
    });
  });
});

describe("many devices of one integration", () => {
  const METERS = many(300, (index) =>
    deviceNamed(`Meter ${index}`, classed(`meter_${index}`, index % 2 === 0 ? "water" : "gas")).map(
      (entity) => ({ ...entity, platform: "mystery_meters" }),
    ),
  );
  const LINE =
    "suggested: Flat meters | 300 devices or projects · Measures gas use and water use, fits no topic [show, leave_out]";
  const OF_TANK = "suggested: Tank | Measures fill level, fits no topic [show, leave_out]";

  it("are one line with the name of the integration", () => {
    const start = at([...METERS, ...TANK]);
    expect(written(start)).toEqual([LINE, OF_TANK]);
    expect(start.lines.map(({ hasIntegration }) => hasIntegration)).toEqual([true, false]);
  });

  it("are left out and brought back with one entry", () => {
    const start = at([...METERS, ...TANK]);
    const without = press(start, "Flat meters", "leave_out");
    expect(without.config.topics).toEqual({ sources: { mystery_meters: "leave_out" } });
    expect(written(without)).toEqual([OF_TANK, "left_out: Flat meters | Left out by you [show]"]);
    const back = press(without, "Flat meters", "show");
    expect(back.config.topics).toBeUndefined();
    expect(written(back)).toEqual(written(start));
  });

  it("are put into a field with one entry", () => {
    const into = press(at(METERS), "Flat meters", "field_environment");
    expect(into.config.topics).toEqual({ sources: { mystery_meters: "environment" } });
    expect(written(into)).toEqual(["shown: Flat meters | Environment · Chosen by you [leave_out]"]);
  });

  it("are one entry when everything is left out", () => {
    const start = at([...METERS, ...TANK]);
    const change = leaveAllOut(start.lines.map(({ subject }) => subject!));
    expect(change(start.config).topics).toEqual({
      sources: { mystery_meters: "leave_out", tank: "leave_out" },
    });
  });

  it("get no line when another one was left out, and stay in the rest", () => {
    const socket = single("switch", "plug", undefined, { platform: "mystery_meters" });
    const now = at([...METERS, socket], {
      sources: { meter_1: "leave_out", meter_2: "leave_out" },
    });
    expect(written(now)).toEqual([
      "left_out: Meter 1 | Left out by you [show]",
      "left_out: Meter 2 | Left out by you [show]",
    ]);
    expect(restOf(now.hass, now.discovery)!.sources).toMatchObject([
      { id: "mystery_meters", count: 301 },
    ]);
    expect(addableIn(now.hass, now.config)).toContain("mystery_meters");
  });

  it("can still be decided by a line of before there was a second one", () => {
    const [first, second] = [METERS.slice(0, 1), METERS.slice(0, 2)];
    const { lines } = at(first);
    const now = { ...at(second), lines };
    expect(buttons(now, lines[0]!)).toEqual(["show", "leave_out"]);
    const without = press(now, "Meter 1", "leave_out");
    expect(without.config.topics).toEqual({ sources: { meter_1: "leave_out" } });
  });
});

describe("alike devices of a carrier", () => {
  const carried = (count: number, platform = "mqtt"): FixtureEntity[] =>
    many(count, (index) =>
      deviceNamed(`Meter ${index}`, classed(`meter_${index}`, "water")).map((entity) => ({
        ...entity,
        platform,
      })),
    );
  const REASON = "Measures water use, fits no topic [show, leave_out]";
  const OF_TANK = "suggested: Tank | Measures fill level, fits no topic [show, leave_out]";
  const sources = (count: number, choice: "leave_out" | "environment") =>
    Object.fromEntries(many(count, (index) => [[`meter_${index}`, choice]]));

  it("are named one by one up to three, else with their number", () => {
    expect(admins(carried(3))).toEqual([`suggested: Meter 1, Meter 2, Meter 3 | ${REASON}`]);
    const start = at([...carried(300), ...TANK]);
    expect(written(start)).toEqual([`suggested: MQTT · 300 devices | ${REASON}`, OF_TANK]);
    expect(start.lines.map(({ hasIntegration }) => hasIntegration)).toEqual([true, false]);
    expect(admins(carried(4, ""))).toEqual([
      `suggested: Without an integration · 4 devices | ${REASON}`,
    ]);
  });

  it("have the forms of Russian", () => {
    const { lines } = pageOf(adminOf(homeOf(carried(4), "ru")));
    expect(lines[0]!.name).toBe("MQTT · 4 устройства");
  });

  it("are left out with one entry each, and brought back with one line", () => {
    const without = press(at([...carried(4), ...TANK]), "MQTT · 4 devices", "leave_out");
    expect(without.config.topics).toEqual({ sources: sources(4, "leave_out") });
    expect(written(without)).toEqual([
      OF_TANK,
      "left_out: MQTT · 4 devices | Left out by you [show]",
    ]);
    const back = press(without, "MQTT · 4 devices", "show");
    expect(back.config.topics).toBeUndefined();
    expect(written(back)[0]).toBe(`suggested: MQTT · 4 devices | ${REASON}`);
    // The line of before has the question as well.
    const [, left] = without.lines;
    expect(buttons(back, left!)).toEqual(["show"]);
    const state = stateOf(back.hass, back.config, back.discovery, left!.subject!);
    expect(choicesOf(left!.subject!, state)[0]!.asks).toHaveLength(3);
  });

  it("are one line when left out only if they measure the same", () => {
    const gas = classed("boiler", "gas").map((entity) => ({ ...entity, platform: "mqtt" }));
    // What nobody reads in everyday life makes no difference, as for a suggestion.
    const signal = { ...sensor("meter_1", "signal"), platform: "mqtt" };
    const lamps = ["a", "b"].map((name) => single("light", name, undefined, { platform: "mqtt" }));
    const names = (entities: FixtureEntity[], choices: TopicsConfig["sources"]) =>
      at(entities, { sources: choices }).lines.map(({ name }) => name);
    const left = { ...sources(2, "leave_out"), boiler: "leave_out" } as const;
    expect(names([signal, ...carried(2), ...deviceNamed("Boiler", gas)], left)).toEqual([
      "Meter 1, Meter 2",
      "Boiler",
    ]);
    expect(names(lamps, { a: "leave_out", b: "leave_out" })).toHaveLength(2);
  });

  it("are left out for others without the private ones", () => {
    const pulse = { ...sensor("meter_2", "heart_rate"), platform: "mqtt" };
    const topics: TopicsConfig = { sources: sources(5, "leave_out") };
    const home = [...carried(5), pulse];
    expect(admins(home, topics)).toEqual(["left_out: MQTT · 5 devices | Left out by you [show]"]);
    expect(others(home, topics)).toEqual(["left_out: MQTT · 4 devices | Left out by you [show]"]);
    const alone: TopicsConfig = { sources: { meter_2: "leave_out" } };
    expect(others(home, alone)).toEqual([]);
  });

  it("are brought back without touching what was decided differently meanwhile", () => {
    const { lines } = at(carried(3), { sources: sources(3, "leave_out") });
    const now = {
      ...at(carried(3), { sources: { ...sources(3, "leave_out"), meter_2: "energy" } }),
      lines,
    };
    const back = press(now, "Meter 1, Meter 2, Meter 3", "show");
    expect(back.config.topics).toEqual({ sources: { meter_2: "energy" } });
  });

  it("are put into a field with one entry each", () => {
    const into = press(at(carried(4)), "MQTT · 4 devices", "field_environment");
    expect(into.config.topics).toEqual({ sources: sources(4, "environment") });
    expect(written(into)).toHaveLength(4);
    expect(written(into)[0]).toBe("shown: Meter 1 | Environment · Chosen by you [leave_out]");
  });

  it("are all left out with everything else, but not what was decided meanwhile", () => {
    const start = at([...carried(3), ...TANK]);
    const change = leaveAllOut(start.lines.map(({ subject }) => subject!));
    expect(change(start.config).topics).toEqual({
      sources: { ...sources(3, "leave_out"), tank: "leave_out" },
    });
    expect(change(configOf({ sources: { meter_2: "energy" } })).topics!.sources).toEqual({
      ...sources(3, "leave_out"),
      meter_2: "energy",
      tank: "leave_out",
    });
  });

  it("have an answer only where it applies to all of them", () => {
    const { lines } = at(carried(3));
    const now = (choices: TopicsConfig["sources"], count = 3) =>
      buttons({ ...at(carried(count), { sources: choices }), lines }, lines[0]!);
    expect(now(sources(3, "leave_out"))).toEqual(["show", "leave_out*"]);
    expect(now(sources(3, "environment"))).toEqual(["show*", "leave_out"]);
    expect(now({ meter_1: "leave_out" })).toEqual(["show", "leave_out"]);
    expect(now({ ...sources(3, "leave_out"), meter_2: "energy" })).toEqual(["show", "leave_out"]);
    // One that is gone has no say.
    expect(now(sources(2, "leave_out"), 2)).toEqual(["show", "leave_out*"]);
    expect(now({}, 0)).toEqual(["show-", "leave_out-"]);
  });

  it("are open only while one of them is undecided", () => {
    const { lines } = at(carried(3));
    const [{ subject, before }] = lines as [(typeof lines)[number]];
    const now = (choices: TopicsConfig["sources"]) => {
      const { hass, config, discovery } = at(carried(3), { sources: choices });
      const state = stateOf(hass, config, discovery, subject!);
      return [state.is, changedText(hass, config, discovery, subject!, state, before!)];
    };
    expect(now({ meter_1: "leave_out", meter_2: "energy" })[0]).toBe("suggested");
    expect(now({ ...sources(3, "leave_out"), meter_2: "energy" })).toEqual([
      "mixed",
      "Settled by another choice",
    ]);
  });

  it("have no line for a new one after they were left out, which can be added", () => {
    const now = at(carried(4), { sources: sources(3, "leave_out") });
    expect(written(now).filter((line) => !line.startsWith("left_out"))).toEqual([]);
    const [rest] = restOf(now.hass, now.discovery)!.sources;
    expect(rest!.devices!.map(({ id }) => id)).toContain("meter_4");
    expect(addableIn(now.hass, now.config)).toContain("mqtt");
  });
});

describe("what was suggested", () => {
  it("stays on the page when its values are unknown", () => {
    const offered = new Map<string, string>();
    const linesIn = (entities: FixtureEntity[]) => {
      const { hass, config, discovery } = at(entities);
      return foundIn(hass, config, discovery, checksWith(), offered).flatMap(({ key, group }) =>
        group === "suggested" ? [key] : [],
      );
    };
    expect(linesIn([...PEOPLE, ...SCALE])).toEqual(["source scale"]);
    expect([...offered.keys()]).toEqual(["source scale"]);
    expect(
      linesIn([...PEOPLE, ...SCALE.map((entity) => ({ ...entity, state: "unknown" }))]),
    ).toEqual(["source scale"]);
  });
});

describe("a device that tells about somebody", () => {
  const ASKED =
    "suggested: Watch | Tells steps and pulse. Whose is it? Only this person sees the values on the dashboard. [Ada, Ben, leave_out]";
  const ofWatch = (lines: string[]): string[] => lines.filter((line) => line.includes("Watch"));
  const asUser = (name: string, topics?: TopicsConfig, isAdmin = false): string[] => {
    const home = [...PEOPLE, ...WATCH.map((entity) => ({ ...entity, state: "4711" }))];
    const hass = { ...homeOf(home), user: { id: `user-${name}`, is_admin: isAdmin } };
    const { lines } = pageOf(hass, configOf(topics));
    expect(JSON.stringify(lines)).not.toMatch(/4711|4,711/);
    return ofWatch(written(pageOf(hass, configOf(topics))));
  };
  const OF_ADA: TopicsConfig = { owners: { watch: "person.ada" } };

  it("is a question for administrators, with its kinds of values and no value", () => {
    expect(asUser("ada", undefined, true)).toEqual([ASKED]);
    expect(asUser("ada")).toEqual([]);
  });

  it("belongs to whom an administrator names, which the line then says", () => {
    const start = at([...PEOPLE, ...WATCH]);
    const chosen = press(start, "Watch", "Ada");
    expect(chosen.config.topics).toEqual(OF_ADA);
    const shown = "shown: Watch | Tells steps and pulse · Belongs to Ada [Ada*, Ben, leave_out]";
    expect(ofWatch(written(chosen))).toEqual([shown]);
    expect(chosen.lines.find(({ name }) => name === "Watch")!.place).toBe("activity");
    expect(press(chosen, "Watch", "Ben").config.topics).toEqual({
      owners: { watch: "person.ben" },
    });
    // An administrator who is somebody else, Ada herself, and everybody else.
    expect(asUser("ben", OF_ADA, true)).toEqual([shown]);
    expect(asUser("ada", OF_ADA)).toHaveLength(1);
    expect(asUser("ben", OF_ADA)).toEqual([]);
  });

  it("is a question again once that person is gone", () => {
    const gone = { owners: { watch: "person.zoe" } };
    expect(asUser("ada", gone, true)).toEqual([ASKED]);
  });

  it("says so when its person has no user and nobody can look", () => {
    const people = PEOPLE.map((entity) => ({
      ...entity,
      attributes: { ...entity.attributes, user_id: null },
    }));
    const [line] = ofWatch(admins([...people, ...WATCH], OF_ADA));
    expect(line).toContain("no user");
  });

  it("is no question while nobody is in Home Assistant, or while Activity is hidden", () => {
    expect(admins(WATCH)).toEqual([]);
    const lines = admins([...PEOPLE, ...WATCH], { hide: ["activity"] });
    expect(ofWatch(lines)).toEqual([]);
    expect(lines.join()).toContain("Activity | You have hidden this topic");
  });
});

describe("a device that tells about somebody and has something in doubt", () => {
  const DEVICES = {
    Scale: scale(),
    Watch: watch().filter(({ device }) => device === "watch"),
    Phone: phone().filter(({ id }) => id.startsWith("sensor.")),
  };
  const cases = Object.entries(DEVICES).flatMap(([name, entities]) =>
    DOUBTS.map(([doubt, of]) => [name, doubt, entities, of(name.toLowerCase())] as const),
  );

  it.each(cases)("is a question for administrators only: %s with %s", (name, _, own, doubts) => {
    // Values of today, whenever the test runs.
    const device = deviceNamed(name, [...own, ...doubts]).map((entity) => ({
      ...entity,
      changed: undefined,
      updated: undefined,
    }));
    const secret = new RegExp([name, name.toLowerCase(), "mystery", "mobile_app"].join("|"));
    const see = (isAdmin: boolean, topics?: TopicsConfig) =>
      pageOf(
        {
          ...homeOf([...PEOPLE, ...device]),
          user: { id: "user-ben", is_admin: isAdmin },
        },
        configOf(topics),
      );
    expect(written(see(true)).filter((line) => line.includes("Whose is it?"))).toHaveLength(1);
    const owners = { [name.toLowerCase()]: "person.ada" };
    expect(written(see(true, { owners })).join()).toContain("Belongs to Ada");
    for (const topics of [undefined, { owners }]) {
      const others = see(false, topics);
      expect(JSON.stringify([written(others), others.lines])).not.toMatch(secret);
      expect(restOf(others.hass, others.discovery)).toBeUndefined();
    }
  });
});

it("has lines for nothing in a home that says nothing", () => {
  expect(written(pageOf(adminOf(HOMES.nothingUseful!()))).join()).not.toMatch(/suggested|page f/);
});
