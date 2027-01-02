import type { LitElement } from "lit";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { car, dog } from "../../test/companions";
import type { FixtureEntity } from "../../test/fixture";
import { contact } from "../../test/homes/parts";
import { everythingIn, find, findAll, mount, textOf, withState } from "../../test/mount";
import { combining, historyWith, person, tracker } from "../../test/presence";
import { topicHass } from "../../test/topics";
import type { TopicsConfig } from "../core/config";
import { discoveryFor } from "./base-card";
import { forgetPresenceChecks } from "../core/topics/presence-store";
import type { HomeAssistant } from "../core/types";

type Card = LitElement & { hass: HomeAssistant | undefined };
interface Question {
  type: string;
  entity_ids?: string[];
}

const NOW = new Date("2026-01-05T12:00:00Z");
const ADA = [
  person("ada", "home", ["phone", "wifi"], "wifi"),
  tracker("phone", "home", { type: "gps", updated: "2026-01-05T11:00:00Z" }),
  tracker("wifi", "home"),
];
const BEN = person("ben", "not_home");
const STEADY = { "person.ada": 4, "device_tracker.phone": 4, "device_tracker.wifi": 4 };

let questions: Question[];
const connected = (
  entities: FixtureEntity[],
  changes: Record<string, number> = { ...STEADY, "person.ben": 4 },
  language = "en",
): HomeAssistant => ({
  ...topicHass(entities, { hall: "Hall" }, language),
  callWS: (async (question: Question) => {
    if (question.type === "search/related") return { automation: ["automation.a"] };
    if (question.type !== "history/history_during_period") throw new Error("unknown command");
    questions.push(question);
    return historyWith(changes);
  }) as HomeAssistant["callWS"],
});
const card = (tag: string, hass: HomeAssistant, topics?: TopicsConfig, extra = {}): Promise<Card> =>
  mount<Card>(tag, {
    hass,
    config: {
      type: "",
      dashboard: { type: "custom:full-house", ...(topics && { topics }) },
      ...extra,
    },
  });
const settle = async (element: Card): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0);
  await element.updateComplete;
};
const chips = (element: Element): string[] => findAll(element, ".chip:not(.reserved)").map(textOf);
const reserved = (element: Element): string[] => findAll(element, ".chip.reserved").map(textOf);
const people = (element: Element): string[] =>
  findAll(element, ".line")
    .map(textOf)
    .filter((text) => /^(Ada|Ben)/.test(text));

beforeEach(() => {
  questions = [];
  vi.useFakeTimers({ now: NOW });
});
afterEach(() => {
  document.body.replaceChildren();
  forgetPresenceChecks();
  vi.useRealTimers();
});

