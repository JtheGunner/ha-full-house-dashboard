import { describe, expect, it } from "vitest";
import { resolvePopup, validateConfig, type FullHouseConfig } from "./config";
import { TOPIC_PATHS } from "./navigate";

const base = { type: "custom:full-house" };
const check = (config: unknown) => () =>
  validateConfig({ ...base, ...(config as object) } as FullHouseConfig);

describe("resolvePopup", () => {
  it("uses the automatic content without configuration", () => {
    expect(resolvePopup("light.a", undefined).sections).toEqual([
      "controls",
      "members",
      "upkeep",
      "device",
      "history",
    ]);
  });

  it("adds own content after the automatic one, but above the history", () => {
    const text = { type: "text" as const, text: "Hello" };
    const popup = resolvePopup("light.a", { entities: { "light.a": { add: [text] } } });
    expect(popup.sections).toHaveLength(6);
    expect(popup.sections.slice(-2)).toEqual([text, "history"]);
  });

  it("keeps an own order, also with the history in the middle", () => {
    const text = { type: "text" as const, text: "Hello" };
    const popup = resolvePopup("light.a", {
      entities: { "light.a": { sections: ["controls", "history"], add: [text] } },
    });
    expect(popup.sections).toEqual(["controls", "history", text]);
  });

  it("prefers the entity over its domain, option by option", () => {
    const popup = resolvePopup("light.a", {
      domains: { light: { title: "Any light", sections: ["controls"] } },
      entities: { "light.a": { sections: ["history"] } },
    });
    expect(popup).toEqual({ title: "Any light", icon: undefined, sections: ["history"] });
  });
});

describe("validateConfig", () => {
  it("accepts an empty and a full configuration", () => {
    expect(check({})).not.toThrow();
    expect(
      check({
        rooms: { a: { color: "1, 2, 3" } },
        popups: {
          entities: { "light.a": { sections: ["controls", { type: "cards", cards: [] }] } },
        },
      }),
    ).not.toThrow();
  });

  it.each([
    [{ hide: "light.a" }, /hide must be a list/],
    [{ rooms: { a: { color: "red" } } }, /rooms\.a\.color/],
    [
      { popups: { domains: { light: { sections: ["nope"] } } } },
      /popups\.domains\.light\.sections\[0\]/,
    ],
    [{ popups: { entities: { "light.a": { add: [{ type: "cards" }] } } } }, /list of cards/],
    [{ popups: { entities: { "light.a": { add: [{ type: "x" }] } } } }, /unknown type/],
    [{ backgrounds: { sky: { image: "https://x" } } }, /backgrounds\.sky\.image/],
    [{ backgrounds: "sky" }, /backgrounds must belong to a style/],
  ])("explains what is wrong in %j", (config, message) => {
    expect(check(config)).toThrow(message);
  });
});

describe("entity lists", () => {
  const lists = (list: unknown) => [
    { hide: list },
    { popups: { entities: { "light.a": { add: [{ type: "entities", entities: list }] } } } },
  ];

  it("accept both spellings", () => {
    for (const config of lists(["light.a", { entity: "light.b" }]))
      expect(check(config)).not.toThrow();
  });

  it.each([[42], ["not an id"], [{ entity: 1 }], [null], [{}]])("refuse %j", (item) => {
    for (const config of lists([item])) expect(check(config)).toThrow(/entit/);
  });
});

describe("the style", () => {
  it("knows the five styles and the name of the former one", () => {
    const type = "custom:full-house";
    for (const style of ["lamplight", "rooms", "sky", "focus", "theme", "air"] as const)
      expect(() => validateConfig({ type, style })).not.toThrow();
    expect(() => validateConfig({ type, style: "loud" as never })).toThrow(
      /lamplight, rooms, sky, focus or theme/,
    );
  });

  it("takes a colour for what is on and refuses anything else", () => {
    const type = "custom:full-house";
    expect(() => validateConfig({ type, accent_color: "18, 112, 122" })).not.toThrow();
    for (const accent_color of ["teal", "300, 0, 0", "1, 2", 5, null])
      expect(() => validateConfig({ type, accent_color: accent_color as never })).toThrow(
        /accent_color must look like "90, 160, 110"/,
      );
  });

  it("takes the colour of the theme only with true or false", () => {
    for (const theme_color of [true, false]) expect(check({ theme_color })).not.toThrow();
    expect(check({ theme_color: "blue" })).toThrow(/theme_color must be true or false/);
  });

  it("hides what was found only with true or false", () => {
    for (const hide_found of [true, false]) expect(check({ hide_found })).not.toThrow();
    expect(check({ hide_found: "yes" })).toThrow(/hide_found must be true or false/);
  });
});

