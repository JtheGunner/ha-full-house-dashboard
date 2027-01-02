import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fixtureHass,
  lampWithSwitch,
  LIGHT_PAIRS,
  PAIR,
  type FixtureEntity,
} from "../../test/fixture";
import { HOMES } from "../../test/homes";
import { largeHome } from "../../test/homes/large-home";
import {
  browser,
  contact,
  level,
  list,
  machine,
  many,
  reading,
  single,
  socket,
  vacuum,
} from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { person, template, tracker } from "../../test/presence";
import type { FullHouseConfig, TopicsConfig } from "../core/config";
import { forgetDashboards, noteDashboard } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import { toYaml } from "../core/yaml";
import type { FullHousePopup } from "../popup/popup";
import type { FoundCard } from "./found-card";

const type = "custom:full-house";
const PAGE = "/my-home/topic-found";
const AREAS = { hall: "Hall", kitchen: "Kitchen" };

/** Invented devices whose entities have the names a person would give them. */
const named = (entity: FixtureEntity, name: string): FixtureEntity => ({
  ...entity,
  attributes: { ...entity.attributes, friendly_name: name },
});
const door = (name: string): FixtureEntity => named(contact(name.toLowerCase(), "hall")[0]!, name);
const DOORS = [door("Front"), door("Back")];
const FILTER = named(level("filter", "hood", "kitchen"), "Hood filter");
const TICKETS = named(list("tickets", 0), "Tickets");
const ENTITIES = [...DOORS, FILTER, TICKETS];

type Saved = {
  strategy?: FullHouseConfig;
  full_house?: Partial<FullHouseConfig>;
  views?: unknown[];
};

/** What Home Assistant keeps, and how it answers. */
class Server {
  saved: Saved;
  /** Thrown instead of saving. */
  failure: unknown;
  readonly sent: string[] = [];

  constructor(topics?: TopicsConfig) {
    this.saved = { strategy: { type, ...(topics && { topics }) } };
  }

  readonly callWS = (async ({ type, config }: { type: string; config?: Saved }) => {
    this.sent.push(type);
    const answer = structuredClone(this.saved);
    await Promise.resolve();
    if (type === "lovelace/config") return answer;
    if (type !== "lovelace/config/save") throw new Error("unknown command");
    if (this.failure) throw this.failure;
    this.saved = structuredClone(config!);
    return null;
  }) as HomeAssistant["callWS"];

  get topics(): TopicsConfig | undefined {
    return (this.saved.strategy ?? this.saved.full_house)?.topics;
  }
}

const connect = (hass: HomeAssistant, server: Server, isAdmin = true): HomeAssistant => ({
  ...hass,
  user: { is_admin: isAdmin },
  callWS: server.callWS,
});
const show = (hass: HomeAssistant, dashboard: FullHouseConfig): Promise<FoundCard> =>
  mount<FoundCard>("fh-found-card", { hass, config: { type: "", dashboard } });
const settle = async (element: FoundCard): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve));
  await element.updateComplete;
};

async function open(
  entities: FixtureEntity[] = ENTITIES,
  { server = new Server(), isAdmin = true, language = "en" } = {},
): Promise<{ element: FoundCard; server: Server; hass: HomeAssistant }> {
  const hass = connect(fixtureHass(AREAS, entities, language), server, isAdmin);
  const element = await show(hass, server.saved.strategy ?? { type });
  await settle(element);
  return { element, server, hass };
}

/** Home Assistant draws the dashboard anew after it was saved, with other elements. */
async function drawnAnew(element: FoundCard, server: Server): Promise<FoundCard> {
  const { hass } = element;
  element.remove();
  const next = await show(hass!, server.saved.strategy!);
  await settle(next);
  return next;
}

const headings = (element: Element): string[] => findAll(element, "h2, h3").map(textOf);
const items = (element: Element): HTMLElement[] => findAll(element, "li.item");
const visible = (item: Element): string => {
  const copy = item.cloneNode(true) as Element;
  copy.querySelectorAll("[aria-hidden=true]").forEach((part) => part.remove());
  return textOf(copy);
};
const names = (element: Element): string[] =>
  items(element).map((item) => textOf(item.querySelector(".name")!));
const itemOf = (element: Element, name: string): HTMLElement =>
  items(element).find((item) => textOf(item.querySelector(".name")!) === name)!;
const button = (element: Element, label: string): HTMLButtonElement =>
  find<HTMLButtonElement>(element, `button[aria-label="${label}"]`);
const labels = (element: Element): (string | null)[] =>
  findAll(element, ".choices button").map((item) => item.getAttribute("aria-label"));
const press = async (element: FoundCard, label: string): Promise<void> => {
  button(element, label).click();
  await settle(element);
};
const openLeftOut = async (element: FoundCard): Promise<void> => {
  find(element, "h2 button").click();
  await element.updateComplete;
};

beforeEach(() => window.history.replaceState(null, "", PAGE));
afterEach(() => {
  // Leaving the page as Home Assistant does it: first the address, then the elements.
  window.history.replaceState(null, "", "/");
  window.dispatchEvent(new Event("location-changed"));
  document.body.replaceChildren();
  forgetDashboards();
});

describe("the panel at the end of the page", () => {
  const spaceBelow = (element: Element): string =>
    find(element, ".page").style.getPropertyValue("--space-below").trim();

  it("stays above the bar where the topics bring one", async () => {
    expect(spaceBelow((await open()).element)).toBe("84px");
    expect(spaceBelow((await open([FILTER])).element)).toBe("14px");
    const server = new Server({ hide: ["security"] });
    expect(spaceBelow((await open(ENTITIES, { server })).element)).toBe("14px");
  });

  it("asks the page itself once the dashboard is edited by hand", async () => {
    const after = async (cards: object[]): Promise<string> => {
      forgetDashboards();
      const server = new Server();
      const views = ["home", "topic-security", "topic-found"].map((path) => ({ path, cards }));
      server.saved = { full_house: {}, views };
      return spaceBelow((await open(ENTITIES, { server })).element);
    };
    const pages = ["home", "topic-security"].map((path) => ({ title: path, path }));
    expect(await after([])).toBe("14px");
    expect(await after([{ type: "custom:fh-navigation-card", pages }])).toBe("84px");
  });
});