describe("the chip for people", () => {
  it("appears once the sources were checked, also without anything for Security", async () => {
    const element = await card("fh-header-card", connected(ADA));
    expect(chips(element)).not.toContain("Ada at home");
    await settle(element);
    expect(chips(element)).toContain("Ada at home");
  });

  it("has its place kept free while the sources are being checked, so that no row is added", async () => {
    const element = await card("fh-header-card", connected(ADA));
    expect(reserved(element)).toContain("Ada at home");
    await settle(element);
    expect(reserved(element)).not.toContain("Ada at home");
  });

  it("has no place where nothing can be sure anyway", async () => {
    const element = await card("fh-header-card", connected([person("ada", "unknown")]));
    expect(reserved(element).join()).not.toContain("Ada");
    await settle(element);
    expect(chips(element).join()).not.toContain("Ada");
  });

  it("only tells, and does nothing when it is tapped", async () => {
    const element = await card("fh-header-card", connected(ADA, STEADY, "de"));
    await settle(element);
    const chip = findAll(element, ".chip").find((item) => textOf(item) === "Ada zu Hause")!;
    expect(chip.localName).not.toBe("button");
    chip.click();
    expect(document.querySelector("fh-popup")).toBeNull();
  });

  it("follows a position that grows too old without a new state", async () => {
    const phone = tracker("phone", "home", { type: "gps", updated: "2026-01-04T12:01:30Z" });
    const element = await card(
      "fh-header-card",
      connected([person("ada", "home", ["phone"], "phone"), phone]),
    );
    await settle(element);
    expect(chips(element)).toContain("Ada at home");
    await vi.advanceTimersByTimeAsync(120_000);
    await element.updateComplete;
    expect(chips(element)).not.toContain("Ada at home");
    const { states } = element.hass!;
    const fresh = { ...states["device_tracker.phone"]!, last_updated: "2026-01-05T12:02:00Z" };
    element.hass = { ...element.hass!, states: { ...states, "device_tracker.phone": fresh } };
    await element.updateComplete;
    expect(chips(element)).toContain("Ada at home");
  });

  it("goes with the people that are left out, not with the topic Security", async () => {
    const all = [...ADA, BEN, ...contact("door", "hall")];
    const hidden = await card("fh-header-card", connected(all), { hide: ["security"] });
    await settle(hidden);
    expect(chips(hidden)).toContain("1 at home");
    const less = await card("fh-header-card", connected(all), { leave_out: ["person.ben"] });
    await settle(less);
    expect(chips(less)).toContain("Ada at home");
  });

  it("asks nothing where it cannot appear", async () => {
    const all = [...ADA, ...contact("door", "hall")];
    for (const extra of [{ hide_chips: ["people"] }, { room: "hall" }]) {
      const element = await card("fh-header-card", connected(all), {}, extra);
      await settle(element);
      expect(chips(element)).not.toContain("Ada at home");
    }
    expect(questions).toEqual([]);
  });

  it("notices a helper whose members change", async () => {
    const group = combining("group.ada", "not_home", ["device_tracker.other"]);
    const element = await card(
      "fh-header-card",
      connected([...ADA, group], { ...STEADY, "group.ada": 4 }),
    );
    await settle(element);
    expect(chips(element)).toContain("Ada at home");
    element.hass = withState(element.hass!, "group.ada", "not_home", {
      entity_id: ["device_tracker.phone", "device_tracker.wifi"],
    });
    await element.updateComplete;
    await settle(element);
    expect(chips(element)).toContain("Ada away");
  });
});

describe("vehicles and animals beside the people", () => {
  const lines = (element: Element): string[] => findAll(element, ".line").map(textOf);
  const popupOf = (): Element => document.querySelector("fh-popup")!;
  const inList = (): string[] => lines(find(popupOf(), "fh-reading-list"));
  const openList = async (element: Card): Promise<void> => {
    find(element, "button.chip:has([icon='mdi:account-outline']), button.chip").click();
    await settle(popupOf() as Card);
    await settle(popupOf() as Card);
  };

  afterEach(() => document.querySelector("fh-popup")?.remove());

  it("are listed behind the chip, which counts only people", async () => {
    const element = await card("fh-header-card", connected([...ADA, ...car("home"), ...dog()]));
    await settle(element);
    expect(chips(element)).toContain("Ada at home");
    await openList(element);
    expect(inList()).toEqual(["Ada Home", "Roadster At home", "Rex At home"]);
  });

  it("have a way to them also where nothing is sure about people", async () => {
    const element = await card("fh-header-card", connected([person("ada", "unknown"), ...dog()]));
    await settle(element);
    expect(chips(element)).toContain("People");
  });

  it("do not make the chip a button without them, nor once they are left out", async () => {
    const topics = { leave_out: ["device_tracker.rex"] };
    const element = await card("fh-header-card", connected([...ADA, ...dog()]), topics);
    await settle(element);
    expect(findAll(element, "button.chip").map(textOf)).not.toContain("Ada at home");
  });

  it("stand below the people of Security, without the name of a zone", async () => {
    const hass = connected([
      ...contact("door", "hall"),
      ...ADA,
      ...car("Office"),
      ...dog("unknown"),
    ]);
    const element = await card("fh-security-card", hass);
    await settle(element);
    expect(lines(element)).toEqual(
      expect.arrayContaining(["Ada Home", "Roadster Away", "Rex Not sure"]),
    );
    expect(textOf(element)).not.toContain("Office");
  });

  it("say in their popup neither where they are nor where they were", async () => {
    const hass = connected([...contact("door", "hall"), ...ADA, ...car("Office")]);
    const element = await card("fh-security-card", hass);
    await settle(element);
    findAll(element, ".line")
      .find((line) => textOf(line).includes("Roadster"))!
      .click();
    const popup = popupOf() as Card;
    await settle(popup);
    expect(textOf(find(popup, "header"))).toContain("Roadster");
    expect(textOf(find(popup, "header .label"))).toBe("Away");
    expect(findAll(popup, ".details")).toEqual([]);
    const configs = findAll<Element & { config: unknown }>(popup, "fh-embedded-card");
    const shown = JSON.stringify(configs.map(({ config }) => config));
    expect(shown).toContain("sensor.roadster_odometer");
    expect(shown).not.toMatch(/history-graph|address|route|device_tracker/);
    expect(everythingIn(popup)).not.toMatch(/Office|Secret/);
  });
});