describe("the hints", () => {
  it("take entities to leave out", () => {
    const leave_out = ["sensor.battery", { entity: "plant.palm" }];
    for (const hints of [{}, { leave_out }]) expect(check({ hints })).not.toThrow();
    expect(check({ hints: ["plant.palm"] })).toThrow(/hints needs an entry leave_out/);
    expect(check({ hints: { leave_out: "plant.palm" } })).toThrow(
      /hints\.leave_out must be a list/,
    );
    expect(check({ hints: { leave_out: ["palm"] } })).toThrow(
      /hints\.leave_out needs a list of entities/,
    );
  });
});

describe("the pairs of a lamp and its switch", () => {
  it("take the ids of two lights, or false for a switch that stays alone", () => {
    expect(check({ light_pairs: {} })).not.toThrow();
    const light_pairs = { "light.hall_switch": "light.hall_lamp", "light.desk": false as const };
    expect(check({ light_pairs })).not.toThrow();
  });

  it.each([
    ["light.hall"],
    [["light.hall"]],
    [{ "switch.hall": "light.hall_lamp" }],
    [{ "light.hall_switch": "switch.hall_lamp" }],
    [{ "light.hall_switch": "light.Hall Lamp" }],
    [{ "light.hall_switch": true }],
    [{ "light.hall_switch": ["light.a", "light.b"] }],
  ])("reject %j", (light_pairs) => {
    expect(check({ light_pairs })).toThrow("light_pairs needs entries such as light.hall_switch:");
  });

  it.each([
    [{ "light.a": "light.a" }],
    [{ "light.a": "light.c", "light.b": "light.c" }],
    [{ "light.a": "light.b", "light.b": "light.c" }],
    [{ "light.a": false, "light.b": "light.a" }],
  ])("have each light only once, unlike %j", (light_pairs) => {
    expect(check({ light_pairs })).toThrow(/light_pairs contains a light .* another entry/);
  });
});

describe("the rooms that are assumed", () => {
  it("can be refused or accepted by device", () => {
    expect(check({ assumed_rooms: { "0a1b2c": false, "3d4e5f": "hall" } })).not.toThrow();
  });

  it.each([["0a1b2c"], [["0a1b2c"]], [{ "0a1b2c": "" }], [{ "0a1b2c": true }]])(
    "reject %j",
    (assumed_rooms) => {
      expect(check({ assumed_rooms })).toThrow("assumed_rooms needs entries of the id of a device");
    },
  );
});