describe("fh-found-card", () => {
  it("shows what is shown, unsure and left out, each with its reason", async () => {
    const { element } = await open();
    expect(headings(element)).toEqual(["Shown", "Security", "Unsure", "Left out · 1"]);
    expect(items(element).map(visible)).toEqual([
      "Front Can stand open · Hall Leave out",
      "Back Can stand open · Hall Leave out",
      expect.stringMatching(/^Hood filter Is this what is left .* What is left What is used up/),
    ]);
  });

  it("keeps what is left out closed, says how much it is, and draws it only when opened", async () => {
    const { element } = await open();
    const toggle = find(element, "h2 button");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(names(element)).not.toContain("Tickets");
    await openLeftOut(element);
    expect(find(element, "h2 button").getAttribute("aria-expanded")).toBe("true");
    expect(visible(itemOf(element, "Tickets"))).toMatch(
      /You cannot both add and delete tasks.* Show$/,
    );
  });

  it("gives everything that opens the same form, with an icon and an arrow", async () => {
    const element = await show(connect(largeHome(), new Server()), { type });
    await openLeftOut(element);
    const openers = findAll(element, "[aria-expanded]");
    expect(openers.length).toBeGreaterThan(1);
    for (const opener of openers) {
      expect(opener.matches("button.bundle")).toBe(true);
      expect(opener.firstElementChild!.matches(".icon")).toBe(true);
      expect(opener.lastElementChild!.matches("ha-icon.arrow")).toBe(true);
    }
  });

  it("lets lines of the same kind stand together", async () => {
    const server = new Server();
    const hass = connect(largeHome(), server);
    const element = await show(hass, { type });
    await openLeftOut(element);
    const bundle = findAll(element, "li .bundle").find((item) => textOf(item).includes("83"))!;
    expect(textOf(bundle)).toMatch(/^83 to-do lists of the same kind To-do list · You cannot/);
    expect(names(element).filter((name) => name.includes("tickets"))).toHaveLength(0);
    bundle.click();
    await element.updateComplete;
    expect(names(element).filter((name) => name.includes("tickets"))).toHaveLength(83);
  });

  it.each([
    ["en", "6 sources", "6 browsers of the same kind"],
    ["de", "6 Quellen", "6 Browser derselben Art"],
    ["ru", "6 источников", "6 браузеров одного типа"],
  ])(
    "counts sources and browsers that stand together in %s",
    async (language, sources, browsers) => {
      const meters = many(6, (index) =>
        reading("power", `meter${index}`, "", { platform: "mqtt" }),
      );
      const screens = many(6, (index) => ({
        ...browser()[0]!,
        id: `media_player.screen${index}`,
        device: `screen${index}`,
      }));
      const server = new Server({ fields: { energy: "show" } });
      const { element } = await open([...meters, ...screens], { server, language });
      await openLeftOut(element);
      expect(findAll(element, "li .bundle:not(.rest) .name").map(textOf)).toEqual([
        sources,
        browsers,
      ]);
    },
  );

  it("counts the rest, which can be opened as well", async () => {
    const element = await show(connect(largeHome(), new Server()), { type });
    const rest = find(element, ".rest");
    expect(textOf(rest)).toContain("1502 further values of 3 integrations and 55 without one");
    rest.click();
    await element.updateComplete;
    expect(findAll(element, ".source").map(textOf)).toEqual([
      "repositories 1000 Add",
      "builds 500 Add",
      "Without an integration 55 Add",
      "servers 2 Add",
    ]);
  });

  it("asks Home Assistant for the names of integrations once the rest is opened", async () => {
    const hass = connect(largeHome(), new Server());
    const names: Record<string, string> = { "component.builds.title": "Build server" };
    const load = vi.fn(async () => (key: string) => names[key] ?? "");
    const element = await show({ ...hass, loadBackendTranslation: load }, { type });
    expect(load).not.toHaveBeenCalled();
    const rest = find(element, ".rest");
    for (let press = 0; press < 3; press++) {
      rest.click();
      await settle(element);
    }
    expect(load).toHaveBeenCalledExactlyOnceWith("title");
    expect(findAll(element, ".source").map(textOf)).toContain("Build server 500 Add");
  });

  it("shows names that arrive after Home Assistant has drawn the page anew", async () => {
    const hass = connect(largeHome(), new Server());
    let arrive: (localize: (key: string) => string) => void = () => undefined;
    const load = (): Promise<(key: string) => string> =>
      new Promise((resolve) => (arrive = resolve));
    const old = await show({ ...hass, loadBackendTranslation: load }, { type });
    find(old, ".rest").click();
    old.remove();
    const element = await show({ ...hass, loadBackendTranslation: load }, { type });
    expect(findAll(element, ".source").map(textOf)).toContain("builds 500 Add");
    arrive((key) => (key === "component.builds.title" ? "Build server" : ""));
    await settle(element);
    expect(findAll(element, ".source").map(textOf)).toContain("Build server 500 Add");
  });

  it.each([
    ["later", () => Promise.reject(new Error("offline"))],
    [
      "at once",
      () => {
        throw new Error("changed");
      },
    ],
  ])("lists integrations by their domain when loading names fails %s", async (_when, load) => {
    const hass = connect(largeHome(), new Server());
    const element = await show({ ...hass, loadBackendTranslation: load }, { type });
    find(element, ".rest").click();
    await settle(element);
    expect(findAll(element, ".source").map(textOf)).toContain("builds 500 Add");
  });

  it("says so when nothing was found, and that one device gets no topic", async () => {
    const nothing = await show(HOMES.empty!(), { type });
    expect(textOf(find(nothing, ".page"))).toMatch(/Nothing has been found for the topics yet/);
    expect(headings(nothing)).toEqual([]);
    nothing.remove();
    const alone = await show(HOMES.smallFlat!(), { type });
    expect(textOf(find(alone, ".page"))).toMatch(/A single device gets no topic of its own/);
  });

  it("puts what is shown under the name of its page", async () => {
    const { element } = await open([...vacuum("robot", "hall"), ...DOORS]);
    expect(headings(element)).toEqual(["Shown", "Security"]);
    expect(items(element)).toHaveLength(3);
    element.remove();
    const alone = await show(fixtureHass(AREAS, [DOORS[0]!]), { type });
    expect(headings(alone)).toEqual(["Shown"]);
    expect(items(alone)).toHaveLength(1);
  });

  it("opens the device in question from its name", async () => {
    const { element } = await open();
    itemOf(element, "Hood filter").querySelector<HTMLElement>("button.words")!.click();
    expect(document.querySelector<FullHousePopup>("fh-popup")!.stack).toMatchObject([
      { entityId: "sensor.hood_filter" },
    ]);
  });

  it("never takes a name for HTML", async () => {
    const { element } = await open([...DOORS, named(FILTER, "<img src=x>")]);
    expect(names(element)).toContain("<img src=x>");
    expect(findAll(element, "img")).toHaveLength(0);
  });

  it("is not drawn by states", async () => {
    const { element, hass } = await open();
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    element.hass = withState(hass, "binary_sensor.front", "on");
    await element.updateComplete;
    expect(render).not.toHaveBeenCalled();
  });

  it("speaks German", async () => {
    const { element } = await open(ENTITIES, { language: "de" });
    expect(headings(element)).toEqual(["Angezeigt", "Sicherheit", "Unsicher", "Weggelassen · 1"]);
    expect(labels(element)[0]).toBe("Weglassen: Front");
  });
});