describe("a router with the trackers of its network", () => {
  const config = { type: "custom:full-house" };
  const beside = (name: string, type: string): FixtureEntity =>
    tracker(name, "home", { type, device: "router" });
  const trackers = (hass: HomeAssistant): string[] =>
    discoveryFor(hass, config).presence.persons[0]!.trackers;
  const network = (type: string): HomeAssistant =>
    connected([person("ada", "home", ["wifi"]), beside("wifi", type), beside("switch", type)]);
  const OWN = ["device_tracker.wifi"];

  it("gives only the assigned one, whether or not it can be reached", () => {
    const reached = network("router");
    expect(trackers(reached)).toEqual(OWN);
    const silent = ["wifi", "switch"].reduce(
      (hass, name) =>
        withState(hass, `device_tracker.${name}`, "unavailable", { source_type: undefined }),
      reached,
    );
    expect(trackers(silent)).toEqual(OWN);
  });

  it("is noticed when its trackers say only later what they are", () => {
    const both = [...OWN, "device_tracker.switch"];
    const byType = network("bluetooth");
    expect(trackers(byType)).toEqual(both);
    const router = { source_type: "router" };
    const wifi = withState(byType, "device_tracker.wifi", "home", router);
    expect(trackers(withState(wifi, "device_tracker.switch", "home", router))).toEqual(OWN);
    const byAddress = network("bluetooth");
    expect(trackers(byAddress)).toEqual(both);
    const first = withState(byAddress, "device_tracker.wifi", "home", { mac: "00:00:5E:00:53:01" });
    const second = { mac: "00:00:5E:00:53:02" };
    expect(trackers(withState(first, "device_tracker.switch", "home", second))).toEqual(OWN);
  });
});

describe("what a person's sources are", () => {
  const OWN = ["device_tracker.phone", "device_tracker.wifi"];
  const HOME = connected([
    person("ada", "home", ["phone", "wifi", "tablet"]),
    tracker("phone", "home", { type: "gps" }),
    tracker("wifi", "home"),
    tracker("tablet", "home"),
    tracker("watch", "home"),
    combining("group.ada", "home", OWN),
    combining("group.both", "home", OWN),
    combining("binary_sensor.ada", "on", OWN),
  ]);
  /** Only the states change; Home Assistant lists some entities in no registry. */
  const without = (hass: HomeAssistant, ...ids: string[]): HomeAssistant => ({
    ...hass,
    states: Object.fromEntries(Object.entries(hass.states).filter(([id]) => !ids.includes(id))),
  });
  const members = (id: string, entity_id?: string[]): HomeAssistant =>
    withState(HOME, id, "home", { entity_id });

  it.each<[string, HomeAssistant, HomeAssistant]>([
    [
      "a person gets another tracker",
      HOME,
      withState(HOME, "person.ada", "home", { device_trackers: [...OWN, "device_tracker.watch"] }),
    ],
    ["a group is edited", members("group.ada", ["device_tracker.watch"]), HOME],
    ["a group reports its members later", members("group.ada"), HOME],
    ["a helper reports its members later", members("binary_sensor.ada"), HOME],
    ["a group appears", without(HOME, "group.ada"), HOME],
    ["a group disappears", HOME, without(HOME, "group.ada")],
    ["a group replaces an equal one", without(HOME, "group.both"), without(HOME, "group.ada")],
    ["a helper appears", without(HOME, "binary_sensor.ada"), HOME],
    ["a helper disappears", HOME, without(HOME, "binary_sensor.ada")],
    ["a tracker appears", without(HOME, "device_tracker.wifi"), HOME],
    ["a tracker disappears", HOME, without(HOME, "device_tracker.wifi")],
    [
      "a tracker replaces an equal one",
      without(HOME, "device_tracker.tablet"),
      without(HOME, "device_tracker.wifi"),
    ],
  ])("is noticed when %s, and when that is undone", (_, before, after) => {
    const config = { type: "custom:full-house" };
    const sources = (hass: HomeAssistant, asked = config): unknown =>
      discoveryFor(hass, asked).presence;
    // A configuration that was never asked about has nothing to remember.
    const [first, second] = [before, after].map((hass) => sources(hass, { ...config }));
    expect(second).not.toEqual(first);
    expect(sources(before)).toEqual(first);
    expect(sources(after)).toEqual(second);
    expect(sources(before)).toEqual(first);
  });
});

