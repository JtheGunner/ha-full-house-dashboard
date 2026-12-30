import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import {
  checksWith,
  combining,
  JUMPY,
  person,
  STEADY,
  template,
  tracker,
} from "../../../test/presence";
import { topicHass } from "../../../test/topics";
import type { TopicsConfig } from "../config";
import { takeInventory } from "../discovery/inventory";
import { findPresence } from "../discovery/people";
import {
  everybodyIn,
  MAX_CHANGES,
  meansHome,
  MIN_DAYS,
  sourcesToCheck,
  whereaboutsText,
  whoIsHome,
  type SourceCheck,
  type Whereabouts,
} from "./presence";

const NOW = new Date("2026-01-05T12:00:00Z");
const hoursAgo = (hours: number): string =>
  new Date(NOW.getTime() - hours * 3_600_000).toISOString();

interface Says {
  topics?: TopicsConfig;
  checks?: Record<string, SourceCheck | undefined>;
  language?: string;
}
function look(entities: FixtureEntity[], { topics = {}, checks, language }: Says = {}) {
  const hass = topicHass(entities, {}, language);
  const presence = findPresence(hass, takeInventory(hass), topics);
  const people = presence.persons.map(({ id }) => id);
  const all = everybodyIn(hass, { presence, layout: { people } }, checksWith(checks), NOW);
  return { all, chip: whoIsHome(hass, all), lines: all.map((one) => whereaboutsText(hass, one)) };
}
const first = (...args: Parameters<typeof look>): Whereabouts => look(...args).all[0]!;
/** What is said of the first person, where from, and what is wrong with the sources. */
const said = (...args: Parameters<typeof look>): string => {
  const { is, source, isDisputed, read } = first(...args);
  const problems = read
    .filter(({ problem }) => problem)
    .map(({ id, problem }) => `${id} ${problem}`);
  return [is, source?.id, isDisputed && "disputed", ...problems].filter(Boolean).join(", ");
};

/** One person with a phone that is known by its position and in the network. */
const ada = (state: string, gps: string, wifi: string, updated = hoursAgo(1)): FixtureEntity[] => [
  person("ada", state, ["phone", "wifi"], gps === state ? "phone" : "wifi"),
  tracker("phone", gps, { type: "gps", updated }),
  tracker("wifi", wifi, { updated: hoursAgo(300) }),
];
const ALL_HOME = ada("home", "home", "home");

describe("meansHome", () => {
  it.each([
    ["person.ada", "home", true],
    ["person.ada", "Office", false],
    ["device_tracker.phone", "not_home", false],
    ["device_tracker.phone", "on", false],
    ["binary_sensor.ada", "on", true],
    ["binary_sensor.ada", "off", false],
    ["group.ada", "home", true],
    ["group.ada", "not_home", false],
    ["input_boolean.ada", "off", false],
    ["sensor.ada", "12", undefined],
    ["person.ada", "unknown", undefined],
    ["binary_sensor.ada", "unavailable", undefined],
    ["group.ada", undefined, undefined],
  ])("%s %s: %s", (id, state, expected) => expect(meansHome(id, state)).toBe(expected));
});

describe("one person", () => {
  it("is where all sources say", () => {
    expect(said(ALL_HOME)).toBe("home, person.ada");
    expect(look(ALL_HOME)).toMatchObject({ chip: "Ada at home", lines: ["Home"] });
    const away = ada("not_home", "not_home", "not_home");
    expect(said(away)).toBe("away, person.ada");
    expect(look(away)).toMatchObject({ chip: "Ada away", lines: ["Away"] });
    expect(look(away, { language: "de" }).chip).toBe("Ada abwesend");
    expect(look(ALL_HOME, { language: "de" }).chip).toBe("Ada zu Hause");
  });

  it("keeps the name of a zone, in which nobody is at home", () => {
    const office = ada("Office", "Office", "not_home");
    expect(look(office)).toMatchObject({ chip: "Ada away", lines: ["Office"] });
    // Not where the person entity is not believed.
    const checks = { "person.ada": JUMPY };
    expect(look(office, { checks })).toMatchObject({ chip: "Ada away", lines: ["Away"] });
  });

  it("is nowhere while the sources are being checked", () => {
    const checks = { "device_tracker.wifi": undefined };
    expect(look(ALL_HOME, { checks })).toMatchObject({ chip: undefined, lines: ["–"] });
  });

  it("is unsure while good sources contradict each other", () => {
    const disputed = ada("home", "not_home", "home");
    expect(said(disputed)).toBe("unsure, disputed");
    expect(look(disputed)).toMatchObject({ chip: undefined, lines: ["Not sure"] });
    // Being used does not decide a contradiction.
    const checks = { "device_tracker.phone": { ...STEADY, automations: 3 } };
    expect(said(disputed, { checks })).toBe("unsure, disputed");
  });

  it("names the source that an automation uses", () => {
    const checks = { "device_tracker.wifi": { ...STEADY, automations: 1 } };
    expect(said(ALL_HOME, { checks })).toBe("home, device_tracker.wifi");
  });
});