describe("a choice on fh-found-card", () => {
  it("is saved at once, and the line stays in its place with its new state", async () => {
    const { element, server } = await open();
    const before = names(element);
    button(element, "Leave out: Front").click();
    await element.updateComplete;
    // Shown before Home Assistant has answered.
    expect(visible(itemOf(element, "Front"))).toBe("Front Now left out Show");
    await settle(element);
    expect(server.topics).toEqual({ leave_out: ["binary_sensor.front"] });
    expect(names(element)).toEqual(before);
    await press(element, "Show: Front");
    expect(server.topics).toEqual({ show: ["binary_sensor.front"] });
    expect(visible(itemOf(element, "Front"))).toBe("Front Can stand open · Hall Leave out");
  });

  it("keeps the space of both texts and labels, so that nothing moves", async () => {
    const { element } = await open();
    await press(element, "Leave out: Front");
    const item = itemOf(element, "Front");
    expect(textOf(item.querySelector(".label[aria-hidden=true]")!)).toBe("Can stand open · Hall");
    expect(button(element, "Show: Front").dataset.other).toBe("Leave out");
    expect(headings(element)).toEqual(["Shown", "Security", "Unsure", "Left out · 1"]);
  });

  it("answers what a level means, and marks the answer", async () => {
    const { element, server } = await open();
    const pressed = (): unknown[] =>
      ["What is left", "What is used up", "Leave out"].map((label) =>
        button(element, `${label}: Hood filter`).getAttribute("aria-pressed"),
      );
    expect(pressed()).toEqual(["false", "false", "false"]);
    await press(element, "What is used up: Hood filter");
    expect(server.topics).toEqual({ show: ["sensor.hood_filter"], used: ["sensor.hood_filter"] });
    expect(pressed()).toEqual(["false", "true", "false"]);
    expect(visible(itemOf(element, "Hood filter"))).toContain("Now shown in: Security");
    await press(element, "Leave out: Hood filter");
    expect(pressed()).toEqual(["false", "false", "true"]);
    const count = server.sent.length;
    await press(element, "Leave out: Hood filter");
    expect(server.sent).toHaveLength(count);
  });

  it("lists sockets without a switch, and says what a switch would do", async () => {
    const oven: FixtureEntity[] = [
      {
        id: "sensor.oven",
        device: "oven",
        area: "kitchen",
        attributes: { device_class: "enum", options: ["off", "running", "finished"] },
      },
      level("progress", "oven", "kitchen", { category: undefined }),
    ];
    const plug = socket("coffee", "kitchen").map((entity) => named(entity, "Coffee maker"));
    const { element, server } = await open([...oven, ...plug, ...DOORS]);
    expect(headings(element)).toContain("Sockets of machines");
    expect(textOf(find(element, ".page"))).toContain("one tap switches without a question");
    await press(element, "Add a switch: Coffee maker");
    expect(server.topics).toEqual({ switchable: ["switch.coffee"] });
    await press(element, "Remove the switch: Coffee maker");
    expect(server.topics).toBeUndefined();
  });

  it("lists the switch of a machine that measures its own power", async () => {
    const own = socket("washer", "kitchen").map((entity) => named(entity, "Washer power"));
    const { element, server } = await open([...machine("washer", "miele", "kitchen"), ...own]);
    expect(textOf(find(element, ".page"))).toContain("switch a machine themselves");
    await press(element, "Add a switch: Washer power");
    expect(server.topics).toEqual({ switchable: ["switch.washer"] });
  });

  it("saves two that follow each other at once", async () => {
    const { element, server } = await open();
    button(element, "Leave out: Front").click();
    button(element, "Leave out: Back").click();
    await settle(element);
    expect(server.topics).toEqual({ leave_out: ["binary_sensor.front", "binary_sensor.back"] });
    expect(visible(itemOf(element, "Back"))).toMatch(/Now left out/);
  });

  it("shows an error at its line and returns, and the next one works", async () => {
    const { element, server } = await open();
    server.failure = { message: "Disk full" };
    button(element, "Leave out: Front").click();
    button(element, "Leave out: Back").click();
    await settle(element);
    expect(visible(itemOf(element, "Front"))).toBe("Front Not saved, see below Leave out");
    expect(itemOf(element, "Front").classList.contains("warning")).toBe(true);
    expect(textOf(find(element, "[role=alert]"))).toBe("Not saved: Disk full");
    server.failure = undefined;
    await press(element, "Leave out: Front");
    expect(server.topics).toEqual({ leave_out: ["binary_sensor.front"] });
    expect(visible(itemOf(element, "Front"))).toMatch(/Now left out/);
    expect(visible(itemOf(element, "Back"))).toMatch(/Not saved/);
  });

  it("returns to the choice before, if only the later one of a line fails", async () => {
    const { element, server } = await open();
    await press(element, "Leave out: Front");
    server.failure = { message: "Disk full" };
    await press(element, "Show: Front");
    expect(server.topics).toEqual({ leave_out: ["binary_sensor.front"] });
    expect(labels(element)[0]).toBe("Show: Front");
    server.failure = undefined;
    button(element, "Show: Front").click();
    await element.updateComplete;
    button(element, "Leave out: Front").click();
    await settle(element);
    expect(server.topics).toEqual({ leave_out: ["binary_sensor.front"] });
    const next = await drawnAnew(element, server);
    expect(visible(itemOf(next, "Front"))).toBe("Front Now left out Show");
  });

  it("shows the lines to copy where the dashboard is a file, and goes on collecting", async () => {
    const server = new Server({ hide: ["today"] });
    server.failure = { message: "Not supported" };
    const { element } = await open(ENTITIES, { server });
    await press(element, "Leave out: Front");
    expect(visible(itemOf(element, "Front"))).toBe("Front Not saved, see below Show");
    expect(textOf(find(element, "[role=alert]"))).toMatch(/kept in a YAML file.* under strategy:/);
    expect(find(element, "pre").textContent).toBe(
      "  topics:\n    hide:\n      - today\n    leave_out:\n      - binary_sensor.front",
    );
    await press(element, "What is left: Hood filter");
    expect(find(element, "pre").textContent).toContain("show:\n      - sensor.hood_filter");
    await press(element, "Show: Front");
    await press(element, "Leave out: Hood filter");
    expect(find(element, "pre").textContent).toContain("leave_out:\n      - sensor.hood_filter");
  });

  describe("for people", () => {
    const PEOPLE = [
      person("ada", "home", ["phone", "wifi"], "wifi"),
      tracker("phone", "home", { type: "gps" }),
      tracker("wifi", "home"),
      person("ben", "home"),
      template("somebody", "on"),
    ];
    const PHONE = { "person.ada": "device_tracker.phone" };
    const SOMEBODY = "binary_sensor.somebody";
    const LEFT = { leave_out: ["person.ada"] };
    /** The buttons of a person, or those for a helper. */
    const pressed = (element: Element, name: string): (string | null)[] =>
      [...itemOf(element, name).querySelectorAll('button[aria-pressed="true"]')].map((item) =>
        textOf(item),
      );
    const isOut = (element: Element): boolean =>
      labels(element).includes("Show: Ada") && button(element, "Phone: Ada").disabled;

    /** What is pressed, and the topics that follow from it, from these on. */
    const CASES: [string, TopicsConfig, string[], TopicsConfig][] = [
      ["show, source", LEFT, ["Show: Ada", "Phone: Ada"], { presence: PHONE }],
      ["source, leave out", {}, ["Phone: Ada", "Leave out: Ada"], { presence: PHONE, ...LEFT }],
      [
        "source, leave out, show",
        {},
        ["Phone: Ada", "Leave out: Ada", "Show: Ada"],
        { presence: PHONE },
      ],
      [
        "source, automatic, leave out",
        {},
        ["Phone: Ada", "Automatic: Ada", "Leave out: Ada"],
        LEFT,
      ],
      [
        "another source",
        { presence: PHONE },
        ["Wifi: Ada", "Leave out: Ada", "Show: Ada", "Person in Home Assistant: Ada"],
        { presence: { "person.ada": "person.ada" } },
      ],
      [
        "two people",
        {},
        ["Phone: Ada", "Person in Home Assistant: Ben", "Leave out: Ada"],
        { presence: { ...PHONE, "person.ben": "person.ben" }, ...LEFT },
      ],
      [
        "a helper for one, then for the other",
        {},
        ["Ada: Somebody", "Ben: Somebody"],
        { presence: { "person.ben": SOMEBODY } },
      ],
      [
        "a helper for one, who leaves it",
        {},
        ["Ada: Somebody", "Automatic: Ada", "Leave out: Ben"],
        { leave_out: ["person.ben"] },
      ],
      [
        "a helper for one, then for nobody",
        {},
        ["Ada: Somebody", "Leave out: Somebody"],
        { leave_out: [SOMEBODY] },
      ],
    ];

    it.each(CASES)("saves all of it: %s", async (_, topics, presses, expected) => {
      const server = new Server(topics);
      const { element } = await open(PEOPLE, { server });
      if (topics.leave_out) await openLeftOut(element);
      for (const label of presses) await press(element, label);
      expect(server.topics).toEqual(Object.keys(expected).length > 0 ? expected : undefined);
      expect(isOut(element)).toBe(expected.leave_out?.includes("person.ada") ?? false);
      expect(findAll(element, "[role=alert]")).toHaveLength(0);
    });

    it.each(CASES)("collects all of it for a file: %s", async (_, topics, presses, expected) => {
      const server = new Server(topics);
      server.failure = { message: "Not supported" };
      const { element } = await open(PEOPLE, { server });
      if (topics.leave_out) await openLeftOut(element);
      for (const label of presses) await press(element, label);
      expect(find(element, "pre").textContent).toBe(toYaml({ topics: expected }, "  "));
      expect(isOut(element)).toBe(expected.leave_out?.includes("person.ada") ?? false);
    });

    it("says that a source was not saved, although leaving the person out was", async () => {
      const server = new Server();
      const { element } = await open(PEOPLE, { server });
      const { callWS } = server;
      let count = 0;
      element.hass = {
        ...element.hass!,
        callWS: (async (message: { type: string }) => {
          if (message.type === "lovelace/config/save" && ++count === 1)
            throw { message: "Disk full" };
          return callWS!(message as never);
        }) as HomeAssistant["callWS"],
      };
      await element.updateComplete;
      button(element, "Phone: Ada").click();
      await element.updateComplete;
      button(element, "Leave out: Ada").click();
      await settle(element);
      expect(server.topics).toEqual(LEFT);
      expect(textOf(find(element, "[role=alert]"))).toContain("Disk full");
      expect(isOut(element)).toBe(true);
      await press(element, "Show: Ada");
      expect(pressed(element, "Ada")).toEqual(["Automatic"]);
      await press(element, "Phone: Ada");
      expect(server.topics).toEqual({ presence: PHONE });
      expect(pressed(element, "Ada")).toEqual(["Phone"]);
      expect(findAll(element, "[role=alert]")).toHaveLength(0);
    });

    it("goes back to the source before when another one is not saved", async () => {
      const server = new Server();
      const { element } = await open(PEOPLE, { server });
      await press(element, "Phone: Ada");
      server.failure = { message: "Disk full" };
      await press(element, "Wifi: Ada");
      expect(pressed(element, "Ada")).toEqual(["Phone"]);
      expect(visible(itemOf(element, "Ada"))).toContain("Not saved, see below");
      await press(element, "Ada: Somebody");
      expect(pressed(element, "Somebody")).toEqual([]);
      expect(pressed(element, "Ada")).toEqual(["Phone"]);
      expect(server.topics).toEqual({ presence: PHONE });
    });
  });

  it("waits until the saved dashboard is known, without another look", async () => {
    const server = new Server();
    const hass = connect(fixtureHass(AREAS, ENTITIES), server);
    const element = await show(hass, { type });
    const states = (): unknown[] =>
      findAll<HTMLButtonElement>(element, ".choices button").map(({ disabled, className }) => [
        disabled,
        className,
      ]);
    expect(states()).toHaveLength(5);
    expect(states()).toEqual(Array(5).fill([true, "asks waiting"]));
    await settle(element);
    expect(states()).toEqual(Array(5).fill([false, "asks"]));
  });

  it("is not offered to somebody who is no administrator", async () => {
    const { element } = await open(ENTITIES, { isAdmin: false });
    expect(findAll(element, ".choices button")).toHaveLength(0);
    expect(textOf(find(element, ".page"))).toContain("Only administrators can change it");
    expect(items(element)).toHaveLength(3);
  });

  it("is not offered where the dashboard has no settings, and the page says why", async () => {
    const server = new Server();
    server.saved = { views: [] };
    const { element } = await open(ENTITIES, { server });
    expect(findAll(element, ".choices button")).toHaveLength(0);
    expect(textOf(find(element, ".page"))).toContain("has no settings of its own");
  });
});