describe("the topics", () => {
  const lists = ["show", "used", "leave_out", "switchable"];

  it("accepts every correction", () => {
    const entities = Object.fromEntries(
      lists.map((list) => [list, ["todo.work", { entity: "sensor.filter" }]]),
    );
    expect(check({ topics: {} })).not.toThrow();
    expect(
      check({ topics: { ...entities, hide: ["today", "household", "security"] } }),
    ).not.toThrow();
  });

  it.each([[["show"]], ["show"], [null]])("must be an object, not %j", (topics) =>
    expect(check({ topics })).toThrow(/topics needs entries/),
  );

  it.each(lists)("takes entities in %s", (list) => {
    expect(check({ topics: { [list]: "todo.work" } })).toThrow(`topics.${list} must be a list`);
    expect(check({ topics: { [list]: ["work"] } })).toThrow(
      `topics.${list} needs a list of entities`,
    );
  });

  it("names a source for a person", () => {
    const presence = { "person.ada": "binary_sensor.ada_home" };
    expect(check({ topics: { presence } })).not.toThrow();
    for (const wrong of [
      [],
      "person.ada",
      null,
      { ada: "binary_sensor.ada_home" },
      { "light.ada": "binary_sensor.ada_home" },
      { "person.ada": "home" },
      { "person.ada": ["binary_sensor.ada_home"] },
    ])
      expect(check({ topics: { presence: wrong } }), JSON.stringify(wrong)).toThrow(
        /topics\.presence needs entries such as person\.ada/,
      );
  });

  it("takes a choice for a field and for a source", () => {
    const fields = { development: "show", health: "leave_out" };
    const sources = {
      github: "development",
      "0123456789abcdef": "leave_out",
      "sensor.ph": "energy",
    };
    expect(check({ topics: { fields, sources } })).not.toThrow();
    expect(check({ topics: { fields: {}, sources: {} } })).not.toThrow();
  });

  it.each([
    [{ fields: { developement: "show" } }, "topics.fields"],
    [{ fields: { constructor: "show" } }, "topics.fields"],
    [{ fields: { health: "hide" } }, "topics.fields"],
    [{ fields: [] }, "topics.fields"],
    [{ sources: { github: "show" } }, "topics.sources"],
    [{ sources: { github: ["energy"] } }, "topics.sources"],
    [{ sources: "github" }, "topics.sources"],
  ])("rejects %j", (topics, path) => {
    expect(check({ topics })).toThrow(`${path} needs entries such as`);
  });

  it("names the automatic pages, and shows Projects and Technology to everybody", () => {
    const names = {
      today: "Agenda",
      household: "Chores",
      security: "Watch",
      development: "Work",
      technology: "Machines",
    };
    const hide = ["development", "technology"];
    expect(check({ topics: { names, hide, show_to_everyone: true } })).not.toThrow();
    for (const wrong of [{ kitchen: "Me" }, { household: " " }, { development: 1 }, "Work", []])
      expect(check({ topics: { names: wrong } }), JSON.stringify(wrong)).toThrow("topics.names");
    expect(check({ topics: { show_to_everyone: "yes" } })).toThrow("topics.show_to_everyone");
  });

  it("names whose a device is, and what the page Activity is called", () => {
    const owners = { "0123456789abcdef": "person.ada" };
    const topics = { owners, hide_weight: true, hide: ["activity"], names: { activity: "Me" } };
    expect(check({ topics })).not.toThrow();
    for (const wrong of [[], "person.ada", { watch: "ada" }, { watch: "user.ada" }, { watch: 1 }])
      expect(check({ topics: { owners: wrong } }), JSON.stringify(wrong)).toThrow("topics.owners");
    expect(check({ topics: { hide_weight: "yes" } })).toThrow("topics.hide_weight");
  });

  it("names Start in the bar", () => {
    expect(check({ bar: { home: "Base" } })).not.toThrow();
    for (const home of [3, " "])
      expect(check({ bar: { home } }), JSON.stringify(home)).toThrow("bar.home needs a text");
  });

  it("hides only topics that exist", () => {
    expect(check({ topics: { hide: "today" } })).toThrow("topics.hide must be a list");
    expect(check({ topics: { hide: ["today", "health"] } })).toThrow(/topics\.hide.*household/);
  });

  it("keeps the paths of their pages, and no others", () => {
    const page = (path: string) => ({ views: [{ title: "Garden", path, cards: [] }] });
    for (const path of Object.values(TOPIC_PATHS))
      expect(check(page(path))).toThrow(/views\[0\]\.path must not .*topic-/);
    expect(check(page("topic-garden"))).not.toThrow();
  });
});