describe("a source that is not believed", () => {
  it("changes too often, also when automations use it", () => {
    const at = (changes: number): string =>
      said(ada("not_home", "not_home", "home"), {
        checks: {
          "person.ada": { ...STEADY, changes, automations: 2 },
          "device_tracker.phone": { ...STEADY, changes },
        },
      });
    expect(at(MAX_CHANGES)).toBe("unsure, disputed");
    expect(at(MAX_CHANGES + 1)).toBe(
      "home, device_tracker.wifi, person.ada jumpy, device_tracker.phone jumpy",
    );
  });

  it.each<[string, SourceCheck]>([
    ["is missing", {}],
    ["is too short", { ...STEADY, days: MIN_DAYS - 0.1 }],
  ])("has a history that %s", (_, check) => {
    const checks = Object.fromEntries(
      ["person.ada", "device_tracker.phone", "device_tracker.wifi"].map((id) => [id, check]),
    );
    expect(first(ALL_HOME, { checks })).toMatchObject({ is: "unsure", isDisputed: false });
    expect(look(ALL_HOME, { checks }).chip).toBeUndefined();
    expect(said(ALL_HOME, { checks: { "person.ada": check } })).toBe(
      "home, device_tracker.phone, person.ada no_history",
    );
  });

  it("is enough with two days", () => {
    const check = { ...STEADY, days: MIN_DAYS };
    expect(said([person("ada", "home")], { checks: { "person.ada": check } })).toMatch(/^home/);
  });

  it.each(["unknown", "unavailable"])("is %s", (state) => {
    expect(said(ada("home", state, "home"))).toBe("home, person.ada, device_tracker.phone unknown");
    expect(said([person("ada", state)])).toBe("unsure, person.ada unknown");
  });

  it("is an old position, and so is the person that repeats it", () => {
    const old = (hours: number): FixtureEntity[] =>
      ada("home", "home", "not_home", hoursAgo(hours));
    expect(said(old(23.9))).toBe("unsure, disputed");
    expect(said(old(24.1))).toBe(
      "away, device_tracker.wifi, person.ada stale, device_tracker.phone stale",
    );
  });

  it("is never old in the network or as a helper", () => {
    const old = { updated: hoursAgo(1000) };
    const wifi = [person("ada", "home", ["wifi"], "wifi"), tracker("wifi", "home", old)];
    expect(said(wifi)).toBe("home, person.ada");
    expect(said([...wifi, template("ada_home", "off", old)])).toBe("away, binary_sensor.ada_home");
  });
});

describe("a helper", () => {
  const helper = (state: string): FixtureEntity =>
    combining("group.ada", state, ["device_tracker.phone", "device_tracker.wifi"]);
  const disputed = ada("not_home", "not_home", "home");

  it("wins over the person and its trackers, which do not contradict it", () => {
    expect(said([...disputed, helper("home")])).toBe("home, group.ada");
    expect(look([...disputed, helper("home")])).toMatchObject({
      chip: "Ada at home",
      lines: ["At home"],
    });
    expect(said([...ALL_HOME, helper("not_home")])).toBe("away, group.ada");
  });

  it("leaves it to them while it is not believed itself", () => {
    const at = (state: string, checks = {}): string =>
      said([...ALL_HOME, helper(state)], { checks });
    expect(at("unknown")).toBe("home, device_tracker.phone, group.ada unknown");
    expect(at("home", { "group.ada": JUMPY })).toBe("home, device_tracker.phone, group.ada jumpy");
  });

  it("is not contradicted by one that it combines", () => {
    const outer = combining("group.outer", "home", ["group.ada", "person.ada"]);
    expect(said([...disputed, helper("not_home"), outer])).toBe("home, group.outer");
    // Only while it can be believed.
    const checks = { "group.outer": JUMPY };
    expect(said([...disputed, helper("not_home"), outer], { checks })).toMatch(/^away, group.ada/);
  });

  it("is unsure beside another one, unless only one of them is used", () => {
    const two = [...disputed, helper("home"), template("ada_home", "off")];
    expect(said(two)).toBe("unsure, disputed");
    const used = { ...STEADY, automations: 1 };
    expect(said(two, { checks: { "binary_sensor.ada_home": used } })).toBe(
      "away, binary_sensor.ada_home",
    );
    const both = { "binary_sensor.ada_home": used, "group.ada": used };
    expect(said(two, { checks: both })).toBe("unsure, disputed");
  });
});