describe("a choice after Home Assistant has taken control", () => {
  const tile = (topic: string): object => ({ type: "custom:fh-topic-card", topic });
  const TODAY = { type: "custom:fh-today-card" };
  const takenOver = (cards: object[], topics?: TopicsConfig): Server => {
    const server = new Server();
    server.saved = { full_house: { ...(topics && { topics }) }, views: [{ cards }] };
    return server;
  };
  const CALENDAR = named(single("calendar", "family"), "Family");

  it("is saved with the settings and applies at once, without a new page", async () => {
    const server = takenOver([tile("security")]);
    const { element } = await open(ENTITIES, { server });
    expect(textOf(find(element, ".page"))).toContain("New tiles, cards and pages no longer appear");
    await press(element, "Leave out: Front");
    expect(server.topics).toEqual({ leave_out: ["binary_sensor.front"] });
    expect(server.saved.views).toEqual([{ cards: [tile("security")] }]);
    expect(visible(itemOf(element, "Front"))).toBe("Front Now left out Show");
    await press(element, "Show: Front");
    expect(server.topics).toEqual({ show: ["binary_sensor.front"] });
    expect(visible(itemOf(element, "Front"))).toBe("Front Can stand open · Hall Leave out");
  });

  it("gives way to what was changed elsewhere afterwards", async () => {
    const server = takenOver([tile("security")]);
    const { element } = await open(ENTITIES, { server });
    await press(element, "Leave out: Front");
    noteDashboard("my-home", takenOver([tile("security")]).saved);
    await settle(element);
    expect(visible(itemOf(element, "Front"))).toBe("Front Can stand open · Hall Leave out");
  });

  it("names only places that are on the dashboard", async () => {
    const both = [...DOORS, ...vacuum("robot", "hall"), ...vacuum("mopper", "hall")];
    const { element } = await open(both, { server: takenOver([tile("household")]) });
    expect(headings(element)).toEqual(["Shown", "Household"]);
    expect(names(element).slice(0, 2)).toEqual(["Front", "Back"]);
    await press(element, "Leave out: Front");
    window.history.replaceState(null, "", "/");
    element.remove();
    forgetDashboards();
    window.history.replaceState(null, "", PAGE);
    const none = await open(both, { server: takenOver([]) });
    expect(headings(none.element)).toEqual(["Shown"]);
    expect(textOf(find(none.element, ".page"))).toContain("has no tile for these");
  });

  it("lists the topics in the order of their tiles on the dashboard", async () => {
    const both = [...DOORS, ...vacuum("robot", "hall"), ...vacuum("mopper", "hall")];
    for (const [topics, order] of [
      [
        ["security", "household"],
        ["Security", "Household"],
      ],
      [
        ["household", "security"],
        ["Household", "Security"],
      ],
    ] as const) {
      const { element } = await open(both, { server: takenOver(topics.map(tile)) });
      expect(headings(element)).toEqual(["Shown", ...order]);
      element.remove();
      forgetDashboards();
    }
  });

  it("names the pages as the user does", async () => {
    const names = { today: "Agenda", household: "Chores", security: "Safety" };
    const both = [...DOORS, ...vacuum("robot", "hall"), ...vacuum("mopper", "hall")];
    const server = takenOver([tile("household"), tile("security")], { names });
    const { element } = await open(both, { server });
    expect(headings(element)).toEqual(["Shown", "Chores", "Safety"]);
    element.remove();
    forgetDashboards();
    const without = await open(DOORS, { server: takenOver([], { names }) });
    expect(textOf(find(without.element, ".page"))).toContain("no list of Safety or Chores");
  });

  it("is not offered for calendars where no card shows them", async () => {
    const server = takenOver([tile("security")]);
    const { element } = await open([...DOORS, CALENDAR], { server });
    await openLeftOut(element);
    expect(visible(itemOf(element, "Family"))).toBe(
      "Family Calendar · Your dashboard has no card for today any more",
    );
    expect(labels(element)).toEqual(["Leave out: Front", "Leave out: Back"]);
    element.remove();
    forgetDashboards();
    const kept = await open([...DOORS, CALENDAR], { server: takenOver([tile("security"), TODAY]) });
    expect(labels(kept.element)).toContain("Leave out: Family");
  });

  it("is offered for people whether or not Security shows them", async () => {
    const person = named(single("person", "ada", undefined, { state: "home" }), "Ada");
    const { element } = await open([...DOORS, person], { server: takenOver([]) });
    expect(headings(element)).toContain("People");
    expect(labels(element)).toContain("Leave out: Ada");
    element.remove();
    forgetDashboards();
    const kept = await open([...DOORS, person], { server: takenOver([tile("security")]) });
    expect(labels(kept.element)).toContain("Leave out: Ada");
  });

  const SECURITY_PAGE = { type: "custom:fh-security-card" };
  const ADA = named(single("person", "ada", undefined, { state: "home" }), "Ada");
  const ROBOTS = [...vacuum("robot", "hall"), ...vacuum("mopper", "hall")];

  it("counts the card of a page as a place for devices and people, also without a tile", async () => {
    for (const cards of [[tile("household"), SECURITY_PAGE], [SECURITY_PAGE]]) {
      const { element } = await open([...DOORS, ADA, ...ROBOTS], { server: takenOver(cards) });
      expect(headings(element)).toContain("Security");
      expect(labels(element)).toContain("Leave out: Ada");
      expect(labels(element)).toContain("Leave out: Front");
      element.remove();
      forgetDashboards();
    }
    const { element } = await open([...DOORS, ...ROBOTS], {
      server: takenOver([{ type: "custom:fh-household-card" }]),
    });
    expect(headings(element)).toEqual(["Shown", "Household"]);
  });

  /** Two with parts, one without. */
  const PLAIN = named(single("vacuum", "plain", "hall", { state: "docked" }), "Plain");
  /** The names below the heading of Household, and those below the note without a place. */
  const placed = (element: Element): Record<string, string[]> =>
    Object.fromEntries(
      findAll(element, ".group h3, .group p").map((head) => [
        /no tile/.test(textOf(head)) ? "none" : textOf(head),
        [...(head.nextElementSibling?.querySelectorAll(".name") ?? [])].map(textOf),
      ]),
    );

  it("counts the list of robots and the card of a machine as places for their devices", async () => {
    const washer = machine("washer", "miele", "hall");
    const cards = [tile("security"), { type: "custom:fh-devices-card", robots: true }];
    const { element } = await open([...DOORS, ...ROBOTS, ...washer], { server: takenOver(cards) });
    expect(placed(element).Household).toHaveLength(2);
    expect(placed(element).none).toHaveLength(1);
    element.remove();
    forgetDashboards();
    const both = [...cards, { type: "custom:fh-appliance-card", entity: "sensor.washer" }];
    const next = await open([...DOORS, ...ROBOTS, ...washer], { server: takenOver(both) });
    expect(placed(next.element).Household).toHaveLength(3);
    expect(placed(next.element).none).toBeUndefined();
    next.element.remove();
    forgetDashboards();
    const list = { type: "custom:fh-devices-card", machines: true, robots: true };
    const one = await open([...DOORS, ...ROBOTS, ...washer], {
      server: takenOver([tile("security"), list]),
    });
    expect(placed(one.element).Household).toHaveLength(3);
    expect(placed(one.element).none).toBeUndefined();
    one.element.remove();
    forgetDashboards();
    // A list with devices of its own is none of Household.
    const own = { ...list, entities: ["light.a"] };
    const last = await open([...DOORS, ...ROBOTS], { server: takenOver([tile("security"), own]) });
    expect(placed(last.element).none).toHaveLength(2);
  });

  it("names the lines of Household only for what they always have", async () => {
    const lines = { type: "custom:fh-household-card" };
    const { element } = await open([...ROBOTS, PLAIN], { server: takenOver([lines]) });
    expect(placed(element).Household).toHaveLength(2);
    expect(placed(element).none).toEqual(["Plain"]);
    element.remove();
    forgetDashboards();
    const list = { type: "custom:fh-devices-card", robots: true };
    const both = await open([...ROBOTS, PLAIN], { server: takenOver([lines, list]) });
    expect(placed(both.element).Household).toContain("Plain");
  });

  it("says in plain words what a device without a tile has after it was shown again", async () => {
    const server = takenOver([], { leave_out: ["binary_sensor.back"] });
    const { element } = await open(DOORS, { server });
    await openLeftOut(element);
    await press(element, "Show: Back");
    expect(visible(itemOf(element, "Back"))).toContain("Now included, without its own tile");
  });

  it("speaks of the header only where one says what needs the user", async () => {
    const header = { type: "custom:fh-header-card" };
    for (const [cards, isThere] of [
      [[], false],
      [[header], true],
      [[{ ...header, room: "hall" }], false],
      [[{ ...header, hide_chips: ["device"] }], false],
      [[{ ...header, hide_chips: ["openings"] }], false],
      // A danger is one of the hints, else a problem.
      [[{ ...header, hide_chips: ["problems"] }], true],
      [[{ ...header, hide_chips: ["hints", "problems"] }], false],
      [[{ ...header, hide_chips: ["openings"] }, header], true],
    ] as [object[], boolean][]) {
      const { element } = await open(DOORS, { server: takenOver(cards) });
      const text = textOf(find(element, ".page"));
      expect(text.includes("The header card says"), JSON.stringify(cards)).toBe(isThere);
      expect(text).not.toContain("no card lists them");
      element.remove();
      forgetDashboards();
    }
    // The card with the hints also tells a danger.
    const withHints = [
      { ...header, hide_chips: ["hints", "problems"] },
      { type: "custom:fh-hints-card" },
    ];
    const beside = await open(DOORS, { server: takenOver(withHints) });
    expect(textOf(find(beside.element, ".page"))).toContain("the card with the hints say when");
    beside.element.remove();
    forgetDashboards();
    // Doors have chips of their own, robots do not.
    const cards = [{ ...header, hide_chips: ["hints", "openings", "problems"] }];
    const { element } = await open(ROBOTS, { server: takenOver(cards) });
    expect(textOf(find(element, ".page"))).toContain("The header card says");
  });

  it("says at the lines without a place that no card is left for them", async () => {
    const { element } = await open([...DOORS, ...ROBOTS], {
      server: takenOver([tile("household")]),
    });
    const notes = findAll(element, ".group p").filter((note) => /no tile/.test(textOf(note)));
    expect(notes).toHaveLength(1);
    expect(textOf(notes[0]!.previousElementSibling!)).toBe("Shown");
    const below = notes[0]!.nextElementSibling!.querySelectorAll(".name");
    expect([...below].map(textOf)).toEqual(["Front", "Back"]);
    element.remove();
    forgetDashboards();
    const all = await open([...DOORS, ...ROBOTS], {
      server: takenOver([tile("household"), tile("security")]),
    });
    expect(textOf(find(all.element, ".page"))).not.toContain("no tile");
  });

  it("draws a browser that the user chose to show apart from that note", async () => {
    const wall = browser().map((entity) => ({ ...entity, deviceName: "Wall browser" }));
    const topics: TopicsConfig = { show: ["media_player.browser"] };
    const header = { type: "custom:fh-header-card" };
    const texts = ({ element }: { element: Element }): string[] =>
      findAll(element, ".group p, .item .name").map(textOf);

    const beside = await open([...DOORS, ...wall], { server: takenOver([header], topics) });
    const [first, note, ...rest] = texts(beside);
    expect(first).toBe("Wall browser");
    expect(note).toMatch(/no tile.*The header card says/);
    expect(rest).toEqual(["Front", "Back"]);
    beside.element.remove();
    forgetDashboards();
    const alone = await open(wall, { server: takenOver([header], topics) });
    expect(texts(alone)).toEqual(["Wall browser"]);
  });

  it("tells whoever is no administrator that nothing new appears by itself", async () => {
    const server = takenOver([tile("security")]);
    const { element } = await open(ENTITIES, { server, isAdmin: false });
    const text = textOf(find(element, ".page"));
    expect(text).toContain("Only administrators");
    expect(text).toContain("New tiles, cards and pages no longer appear");
  });

  it("waits until the dashboard is no longer edited, which would overwrite it", async () => {
    const { element } = await open(ENTITIES, { server: takenOver([tile("security")]) });
    expect(labels(element)).toContain("Leave out: Front");
    element.preview = true;
    await settle(element);
    expect(labels(element)).toEqual([]);
    const text = textOf(find(element, ".page"));
    expect(text).toContain("Finish editing");
    expect(text).not.toContain("Only administrators");
  });

  it("brings a person back where a tile was kept for a single door", async () => {
    const server = takenOver([tile("security")], { leave_out: ["person.ada"] });
    const { element } = await open([DOORS[0]!, ADA], { server });
    await openLeftOut(element);
    await press(element, "Show: Ada");
    expect(visible(itemOf(element, "Ada"))).toMatch(/Now shown in: People/);
  });

  it.each([
    ["en", "Show", "Now shown in: People"],
    ["de", "Anzeigen", "Jetzt angezeigt unter: Personen"],
  ])("names the heading of people without Security, too: %s", async (language, show, text) => {
    const server = new Server({ leave_out: ["person.ada"] });
    const { element } = await open([ADA], { server, language });
    await openLeftOut(element);
    await press(element, `${show}: Ada`);
    expect(visible(itemOf(element, "Ada"))).toContain(text);
  });

  it("shows the whole block to copy where the dashboard is a file", async () => {
    const server = takenOver([tile("security")], { hide: ["today"] });
    server.failure = { message: "Not supported" };
    const { element } = await open(ENTITIES, { server });
    await press(element, "Leave out: Front");
    expect(textOf(find(element, "[role=alert]"))).toMatch(/at the top level of your file/);
    expect(find(element, "pre").textContent).toMatch(
      /^full_house:\n[^]*topics:\n +hide:\n +- today\n +leave_out:\n +- binary_sensor.front/,
    );
  });
});