describe("validateConfig: moment", () => {
  const rejects = (moment: unknown, path: string) =>
    expect(check({ moment })).toThrow(`Full House Dashboard: ${path} `);
  const withRule = (rule: object) => ({
    rules: [{ name: "Rule", when: { type: "time", start: "05:00", end: "10:00" }, ...rule }],
  });
  const time = { type: "time", start: "05:00", end: "10:00" };
  const date = { type: "date", from: "12-01", to: "12-26" };
  const calendar = { type: "calendar", calendar: "calendar.sports" };

  it("accepts the three kinds of rules", () => {
    const moment = {
      enabled: true,
      height: "medium",
      rules: [
        {
          name: "Formula 1",
          icon: "mdi:racing-helmet",
          when: { ...calendar, search: "Formula 1", before: 30, after: 30 },
          cards: [{ type: "custom:some-race-card" }],
        },
        {
          name: "Advent",
          when: { ...date, start: "17:00", end: "22:00" },
          tiles: ["light.fairy_lights", { entity: "switch.christmas_tree" }],
        },
        {
          name: "Morning",
          when: { ...time, weekdays: ["mon", "tue", "wed", "thu", "fri"] },
          tiles: ["events", "tasks", "weather", "lights", "openings", "cover.bedroom"],
        },
      ],
      otherwise: { tiles: ["weather", "lights"] },
    };
    expect(check({ moment })).not.toThrow();
  });

  it.each([
    {},
    { enabled: false },
    { height: "small" },
    { height: "large" },
    { rules: [] },
    { otherwise: {} },
    { otherwise: { cards: [] } },
    withRule({}),
    withRule({ when: { ...date, from: "02-29", to: "02-29" } }),
    withRule({ when: { ...date, from: "12-20", to: "01-06" } }),
    withRule({ when: { ...date, from: "2026-12-24", to: "2026-12-24" } }),
    withRule({ when: { ...time, start: "00:00", end: "23:59", weekdays: [] } }),
    withRule({ when: calendar }),
    withRule({ when: { ...calendar, before: 0, after: 180 } }),
  ])("accepts %j", (moment) => {
    expect(check({ moment })).not.toThrow();
  });

  it.each([
    [[], "moment"],
    [{ enabled: "yes" }, "moment.enabled"],
    [{ height: "huge" }, "moment.height"],
    [{ rules: {} }, "moment.rules"],
    [{ rules: [null] }, "moment.rules[0].name"],
    [{ otherwise: [] }, "moment.otherwise"],
    [{ otherwise: { tiles: [], cards: [] } }, "moment.otherwise"],
    [{ otherwise: { tiles: ["evnts"] } }, "moment.otherwise.tiles"],
    [{ otherwise: { cards: {} } }, "moment.otherwise.cards"],
  ])("rejects %j", rejects);

  it.each([
    [{ name: undefined }, "name"],
    [{ name: "   " }, "name"],
    [{ icon: 1 }, "icon"],
    [{ tiles: "weather" }, "tiles"],
    [{ tiles: ["evnts"] }, "tiles"],
    [{ cards: {} }, "cards"],
    [{ when: undefined }, "when"],
    [{ when: { type: "sun" } }, "when"],
    [{ when: { ...time, start: 1080 } }, "when.start"],
    [{ when: { ...time, start: "24:00" } }, "when.start"],
    [{ when: { ...time, end: undefined } }, "when.end"],
    [{ when: { ...time, weekdays: ["monday"] } }, "when.weekdays"],
    [{ when: { ...time, weekdays: "mon" } }, "when.weekdays"],
    [{ when: { ...date, from: new Date() } }, "when.from"],
    [{ when: { ...date, from: "02-30" } }, "when.from"],
    [{ when: { ...date, from: "13-01" } }, "when.from"],
    [{ when: { ...date, from: "2026-02-29" } }, "when.from"],
    [{ when: { ...date, to: undefined } }, "when.to"],
    [{ when: { ...date, to: "2026-12-26" } }, "when.to"],
    [{ when: { ...date, from: "2026-12-26", to: "2026-12-01" } }, "when.to"],
    [{ when: { ...date, start: "17:00" } }, "when.end"],
    [{ when: { ...date, end: "22:00" } }, "when.start"],
    [{ when: { ...calendar, calendar: "light.x" } }, "when.calendar"],
    [{ when: { ...calendar, search: 1 } }, "when.search"],
    [{ when: { ...calendar, before: 181 } }, "when.before"],
    [{ when: { ...calendar, before: -1 } }, "when.before"],
    [{ when: { ...calendar, before: "30" } }, "when.before"],
    [{ when: { ...calendar, after: 181 } }, "when.after"],
  ])("rejects a rule with %j", (rule, path) => {
    rejects(withRule(rule), `moment.rules[0].${path}`);
  });

  it("rejects a rule with tiles and cards", () => {
    rejects(withRule({ tiles: [], cards: [] }), "moment.rules[0]");
  });
});
