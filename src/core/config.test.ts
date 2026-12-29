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
      "history",
      "device",
    ]);
  });

  it("adds own content after the automatic one", () => {
    const text = { type: "text" as const, text: "Hello" };
    const popup = resolvePopup("light.a", { entities: { "light.a": { add: [text] } } });
    expect(popup.sections).toHaveLength(6);
    expect(popup.sections[5]).toEqual(text);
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
  it("knows the four styles and the name of the former one", () => {
    const type = "custom:full-house";
    for (const style of ["lamplight", "rooms", "sky", "focus", "air"] as const)
      expect(() => validateConfig({ type, style })).not.toThrow();
    expect(() => validateConfig({ type, style: "loud" as never })).toThrow(
      /lamplight, rooms, sky or focus/,
    );
  });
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

  it("hides only topics that exist", () => {
    expect(check({ topics: { hide: "today" } })).toThrow("topics.hide must be a list");
    expect(check({ topics: { hide: ["today", "energy"] } })).toThrow(/topics\.hide.*household/);
  });

  it("keeps the paths of their pages, and no others", () => {
    const page = (path: string) => ({ views: [{ title: "Garden", path, cards: [] }] });
    for (const path of Object.values(TOPIC_PATHS))
      expect(check(page(path))).toThrow(/views\[0\]\.path must not .*topic-/);
    expect(check(page("topic-garden"))).not.toThrow();
  });
});