describe("the people of Security", () => {
  const HOME = [...contact("door", "hall"), ...ADA, BEN];

  it("have a dash while they are checked, and share the question with the header", async () => {
    const hass = connected(HOME, { ...STEADY, "person.ben": 46 });
    const element = await card("fh-security-card", hass);
    const header = await card("fh-header-card", hass);
    expect(people(element)).toEqual(["Ada –", "Ben –"]);
    await settle(element);
    await settle(header);
    expect(people(element)).toEqual(["Ada Home", "Ben Not sure"]);
    expect(chips(header)).toContain("1 at home · 1 unsure");
    expect(questions).toHaveLength(1);
    expect(questions[0]!.entity_ids).toEqual([
      "person.ada",
      "device_tracker.phone",
      "device_tracker.wifi",
      "person.ben",
    ]);
  });

  it("say what the source says that the user chose", async () => {
    const hass = connected(HOME, { ...STEADY, "person.ben": 46 });
    const presence = { "person.ben": "person.ben" };
    const element = await card("fh-security-card", hass, { presence });
    await settle(element);
    expect(people(element)).toEqual(["Ada Home", "Ben Away"]);
    expect(questions[0]!.entity_ids!).not.toContain("person.ben");
  });
});

describe("the people of What was found", () => {
  const said = (element: Element): string =>
    textOf(findAll(element, "li.item .label:not([aria-hidden=true])")[0]!);
  /** What keeps the space of the line, whatever its text says. */
  const space = (element: Element): string => textOf(find(element, ".texts > .space"));

  it("follow their sources and the clock while the page is open, in the same space", async () => {
    const phone = tracker("phone", "home", { type: "gps", updated: "2026-01-04T12:01:30Z" });
    const element = await card("fh-found-card", connected([ADA[0]!, phone, ADA[2]!]));
    await settle(element);
    const before = space(element);
    expect(said(element)).toBe(
      "Person · Source: Person in Home Assistant · Used by an automation or a helper",
    );
    element.hass = withState(element.hass!, "device_tracker.wifi", "not_home");
    await element.updateComplete;
    expect(said(element)).toContain("the sources contradict each other");
    await vi.advanceTimersByTimeAsync(120_000);
    await element.updateComplete;
    expect(said(element)).toContain("Phone: no new position for more than a day");
    expect(space(element)).toBe(before);
    // It has room for the longest that can be said of each source.
    expect(before.length).toBeGreaterThan(said(element).length);
    expect(before).toContain("Phone: no new position for more than a day");
    expect(before).toContain("Wifi: says nothing right now");
  });

  it("have a button for each source, which says at once what is read then", async () => {
    window.history.replaceState(null, "", "/my-home/topic-found");
    let saved: { strategy: { type: string; topics?: TopicsConfig } } = {
      strategy: { type: "custom:full-house" },
    };
    const hass = connected(ADA, { ...STEADY, "device_tracker.phone": 46, "person.ada": 46 });
    const { callWS } = hass;
    hass.user = { is_admin: true };
    hass.callWS = (async (message: { type: string; config?: typeof saved }) => {
      if (message.type === "lovelace/config") return structuredClone(saved);
      if (message.type !== "lovelace/config/save") return callWS!(message as never);
      saved = structuredClone(message.config!);
      return null;
    }) as HomeAssistant["callWS"];
    const element = await card("fh-found-card", hass);
    await settle(element);
    await settle(element);
    expect(said(element)).toMatch(
      /^Person · Source: Wifi · Used by an automation .* 46 times in 7 days$/,
    );
    const phone = find(element, 'button[aria-label="Phone: Ada"]');
    phone.click();
    await settle(element);
    expect(said(element)).toBe("Person · Source: Phone · Chosen by you");
    expect(phone.getAttribute("aria-pressed")).toBe("true");
    expect(saved.strategy.topics).toEqual({ presence: { "person.ada": "device_tracker.phone" } });
    find(element, 'button[aria-label="Automatic: Ada"]').click();
    await settle(element);
    expect(saved.strategy.topics).toBeUndefined();
  });
});