describe("a helper that is a tracker with a position", () => {
  const helper: FixtureEntity = {
    ...combining("device_tracker.ada", "home", ["device_tracker.phone", "device_tracker.wifi"]),
    updated: hoursAgo(1000),
  };
  helper.attributes!.source_type = "gps";
  const disputed = ada("not_home", "not_home", "home");

  it("is never too old, whether it was found or chosen", () => {
    expect(said([...disputed, helper])).toBe("home, device_tracker.ada");
    const topics = { presence: { "person.ada": helper.id } };
    expect(said([...disputed, helper], { topics })).toBe("home, device_tracker.ada");
  });

  it("makes the person that repeats it no older either", () => {
    const follower = person("ada", "home", ["ada"], "ada");
    const checks = { "device_tracker.ada": JUMPY };
    expect(said([follower, helper], { checks })).toMatch(/^home, person.ada/);
  });
});

describe("the choice of the user", () => {
  const choose = (source: string): TopicsConfig => ({ presence: { "person.ada": source } });
  const helper = combining("group.ada", "home", ["device_tracker.phone", "device_tracker.wifi"]);

  it("wins over everything, whatever the past of the source is", () => {
    const topics = choose("device_tracker.phone");
    for (const check of [JUMPY, {}, undefined])
      expect(
        said([...ada("home", "not_home", "home"), helper], {
          topics,
          checks: { "device_tracker.phone": check, "person.ada": undefined },
        }),
      ).toBe("away, device_tracker.phone");
  });

  it("may be any entity that says home or not", () => {
    const button: FixtureEntity = { id: "input_boolean.ada", state: "off" };
    expect(said([...ALL_HOME, button], { topics: choose(button.id) })).toBe(
      "away, input_boolean.ada",
    );
    expect(said(ALL_HOME, { topics: choose("sensor.gone") })).toBe("unsure, sensor.gone unknown");
  });

  it("does not count while the source says nothing or is old, and nothing takes its place", () => {
    const topics = choose("device_tracker.phone");
    expect(said([...ada("home", "unavailable", "home"), helper], { topics })).toBe(
      "unsure, device_tracker.phone unknown",
    );
    expect(said(ada("home", "home", "home", hoursAgo(25)), { topics })).toBe(
      "unsure, device_tracker.phone stale",
    );
  });

  it("needs no history", () => {
    const { all } = look([...ALL_HOME, person("ben", "home")], { topics: choose("person.ada") });
    expect(sourcesToCheck(all.map(({ person }) => person))).toEqual(["person.ben"]);
  });
});

describe("several people", () => {
  const trio = (...states: string[]): FixtureEntity[] =>
    ["ada", "ben", "cleo"].map((name, index) => person(name, states[index]!));

  it.each([
    [["home", "home", "not_home"], "2 at home", "2 zu Hause"],
    [["not_home", "Office", "not_home"], "Nobody at home", "Niemand zu Hause"],
    [["home", "unknown", "not_home"], "1 at home · 1 unsure", "1 zu Hause · 1 unsicher"],
    // "Nobody" would be more than is known.
    [["not_home", "unknown", "not_home"], "0 at home · 1 unsure", "0 zu Hause · 1 unsicher"],
    [["unknown", "unknown", "unavailable"], undefined, undefined],
  ])("%j: %s", (states, english, german) => {
    expect(look(trio(...states)).chip).toBe(english);
    expect(look(trio(...states), { language: "de" }).chip).toBe(german);
  });

  it("are counted in the forms of the language", () => {
    const one = trio("home", "unknown", "not_home");
    const two = trio("unknown", "unknown", "home");
    expect(look(one, { language: "pl" }).chip).toBe("1 w domu · 1 niepewna");
    expect(look(two, { language: "pl" }).chip).toBe("1 w domu · 2 niepewne");
    expect(look(two, { language: "fr" }).chip).toBe("1 à la maison · 2 incertains");
  });

  it("wait for each other", () =>
    expect(
      look(trio("home", "home", "home"), { checks: { "person.ben": undefined } }).chip,
    ).toBeUndefined());

  it("say nothing without anybody", () => expect(look([]).chip).toBeUndefined());
});