describe("when Home Assistant draws the dashboard anew", () => {
  it("every line keeps its place, and what is open stays open", async () => {
    const { element, server } = await open();
    await openLeftOut(element);
    const before = names(element);
    await press(element, "Show: Tickets");
    const next = await drawnAnew(element, server);
    expect(names(next)).toEqual(before);
    expect(visible(itemOf(next, "Tickets"))).toMatch(/Now shown in: Today Leave out/);
    // A new config for the same element does the same.
    next.setConfig({ type: "", dashboard: structuredClone(server.saved.strategy!) });
    await settle(next);
    expect(names(next)).toEqual(before);
  });

  it("the button keeps the focus", async () => {
    const { element, server } = await open();
    button(element, "Leave out: Front").focus();
    await press(element, "Leave out: Front");
    const next = await drawnAnew(element, server);
    expect(next.shadowRoot!.activeElement).toBe(button(next, "Show: Front"));
  });

  it("a choice that is still being saved is not lost", async () => {
    const { element, server } = await open();
    button(element, "Leave out: Front").click();
    const next = await drawnAnew(element, server);
    expect(server.topics).toEqual({ leave_out: ["binary_sensor.front"] });
    expect(visible(itemOf(next, "Front"))).toMatch(/Now left out/);
  });

  it("what was changed elsewhere afterwards counts again", async () => {
    const { element, server } = await open();
    await press(element, "Leave out: Front");
    const next = await drawnAnew(element, server);
    server.saved = { strategy: { type } };
    const last = await drawnAnew(next, server);
    expect(visible(itemOf(last, "Front"))).toBe("Front Can stand open · Hall Leave out");
  });

  it("everything is sorted anew only when the page is opened again", async () => {
    const { element, server, hass } = await open();
    await openLeftOut(element);
    await press(element, "Leave out: Front");
    window.history.replaceState(null, "", "/my-home/home");
    element.remove();
    window.history.replaceState(null, "", PAGE);
    const again = await show(hass, server.saved.strategy!);
    expect(names(again)).toEqual(["Back", "Hood filter"]);
    expect(headings(again).at(-1)).toBe("Left out · 2");
  });

  it("a device that is gone keeps its line, without a button to press", async () => {
    const { element, server, hass } = await open();
    await press(element, "Leave out: Front");
    const states = { ...hass.states };
    delete states["binary_sensor.back"];
    element.hass = { ...hass, states };
    await settle(element);
    expect(names(element)).toEqual(["Front", "Back", "Hood filter"]);
    expect(button(element, "Show: Back").disabled).toBe(true);
    expect(server.topics).toEqual({ leave_out: ["binary_sensor.front"] });
  });
});

it("draws only a few lines while 200 things are left out", async () => {
  const lists = many(200, (index) => list(`l${index}`, 0));
  const { element } = await open([...vacuum("robot", "hall"), single("plant", "fern"), ...lists]);
  expect(textOf(find(element, "h2 button"))).toBe("Left out · 200");
  expect(findAll(element, "li").length).toBeLessThan(10);
});

describe("fields of life and suggestions on fh-found-card", () => {
  const value = (
    device: string,
    key: string,
    rest: Partial<FixtureEntity> = {},
  ): FixtureEntity => ({
    id: `sensor.${device}_${key}`,
    device,
    deviceName: device,
    key,
    platform: `mystery_${device}`,
    ...rest,
  });
  const POOL = ["ph", "volume_flow_rate"].map((name) =>
    value("Pool", name, { attributes: { device_class: name } }),
  );
  /** Nobody knows whose it is, where there are people. */
  const SCALE = ["body_fat", "sleep"].map((key) => value("Scale", key));
  const POLLEN = [value("Station", "pollen")];
  const SERVER = [
    value("Server", "disk_free", { attributes: { device_class: "data_size" } }),
    value("Server", "cpu_load", { attributes: { unit_of_measurement: "%" } }),
  ];
  /** What only three devices use together does not say whether it counts for the home. */
  const METER = ["A", "B", "C"].map((name) =>
    value(`Meter ${name}`, "power", {
      id: `sensor.meter_${name.toLowerCase()}_power`,
      platform: "mystery_Meter",
      attributes: { device_class: "power" },
    }),
  );
  const OPEN = "Energy · mystery_Meter";
  const isPressed = (element: Element, label: string): string | null =>
    button(element, label).getAttribute("aria-pressed");
  const isOpen = (element: Element, label: string): string | null =>
    button(element, label).getAttribute("aria-expanded");
  const openRest = async (element: FoundCard): Promise<void> => {
    find(element, ".rest").click();
    await settle(element);
  };

  it("offers first what could be useful, and groups what is shown by its page", async () => {
    const { element } = await open([...DOORS, ...POOL, ...METER, ...SERVER, ...POLLEN], {
      server: new Server({ sources: { mystery_Station: "environment" } }),
    });
    expect(headings(element)).toEqual([
      "Could be useful",
      "Shown",
      "Security",
      "Good to know",
      "Technology",
    ]);
    expect(names(element)).toEqual([
      OPEN,
      "Pool",
      "Front",
      "Back",
      "mystery_Station",
      "mystery_Server",
    ]);
  });

  it("asks where something belongs before it changes anything", async () => {
    const { element, server } = await open(POOL);
    expect(isOpen(element, "Show: Pool")).toBe("false");
    await press(element, "Show: Pool");
    expect(isOpen(element, "Show: Pool")).toBe("true");
    expect(textOf(find(element, "[role=group]"))).toBe(
      "Where does it belong? Technology Environment Energy",
    );
    expect(server.topics).toBeUndefined();
    await press(element, "Environment: Pool");
    expect(server.topics).toEqual({ sources: { Pool: "environment" } });
    expect(isPressed(element, "Environment: Pool")).toBe("true");
    expect(visible(itemOf(element, "Pool"))).toMatch(/^Pool Environment · Chosen by you Show/);
    await press(element, "Leave out: Pool");
    expect(server.topics).toEqual({ sources: { Pool: "leave_out" } });
    expect(isPressed(element, "Environment: Pool")).toBe("false");
    await press(element, "Show: Pool");
    expect(findAll(element, "[role=group]")).toHaveLength(0);
  });

  it.each([
    ["Lab", "Lab"],
    [" ", "Technology"],
  ])("asks with the name of the page that the user chose: %j", async (technology, name) => {
    const server = new Server({ names: { technology } });
    const { element } = await open(POOL, { server });
    await press(element, "Show: Pool");
    expect(textOf(find(element, "[role=group]"))).toBe(
      `Where does it belong? ${name} Environment Energy`,
    );
  });

  it("keeps the question open and the focus when the dashboard is drawn anew", async () => {
    const { element, server } = await open(POOL);
    await press(element, "Show: Pool");
    button(element, "Energy: Pool").focus();
    await press(element, "Energy: Pool");
    const next = await drawnAnew(element, server);
    expect(isOpen(next, "Show: Pool")).toBe("true");
    expect(next.shadowRoot!.activeElement).toBe(button(next, "Energy: Pool"));
  });

  it("leaves out all that is undecided with one change", async () => {
    const { element, server } = await open([...POOL, ...METER, ...POLLEN]);
    await press(element, "Show: Environment · mystery_Station");
    const saves = (): number => server.sent.filter((type) => type.endsWith("save")).length;
    expect(saves()).toBe(1);
    await press(element, "Leave all out");
    expect(saves()).toBe(2);
    expect(server.topics).toEqual({
      fields: { environment: "show", energy: "leave_out" },
      sources: { Pool: "leave_out" },
    });
    expect(visible(itemOf(element, OPEN))).toContain("Now left out");
    expect(button(element, "Leave all out").getAttribute("aria-disabled")).toBe("true");
    expect(textOf(find(element, ".said"))).toBe("Now left out");
    await press(element, "Leave all out");
    expect(saves()).toBe(2);
  });

  it("keeps the focus on the button that left out all", async () => {
    const { element, server } = await open([...POOL, ...METER]);
    button(element, "Leave all out").focus();
    await press(element, "Leave all out");
    const next = await drawnAnew(element, server);
    expect(button(next, "Leave all out").disabled).toBe(false);
    expect(next.shadowRoot!.activeElement).toBe(button(next, "Leave all out"));
  });

  it("forgets that a line was not saved once leaving all out was", async () => {
    const { element, server } = await open([...POOL, ...METER]);
    server.failure = { message: "Disk full" };
    await press(element, `Show: ${OPEN}`);
    expect(visible(itemOf(element, OPEN))).toContain("Not saved, see below");
    server.failure = undefined;
    await press(element, "Leave all out");
    for (const name of [OPEN, "Pool"])
      expect(visible(itemOf(element, name))).toContain("Now left out");
    expect(findAll(element, "[role=alert]")).toHaveLength(0);
  });

  it("can change one of them right afterwards", async () => {
    const { element, server } = await open([...POOL, ...METER]);
    await press(element, "Leave all out");
    await press(element, `Show: ${OPEN}`);
    const next = await drawnAnew(element, server);
    expect(server.topics).toEqual({ fields: { energy: "show" }, sources: { Pool: "leave_out" } });
    expect(visible(itemOf(next, OPEN))).toContain("Accepted, its page follows");
  });

  it("says at every suggestion that leaving all out was not saved", async () => {
    const { element, server } = await open([...POOL, ...METER]);
    server.failure = { message: "Disk full" };
    await press(element, "Leave all out");
    for (const name of [OPEN, "Pool"])
      expect(visible(itemOf(element, name))).toContain("Not saved, see below");
    server.failure = undefined;
    await press(element, `Show: ${OPEN}`);
    expect(visible(itemOf(element, OPEN))).toContain("Accepted");
    expect(visible(itemOf(element, "Pool"))).toContain("Not saved, see below");
  });

  it("collects leaving all out for a file", async () => {
    const { element, server } = await open([...POOL, ...METER]);
    server.failure = { message: "Not supported" };
    await press(element, "Leave all out");
    expect(visible(itemOf(element, "Pool"))).toContain("Not saved, see below");
    expect(find(element, "pre").textContent).toBe(
      toYaml({ topics: { fields: { energy: "leave_out" }, sources: { Pool: "leave_out" } } }, "  "),
    );
  });

  it("does not offer to leave all out with one suggestion", async () => {
    const { element } = await open(POOL);
    expect(labels(element)).toEqual(["Show: Pool", "Leave out: Pool"]);
  });

  it("moves no line after a choice, also when it is drawn anew", async () => {
    const { element, server } = await open([...DOORS, ...POOL, ...METER, ...SERVER]);
    const before = names(element);
    await press(element, `Leave out: ${OPEN}`);
    await press(element, "Leave out: mystery_Server");
    expect(names(element)).toEqual(before);
    const next = await drawnAnew(element, server);
    expect(names(next)).toEqual(before);
    expect(headings(next)).toContain("Could be useful");
    expect(button(next, "Leave all out").disabled).toBe(true);
  });

  it("asks no more about others of a kind once it is opened again, and moves nothing before", async () => {
    const meters = ["One", "Two", "Three"].map((name) =>
      value(name, "use", { platform: "mystery_meters", attributes: { device_class: "water" } }),
    );
    const plug = value("Plug", "state", { id: "switch.plug", platform: "mystery_meters" });
    const home = [...meters, plug, ...POOL];
    const { element, server, hass } = await open(home);
    const before = names(element);
    expect(before).toEqual(["Pool", "One, Two, Three"]);
    await press(element, "Leave out: One, Two, Three");
    expect(names(element)).toEqual(before);
    const next = await drawnAnew(element, server);
    expect(names(next)).toEqual(before);
    window.history.replaceState(null, "", "/my-home/home");
    next.remove();
    window.history.replaceState(null, "", PAGE);
    const again = await show(hass, server.saved.strategy!);
    expect(headings(again)).toContain("Left out · 1");
    expect(labels(again)).toEqual(["Show: Pool", "Leave out: Pool"]);
  });

  describe("with alike devices of a carrier", () => {
    const meters = ["One", "Two", "Three", "Four"].map((name) =>
      value(name, "use", { platform: "mqtt", attributes: { device_class: "water" } }),
    );
    const GROUP = "mqtt · 4 devices";
    const of = (choice: "leave_out" | "environment") => ({
      One: choice,
      Two: choice,
      Three: choice,
      Four: choice,
    });
    const saves = ({ sent }: Server): number => sent.filter((type) => type.endsWith("save")).length;
    const toRest = async (element: FoundCard): Promise<void> => {
      await openRest(element);
      await press(element, "Add: mqtt");
    };

    it("saves one answer for all of them, and moves nothing", async () => {
      const { element, server } = await open([...meters, ...POOL]);
      const before = names(element);
      expect(before).toEqual(["Pool", GROUP]);
      await press(element, `Show: ${GROUP}`);
      expect(saves(server)).toBe(0);
      await press(element, `Environment: ${GROUP}`);
      expect(saves(server)).toBe(1);
      expect(server.topics).toEqual({ sources: of("environment") });
      expect(visible(itemOf(element, GROUP))).toContain("Environment · Chosen by you");
      const next = await drawnAnew(element, server);
      expect(names(next)).toEqual(before);
      await press(next, `Leave out: ${GROUP}`);
      expect(saves(server)).toBe(2);
      expect(server.topics).toEqual({ sources: of("leave_out") });
      expect(isPressed(next, `Leave out: ${GROUP}`)).toBe("true");
      expect(names(next)).toEqual(before);
    });

    it("says that an answer was not saved, and takes it back", async () => {
      const { element, server } = await open([...meters, ...POOL]);
      server.failure = { message: "Disk full" };
      await press(element, `Leave out: ${GROUP}`);
      expect(visible(itemOf(element, GROUP))).toContain("Not saved, see below");
      expect(isPressed(element, `Leave out: ${GROUP}`)).toBe("false");
      server.failure = undefined;
      await press(element, `Leave out: ${GROUP}`);
      expect(server.topics).toEqual({ sources: of("leave_out") });
      expect(findAll(element, "[role=alert]")).toHaveLength(0);
    });

    it("leaves all of them out with everything else", async () => {
      const { element, server } = await open([...meters, ...POOL]);
      await press(element, "Leave all out");
      expect(saves(server)).toBe(1);
      expect(server.topics).toEqual({ sources: { Pool: "leave_out", ...of("leave_out") } });
      expect(visible(itemOf(element, GROUP))).toContain("Now left out");
    });

    it("collects the answer for a file", async () => {
      const { element, server } = await open(meters);
      server.failure = { message: "Not supported" };
      await press(element, `Leave out: ${GROUP}`);
      expect(find(element, "pre").textContent).toBe(
        toYaml({ topics: { sources: of("leave_out") } }, "  "),
      );
    });

    it("keeps the last answer about one of them, also when it is drawn anew", async () => {
      const { element, server } = await open(meters);
      await press(element, `Leave out: ${GROUP}`);
      await toRest(element);
      await press(element, "Add: Two");
      await press(element, "Energy: Two");
      const one = { ...of("leave_out"), Two: "energy" };
      expect(server.topics).toEqual({ sources: one });
      const next = await drawnAnew(element, server);
      expect(isPressed(next, "Energy: Two")).toBe("true");
      expect(isPressed(next, `Leave out: ${GROUP}`)).toBe("false");
      await press(next, `Leave out: ${GROUP}`);
      expect(server.topics).toEqual({ sources: of("leave_out") });
      const last = await drawnAnew(next, server);
      expect(isPressed(last, "Energy: Two")).toBe("false");
      expect(isPressed(last, `Leave out: ${GROUP}`)).toBe("true");
    });

    it("does not repeat an earlier answer about one of them after one about all", async () => {
      const { element, server } = await open(meters);
      await toRest(element);
      await press(element, "Add: Two");
      await press(element, "Energy: Two");
      await press(element, `Leave out: ${GROUP}`);
      const next = await drawnAnew(element, server);
      expect(isPressed(next, "Energy: Two")).toBe("false");
      expect(isPressed(next, `Leave out: ${GROUP}`)).toBe("true");
    });

    it("takes back all of them with one change, and asks again", async () => {
      const server = new Server({ sources: of("leave_out") });
      const { element, hass } = await open(meters, { server });
      find(element, "h2 button").click();
      await settle(element);
      await press(element, `Show: ${GROUP}`);
      expect(saves(server)).toBe(1);
      expect(server.topics).toBeUndefined();
      await press(element, `Show: ${GROUP}`);
      expect(textOf(find(element, "[role=group]"))).toContain("Where does it belong?");
      window.history.replaceState(null, "", "/my-home/home");
      element.remove();
      window.history.replaceState(null, "", PAGE);
      const again = await show(hass, server.saved.strategy!);
      expect(headings(again)[0]).toBe("Could be useful");
      expect(names(again)).toEqual([GROUP]);
    });

    it("keeps an open question when others of its kind come or it is parted", async () => {
      for (const platform of ["mqtt", "acme"]) {
        const same = meters.map((entity) => ({ ...entity, platform }));
        const plug = value("Plug", "state", { id: "switch.plug", platform });
        const { element, server } = await open(same.slice(0, 1));
        await press(element, "Show: One");
        for (const [home, name] of [
          [same.slice(0, 2), platform === "mqtt" ? "One, Two" : "acme"],
          [[...same.slice(0, 2), plug], "One, Two"],
          [same.slice(0, 1), "One"],
        ] as const) {
          element.hass = connect(fixtureHass(AREAS, [...home]), server);
          await settle(element);
          expect(names(element)).toEqual([name]);
          expect(isOpen(element, `Show: ${name}`)).toBe("true");
        }
        window.history.replaceState(null, "", "/my-home/home");
        element.remove();
        window.history.replaceState(null, "", PAGE);
      }
    });

    it("has nothing more to leave out once each of them was decided differently", async () => {
      const { element } = await open([...meters.slice(0, 2), ...POOL]);
      await toRest(element);
      for (const [name, field] of [
        ["One", "Energy"],
        ["Two", "Environment"],
      ]) {
        await press(element, `Add: ${name}`);
        await press(element, `${field}: ${name}`);
      }
      expect(visible(itemOf(element, "One, Two"))).toContain("Settled by another choice");
      expect(button(element, "Leave all out").disabled).toBe(true);
      await press(element, "Leave out: One, Two");
      expect(visible(itemOf(element, "One, Two"))).toContain("Now left out");
    });

    it("says at a group that a choice about one of it waits to be copied into a file", async () => {
      const { element, server } = await open([...meters.slice(0, 2), ...POOL, ...METER]);
      await toRest(element);
      server.failure = { message: "Not supported" };
      for (const name of ["Pool", OPEN]) {
        const label = name === "Pool" ? "Leave out" : "Show";
        await press(element, `${label}: ${name}`);
      }
      await press(element, "Add: One");
      await press(element, "Energy: One");
      await press(element, "Add: Two");
      await press(element, "Energy: Two");
      expect(visible(itemOf(element, "One, Two"))).toContain("Not saved, see below");
      expect(find(element, "pre").textContent).toBe(
        toYaml(
          {
            topics: {
              sources: { Pool: "leave_out", One: "energy", Two: "energy" },
              fields: { energy: "show" },
            },
          },
          "  ",
        ),
      );
    });

    it("forgets that a group was not saved once each of them was", async () => {
      const { element, server } = await open(meters.slice(0, 2));
      await toRest(element);
      server.failure = { message: "Disk full" };
      await press(element, "Leave out: One, Two");
      server.failure = undefined;
      await press(element, "Add: One");
      await press(element, "Energy: One");
      expect(visible(itemOf(element, "One, Two"))).toContain("Not saved, see below");
      await press(element, "Add: Two");
      await press(element, "Energy: Two");
      expect(findAll(element, "[role=alert]")).toHaveLength(0);
      expect(visible(itemOf(element, "One, Two"))).toContain("Energy · Chosen by you");
    });

    it("forgets that one of them was not saved once all of them were", async () => {
      const { element, server } = await open(meters);
      await toRest(element);
      await press(element, "Add: Two");
      server.failure = { message: "Disk full" };
      await press(element, "Energy: Two");
      expect(findAll(element, "[role=alert]")).toHaveLength(1);
      server.failure = undefined;
      await press(element, `Leave out: ${GROUP}`);
      expect(findAll(element, "[role=alert]")).toHaveLength(0);
    });
  });

  it("asks whose a watch is, and keeps the line once it is answered", async () => {
    const watch = ["steps", "heart_rate"].map((key) => value("Watch", key, { state: "4711" }));
    const people = [person("ada", "home"), person("ben", "home")];
    const { element, server } = await open([...watch, ...people]);
    expect(headings(element)[0]).toBe("Could be useful");
    expect(visible(itemOf(element, "Watch"))).toBe(
      "Watch Tells steps and pulse. Whose is it? Only this person sees the values on the dashboard. Ada Ben Leave out",
    );
    expect(textOf(find(element, ".page"))).not.toMatch(/4[.,]?711/);
    await press(element, "Ben: Watch");
    expect(server.topics).toEqual({ owners: { Watch: "person.ben" } });
    expect(isPressed(element, "Ben: Watch")).toBe("true");
    expect(visible(itemOf(element, "Watch"))).toContain("Belongs to Ben");
    const next = await drawnAnew(element, server);
    expect(names(next)[0]).toBe("Watch");
    await press(next, "Ada: Watch");
    expect(server.topics).toEqual({ owners: { Watch: "person.ada" } });
  });

  it("changes no line when values become unknown while the page is open", async () => {
    const { element, server, hass } = await open([...POOL, ...METER]);
    const before = items(element).map(visible);
    const states = [...POOL, ...METER].reduce((now, { id }) => withState(now, id, "unknown"), hass);
    element.remove();
    const next = await show(states, server.saved.strategy!);
    await settle(next);
    expect(items(next).map(visible)).toEqual(before);
  });

  it("says nothing of it to somebody without rights", async () => {
    const entities = [...POOL, ...SCALE, value("fan", "speed", { platform: "mqtt" })];
    const { element } = await open(entities, { isAdmin: false });
    expect(headings(element)).toEqual([]);
    await openRest(element);
    expect(textOf(find(element, ".page"))).not.toMatch(/Scale|Health|Could be|Leave all/);
    expect(findAll(element, ".source").map(textOf)).toEqual(["mystery_Pool 2", "mqtt 1"]);
    expect(findAll(element, ".choices")).toHaveLength(0);
  });

  it("never takes a name for HTML", async () => {
    const evil = [...POOL, ...METER].map((entity) => ({
      ...entity,
      deviceName: "<img src=x>",
      platform: `${entity.platform}<img src=x>`,
    }));
    const { element } = await open(evil);
    expect(names(element)).toEqual(["Energy · mystery_Meter<img src=x>", "<img src=x>"]);
    expect(findAll(element, "img")).toHaveLength(0);
  });

  describe("the names of integrations", () => {
    const TITLES: Record<string, string> = { "component.mystery_Server.title": "Server farm" };

    it("are loaded as soon as a line has one", async () => {
      const load = vi.fn(async () => (key: string) => TITLES[key] ?? "");
      const hass = {
        ...connect(fixtureHass(AREAS, SERVER), new Server()),
        loadBackendTranslation: load,
      };
      const element = await show(hass, { type });
      await settle(element);
      expect(load).toHaveBeenCalledExactlyOnceWith("title");
      expect(names(element)).toEqual(["Server farm"]);
    });

    it("are not asked for again and again when that fails", async () => {
      const load = vi.fn(() => Promise.reject(new Error("offline")));
      const hass = {
        ...connect(fixtureHass(AREAS, SERVER), new Server()),
        loadBackendTranslation: load,
      };
      const element = await show(hass, { type });
      for (let turn = 0; turn < 3; turn++) {
        element.requestUpdate();
        await settle(element);
      }
      expect(load).toHaveBeenCalledOnce();
      expect(names(element)).toEqual(["mystery_Server"]);
    });

    it("are still taken over after a choice", async () => {
      let arrive: (localize: (key: string) => string) => void = () => undefined;
      const load = (): Promise<(key: string) => string> =>
        new Promise((resolve) => (arrive = resolve));
      const hass = {
        ...connect(fixtureHass(AREAS, SERVER), new Server()),
        loadBackendTranslation: load,
      };
      const element = await show(hass, { type });
      await settle(element);
      await press(element, "Leave out: mystery_Server");
      arrive((key) => TITLES[key] ?? "");
      await settle(element);
      expect(items(element).map(visible)).toEqual(["Server farm Now left out Show"]);
    });
  });

  describe("adding from the rest", () => {
    const FIELD_BUTTONS = "Activity Health Technology Projects Energy Media Environment";
    const football = many(3, (index) => value("Football", `goal_${index}`));

    it("asks for one of the seven fields and keeps the line", async () => {
      const { element, server } = await open([...football, value("other", "thing")]);
      await openRest(element);
      await press(element, "Add: mystery_Football");
      expect(textOf(find(element, "[role=group]"))).toBe(`Where does it belong? ${FIELD_BUTTONS}`);
      expect(server.topics).toBeUndefined();
      await press(element, "Media: mystery_Football");
      expect(server.topics).toEqual({ sources: { mystery_Football: "media" } });
      expect(isPressed(element, "Media: mystery_Football")).toBe("true");
      expect(findAll(element, ".source").map(visible)).toEqual([
        `mystery_Football 3 Add Media · Chosen by you ${FIELD_BUTTONS}`,
        "mystery_other 1 Add",
      ]);
      await press(element, "Add: mystery_Football");
      expect(visible(findAll(element, ".source")[0]!)).toBe(
        "mystery_Football Media · Chosen by you 3 Add",
      );
      const next = await drawnAnew(element, server);
      expect(findAll(next, ".source")).toHaveLength(2);
    });

    it("offers the fields by the names of their pages", async () => {
      const server = new Server({ names: { technology: "Lab", development: "Work" } });
      const { element } = await open(football, { server });
      await openRest(element);
      await press(element, "Add: mystery_Football");
      expect(textOf(find(element, "[role=group]"))).toBe(
        "Where does it belong? Activity Health Lab Work Energy Media Environment",
      );
      await press(element, "Lab: mystery_Football");
      expect(server.topics!.sources).toEqual({ mystery_Football: "technology" });
      expect(visible(findAll(element, ".source")[0]!)).toContain("Lab · Recognised");
    });

    it("makes no button that of another integration when the order changes", async () => {
      const other = value("other", "thing");
      const { element, server } = await open([...football, other]);
      await openRest(element);
      const before = button(element, "Add: mystery_other");
      const more = many(4, (index) => value("other", `more_${index}`));
      element.hass = connect(fixtureHass(AREAS, [...football, other, ...more]), server);
      await settle(element);
      expect(findAll(element, ".source").map((line) => textOf(line).split(" ")[0])).toEqual([
        "mystery_other",
        "mystery_Football",
      ]);
      expect(button(element, "Add: mystery_other")).toBe(before);
    });

    describe("what waits for a question", () => {
      const old = (entities: FixtureEntity[]): FixtureEntity[] =>
        entities.map((entity) => ({ ...entity, updated: "2020-01-01T00:00:00Z" }));
      const METERS = many(3, (index) =>
        value(`Meter_${index}`, "power", {
          platform: "mystery_meters",
          attributes: { device_class: "power" },
        }),
      );
      const BASIN = [value("Basin", "level", { attributes: { device_class: "volume_storage" } })];
      const PEOPLE = [person("ada", "home"), person("ben", "home")];
      const FIVE = [...PEOPLE, ...SCALE, ...METERS, ...POLLEN, ...BASIN, ...POOL];
      const WAITS = "Measures fill level, fits no topic · Other questions come first";
      const lineOf = (element: Element, name: string): HTMLElement =>
        findAll(element, ".source").find((line) => textOf(line).startsWith(name))!;

      it("says why, and can be added", async () => {
        const { element, server, hass } = await open(FIVE);
        // Three questions and two people.
        expect(items(element)).toHaveLength(5);
        await openRest(element);
        expect(visible(lineOf(element, "mystery_Basin"))).toBe(`mystery_Basin ${WAITS} 1 Add`);
        expect(visible(lineOf(element, "mystery_Scale"))).toBe("mystery_Scale 2 Add");
        await press(element, "Add: mystery_Basin");
        await press(element, "Environment: mystery_Basin");
        expect(server.topics).toEqual({ sources: { mystery_Basin: "environment" } });
        window.history.replaceState(null, "", "/my-home/home");
        element.remove();
        window.history.replaceState(null, "", PAGE);
        const again = await show(hass, server.saved.strategy!);
        expect(headings(again)).toContain("Good to know");
        expect(names(again)).toContain("mystery_Basin");
      });

      it("keeps its reason while the page is open, also when it is drawn anew", async () => {
        const { element, server } = await open(FIVE);
        await openRest(element);
        const waiting = (card: Element): string[] =>
          findAll(card, ".source")
            .map(textOf)
            .filter((text) => text.includes("Other questions"));
        const order = (card: Element): (string | null)[] =>
          findAll(card, ".source button").map((item) => item.getAttribute("aria-label"));
        const [before, places] = [waiting(element), order(element)];
        expect(before).toHaveLength(2);
        const next = await drawnAnew(element, server);
        next.hass = connect(fixtureHass(AREAS, old(FIVE)), server);
        await settle(next);
        expect(waiting(next)).toEqual(before);
        // With the questions gone, it still says what applied when the page was opened.
        await press(next, "Leave all out");
        const last = await drawnAnew(next, server);
        expect(waiting(last)).toEqual(before);
        expect(order(last)).toEqual(places);
      });

      it("names a device of a carrier once its devices are open", async () => {
        const scale = old(SCALE).map((entity) => ({ ...entity, platform: "mqtt" }));
        const { element } = await open([...PEOPLE, ...scale]);
        await openRest(element);
        expect(findAll(element, ".source").map(textOf)).toEqual(["mqtt 2 Add"]);
        await press(element, "Add: mqtt");
        expect(textOf(find(element, ".device"))).toBe("Scale Health · No current value 2 Add");
      });

      it("says it at the integration where nothing can be chosen", async () => {
        const scale = old(SCALE).map((entity) => ({ ...entity, platform: "mqtt" }));
        const { element } = await open([...PEOPLE, ...scale]);
        element.preview = true;
        await openRest(element);
        expect(findAll(element, ".source").map(textOf)).toEqual([
          "mqtt Health · No current value 2",
        ]);
      });

      it("is told to nobody else", async () => {
        const { element } = await open([...old(SCALE), ...old(METERS)], { isAdmin: false });
        await openRest(element);
        expect(findAll(element, ".source").map(textOf)).toEqual(["mystery_meters 3"]);
      });
    });

    it("opens the devices of an integration that only carries them", async () => {
      const carried = many(53, (index) => value(`thing${index}`, "x", { platform: "mqtt" }));
      const { element, server } = await open(carried);
      await openRest(element);
      expect(findAll(element, ".source").map(textOf)).toEqual(["mqtt 53 Add"]);
      await press(element, "Add: mqtt");
      expect(isOpen(element, "Add: mqtt")).toBe("true");
      const devices = findAll(element, ".device").map(textOf);
      expect(devices).toHaveLength(51);
      expect(devices[0]).toBe("thing1 1 Add");
      expect(devices.at(-1)).toBe("and 3 more");
      await press(element, "Add: thing2");
      await press(element, "Energy: thing2");
      expect(server.topics).toEqual({ sources: { thing2: "energy" } });
    });

    it.each(["leave_out", "energy"] as const)(
      "is faint where the choice for every device wins: %s",
      async (choice) => {
        const status = value("Pool", "status");
        const spare = { ...value("Spare", "status"), platform: "mystery_Pool" };
        const setting = {
          ...value("Lid", "mode", { category: "config" }),
          platform: "mystery_Pool",
        };
        const extra = { ...value("Hub", "x"), platform: "mystery_Pool" };
        const topics: TopicsConfig = { sources: { Pool: choice } };
        const entities = choice === "energy" ? [...POOL, setting, extra] : [status, setting];
        if (choice === "energy") topics.sources!.Hub = "leave_out";
        const { element, server } = await open(entities, { server: new Server(topics) });
        await openRest(element);
        expect(button(element, "Add: mystery_Pool").disabled).toBe(true);
        element.remove();
        const more = await show(connect(fixtureHass(AREAS, [...entities, spare]), server), {
          type,
          topics,
        });
        await settle(more);
        expect(button(more, "Add: mystery_Pool").disabled).toBe(false);
      },
    );

    it("offers no answer any more once the last device has a choice of its own", async () => {
      const { element, server } = await open(POOL);
      await openRest(element);
      await press(element, "Add: mystery_Pool");
      expect(button(element, "Media: mystery_Pool").disabled).toBe(false);
      await press(element, "Leave out: Pool");
      expect(server.topics).toEqual({ sources: { Pool: "leave_out" } });
      expect(button(element, "Media: mystery_Pool").disabled).toBe(true);
    });

    it("can still be closed when it turned faint while its question was open", async () => {
      const { element } = await open(POOL);
      await openRest(element);
      await press(element, "Add: mystery_Pool");
      await press(element, "Leave out: Pool");
      expect(button(element, "Media: mystery_Pool").disabled).toBe(true);
      await press(element, "Add: mystery_Pool");
      expect(findAll(element, "[role=group]")).toHaveLength(0);
      expect(button(element, "Add: mystery_Pool").disabled).toBe(true);
    });

    it("has an effect for a device of a carrier, also if that was left out", async () => {
      const topics: TopicsConfig = { sources: { thing: "leave_out", mqtt: "media" } };
      const server = new Server(topics);
      const { element } = await open([value("thing", "x", { platform: "mqtt" })], { server });
      await openRest(element);
      await press(element, "Add: mqtt");
      await press(element, "Add: thing");
      await press(element, "Energy: thing");
      expect(server.topics!.sources).toEqual({ thing: "energy", mqtt: "media" });
      expect(textOf(findAll(element, ".device")[0]!)).toContain("Energy · Chosen by you");
    });

    it("has no button for what has only settings", async () => {
      const { element } = await open([value("fan", "mode", { category: "config" })]);
      await openRest(element);
      expect(findAll(element, ".source").map(textOf)).toEqual(["mystery_fan 1"]);
    });

    it("says that it was not saved", async () => {
      const { element, server } = await open(football);
      await openRest(element);
      server.failure = { message: "Disk full" };
      await press(element, "Add: mystery_Football");
      await press(element, "Media: mystery_Football");
      expect(visible(find(element, ".source"))).toContain("Not saved, see below");
      expect(find(element, ".source").classList.contains("warning")).toBe(true);
    });

    it("draws nothing of 1800 devices before it is opened", async () => {
      const carried = many(1800, (index) => value(`thing${index}`, "x", { platform: "mqtt" }));
      const { element } = await open(carried);
      expect(findAll(element, "li")).toHaveLength(1);
      await openRest(element);
      expect(findAll(element, "li")).toHaveLength(2);
    });
  });
});

describe("a lamp and its switch", () => {
  const PAIR_NAME = "Lamp and switch · Hall";

  it.each([
    ["Connect", LIGHT_PAIRS, "Now one light"],
    ["Do not connect", { [PAIR.switchId]: false }, "Not connected"],
  ])("are answered with %s", async (label, light_pairs, text) => {
    const { element, server } = await open(lampWithSwitch("hall"));
    expect(server.saved.strategy).toEqual({ type });
    await press(element, `${label}: ${PAIR_NAME}`);
    expect(server.saved.strategy).toEqual({ type, light_pairs });
    expect(visible(itemOf(element, PAIR_NAME))).toContain(text);
    expect(visible(itemOf(await drawnAnew(element, server), PAIR_NAME))).toContain(text);
  });

  it("are among the lines to copy where the dashboard is a file", async () => {
    const server = new Server();
    server.failure = { message: "Not supported" };
    const { element } = await open(lampWithSwitch("hall"), { server });
    await press(element, `Connect: ${PAIR_NAME}`);
    expect(find(element, "pre").textContent).toBe(toYaml({ light_pairs: LIGHT_PAIRS }, "  "));
  });
});
