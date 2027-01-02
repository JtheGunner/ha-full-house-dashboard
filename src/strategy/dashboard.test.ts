import { ADA, BEN, watch } from "../../test/activity";
import { HOME_CHIPS } from "../cards/header-card";
import { describe, expect, it } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { HOMES } from "../../test/homes";
import { withDevice } from "../../test/homes/changes";
import {
  browser,
  calendar,
  contact,
  EDITABLE,
  light,
  list,
  machine,
  many,
  single,
  unregistered,
  vacuum,
} from "../../test/homes/parts";
import { repository, speedTest, storageServer } from "../../test/homes/topic-pages";
import "../../test/mount";
import type { Page } from "../core/bar";
import type { FullHouseConfig, MomentRule, ViewConfig } from "../core/config";
import { buildHome } from "../core/home-model";
import type { HomeAssistant } from "../core/types";
import { FullHouseStrategy, generateDashboard } from "./dashboard";
import type { GeneratedView } from "./view";

const CONFIG: FullHouseConfig = { type: "custom:full-house" };

const home = (language?: string) =>
  fixtureHass(
    { living: "Living room", bath: "Bathroom", online: "Online services" },
    [
      { id: "light.lamp", area: "living" },
      { id: "climate.heating", area: "living" },
      { id: "binary_sensor.door", area: "living", attributes: { device_class: "door" } },
      { id: "light.bath", area: "bath" },
      { id: "sensor.followers", area: "online" },
    ],
    language,
  );

/** Without pages of the user every view is one of ours. */
const everything = (config: FullHouseConfig, hass: HomeAssistant) =>
  generateDashboard(config, hass) as { title: string; views: GeneratedView[] };

const isFoundLink = ({ cards }: GeneratedView["sections"][number]): boolean =>
  cards[0]?.type === "custom:fh-found-link-card";

const SUGGESTIONS = "custom:fh-suggestions-card";

const isBar = ({ type }: { type: string }): boolean => type === "custom:fh-navigation-card";

/** Without "What was found", the links to it and the bar, which are on every page. */
const automatic: typeof everything = (config, hass) => {
  const { title, views } = everything(config, hass);
  return {
    title,
    views: views
      .filter(({ path }) => path !== "topic-found")
      .map((view) => ({
        ...view,
        sections: view.sections
          ?.filter((section) => !isFoundLink(section))
          .map((section) => ({ ...section, cards: section.cards?.filter((card) => !isBar(card)) })),
      })),
  };
};

const headings = (view: GeneratedView | undefined): unknown[] =>
  view!.sections.flatMap((section) =>
    section.cards
      .filter((card) => card.type === "custom:fh-heading-card")
      .map((card) => card.heading),
  );

describe("generateDashboard", () => {
  it("needs no configuration: a home view and one subview per room", () => {
    const { views } = automatic(CONFIG, home());
    expect(views.map(({ path, subview }) => [path, subview ?? false])).toEqual([
      ["home", false],
      ["room-bath", true],
      ["room-living", true],
    ]);
  });

  it("puts a tile for every room on the home view", () => {
    const tiles = automatic(CONFIG, home())
      .views[0]!.sections[0]!.cards.filter((card) => card.type === "custom:fh-room-card")
      .map((card) => card.room);
    expect(tiles).toEqual(["living", "bath"]);
  });

  it("begins with the main room", () => {
    const tiles = (config: object): unknown[] =>
      automatic({ ...CONFIG, ...config }, home())
        .views[0]!.sections[0]!.cards.filter((card) => card.type === "custom:fh-room-card")
        .map((card) => [card.room, card.wide]);
    const busiestFirst = [
      ["living", true],
      ["bath", false],
    ];
    expect(tiles({})).toEqual(busiestFirst);
    expect(tiles({ room_order: ["bath"] })).toEqual([
      ["bath", true],
      ["living", false],
    ]);
    expect(tiles({ style: "sky" })).toEqual(busiestFirst);
    expect(automatic(CONFIG, fixtureHass({}, [])).views).toHaveLength(1);
  });

  it("gives headings and lists a line of their own, however wide the section is", () => {
    for (const type of ["fh-heading-card", "fh-devices-card"]) {
      const card = document.createElement(type) as HTMLElement & {
        getGridOptions(): { columns: unknown };
      };
      expect(card.getGridOptions().columns, type).toBe("full");
    }
  });

  it("puts what is active beside the rooms, or in one row above them, never both", () => {
    const [view, ...rooms] = automatic(CONFIG, home()).views;
    const active = (visibility: object[], extra: object = {}): object[] => [
      { type: "custom:fh-heading-card", dashboard: CONFIG, heading: "Active now", visibility },
      { type: "custom:fh-active-card", dashboard: CONFIG, ...extra, visibility },
    ];
    const beside = [{ condition: "view_columns", min: 2 }];
    // Without tabs, and without a gap where it is empty.
    expect(view!.sidebar).toEqual({
      sections: [{ type: "grid", cards: active(beside) }],
      visibility: beside,
    });
    const [header, ...cards] = view!.sections[0]!.cards;
    expect(header!.type).toBe("custom:fh-header-card");
    expect(cards.slice(0, 2)).toEqual(
      active([{ condition: "view_columns", max: 1 }], { row: true }),
    );
    expect(cards[2]).toMatchObject({ type: "custom:fh-heading-card", heading: "Rooms" });
    expect(rooms.every((room) => room.sidebar === undefined)).toBe(true);
  });

  it("keeps an area called home apart from the home view", () => {
    const hass = fixtureHass({ home: "Home" }, [{ id: "light.lamp", area: "home" }]);
    const paths = automatic(CONFIG, hass).views.map((view) => view.path);
    expect(new Set(paths).size).toBe(2);
  });

  it("hides entities in both spellings", () => {
    const hass = fixtureHass({ living: "Living room" }, [
      { id: "light.a", area: "living" },
      { id: "light.b", area: "living" },
      { id: "light.c", area: "living" },
    ]);
    const config = { ...CONFIG, hide: ["light.a", { entity: "light.b" }] };
    expect(buildHome(hass, config).rooms[0]!.lights).toEqual(["light.c"]);
  });

  it("groups a room by kind and leaves out kinds it does not have", () => {
    const { views } = automatic(CONFIG, home());
    expect(headings(views[2])).toEqual(["Lights", "Climate", "Sensors"]);
    expect(headings(views[1])).toEqual(["Lights"]);
  });

  it("speaks German, and English when the language is unknown or missing", () => {
    expect(headings(automatic(CONFIG, home("de")).views[2])[0]).toBe("Licht");
    expect(headings(automatic(CONFIG, home("fi")).views[2])[0]).toBe("Lights");
    const without = { ...home(), locale: undefined };
    expect(headings(automatic(CONFIG, without).views[2])[0]).toBe("Lights");
  });

  it("applies the configuration and hands it to every own card", () => {
    const config: FullHouseConfig = {
      ...CONFIG,
      title: "My home",
      room_order: ["living"],
      rooms: { living: { name: "Lounge" }, bath: { hide: true } },
    };
    const { title, views } = automatic(config, home());
    expect(title).toBe("My home");
    expect(views.map((view) => view.title)).toEqual(["My home", "Lounge"]);
    const own = views
      .flatMap((view) => [...view.sections, ...(view.sidebar?.sections ?? [])])
      .flatMap((section) => section.cards)
      .filter((card) => card.type.startsWith("custom:fh-"));
    expect(own.every((card) => card.dashboard === config)).toBe(true);
  });

  it("hands its configuration on for the time after Home Assistant takes control", () => {
    expect(generateDashboard(CONFIG, home()).full_house).toBe(CONFIG);
  });

  it("uses only cards that exist", () => {
    const types = new Set(
      automatic(CONFIG, home()).views.flatMap((view) =>
        [...view.sections, ...(view.sidebar?.sections ?? [])].flatMap((section) =>
          section.cards.map((card) => card.type),
        ),
      ),
    );
    for (const type of types)
      expect(customElements.get(type.replace("custom:", "")), type).toBeDefined();
  });

  it("refuses a style that does not exist", () => {
    expect(() => automatic({ ...CONFIG, style: "glass" as never }, home())).toThrow(
      /style must be lamplight/,
    );
  });

  it("refuses a broken configuration with a readable message", () => {
    expect(() => automatic({ ...CONFIG, hide: "light.a" as never }, home())).toThrow(
      /hide must be a list/,
    );
    expect(() => automatic({ ...CONFIG, hide: "light.a" as never }, home("de"))).toThrow(
      /hide muss eine Liste sein/,
    );
  });
});

describe("topics", () => {
  const MACHINES = [...machine("washer", "miele", "bath"), ...machine("dryer", "miele", "bath")];
  const DOORS = [...contact("front"), ...contact("terrace", "living")];
  const AREAS = { living: "Living room", bath: "Bathroom" };
  const LIGHTS = [light("lamp", "living"), light("mirror", "bath")];
  const viewsOf = (entities: FixtureEntity[], config: Partial<FullHouseConfig> = {}) =>
    automatic({ ...CONFIG, ...config }, fixtureHass(AREAS, [...LIGHTS, ...entities])).views;
  const outline = (view: GeneratedView): unknown[] =>
    view.sections[0]!.cards.map(
      ({ type, heading, room, topic }) => heading ?? room ?? topic ?? type,
    );
  const topicPages = (views: GeneratedView[]): string[] =>
    views.map(({ path }) => path).filter((path) => path.startsWith("topic-"));
  /** The cards of each section after the header, headings by their text. */
  const sections = (view: GeneratedView): string[] =>
    view.sections
      .slice(1)
      .map(({ cards }) =>
        cards
          .map(({ type, heading, entity, entities, machines, robots }) =>
            [
              heading ?? type.replace("custom:", ""),
              entity ?? entities,
              machines && "machines",
              robots && "robots",
            ]
              .filter(Boolean)
              .join(" "),
          )
          .join(", "),
      );

  it("come after the rooms, with one tile each, and have a page", () => {
    const views = viewsOf([...MACHINES, ...DOORS]);
    expect(outline(views[0]!)).toEqual([
      "custom:fh-header-card",
      "Active now",
      "custom:fh-active-card",
      "Rooms",
      "bath",
      "living",
      "Topics",
      "household",
      "security",
      SUGGESTIONS,
    ]);
    expect(topicPages(views)).toEqual(["topic-household", "topic-security"]);
    const page = views.find(({ path }) => path === "topic-household")!;
    expect(page).toMatchObject({ title: "Household", subview: true, icon: "mdi:washing-machine" });
    expect(page.sections[0]!.cards).toMatchObject([
      { type: "custom:fh-header-card", title: "Household" },
    ]);
  });

  describe("with names that the user chose", () => {
    const names = { today: "Agenda", household: "Chores", security: "Safety" };
    const config: Partial<FullHouseConfig> = { topics: { names }, bar: { home: "Base" } };
    const page = (views: GeneratedView[], path: string): GeneratedView =>
      views.find((view) => view.path === path)!;
    const titles = (view: GeneratedView): unknown[] => [
      view.title,
      (view.sections[0]!.cards[0] as { title?: string }).title,
    ];
    const [washer] = [machine("washer", "miele", "bath")];

    it("gives them to a page and its header card", () => {
      const views = viewsOf([...washer!, ...DOORS, ...MACHINES, calendar("family")], config);
      expect(titles(page(views, "topic-today"))).toEqual(["Agenda", "Agenda"]);
      expect(titles(page(views, "topic-household"))).toEqual(["Chores", "Chores"]);
      expect(titles(page(views, "topic-security"))).toEqual(["Safety", "Safety"]);
    });

    it("calls a shared page and its headings after them", () => {
      const shared = page(viewsOf([...washer!, ...contact("front")], config), "topic-home");
      expect(titles(shared)).toEqual(["Chores and Safety", "Chores and Safety"]);
      expect(sections(shared)).toEqual([
        "Safety, fh-security-card",
        "Chores, fh-devices-card machines robots",
        "fh-household-card",
      ]);
    });

    it("keeps the usual ones in the card of the bar, which lays them over", () => {
      const views = everything(
        { ...CONFIG, ...config },
        fixtureHass(AREAS, [...LIGHTS, ...MACHINES, ...DOORS, calendar("family")]),
      ).views;
      const bar = views[0]!.sections!.flatMap(({ cards }) => cards).find(isBar)!;
      expect((bar.pages as Page[]).map(({ title }) => title)).toEqual([
        "Home",
        "Today",
        "Household",
        "Security",
      ]);
    });
  });

  describe("about software and machines", () => {
    const CODE = many(3, (index) => repository(`repo_${index}`));
    const SERVER = [...storageServer({ datasets: 2 }), ...speedTest()];
    const tiles = ([view]: GeneratedView[]): unknown[] =>
      view!.sections[0]!.cards.filter(({ type }) => type === "custom:fh-field-card").map(
        ({ topic }) => topic,
      );

    it("come after Household and Security, each with a page", () => {
      const views = viewsOf([...MACHINES, ...DOORS, ...CODE, ...SERVER]);
      expect(outline(views[0]!).slice(-6)).toEqual([
        "Topics",
        "household",
        "security",
        "projects",
        "technology",
        SUGGESTIONS,
      ]);
      expect(topicPages(views).slice(-2)).toEqual(["topic-projects", "topic-technology"]);
      const page = views.find(({ path }) => path === "topic-projects")!;
      expect(page).toMatchObject({ title: "Projects", subview: true, icon: "mdi:source-branch" });
      expect(sections(page)).toEqual(["fh-field-page-card"]);
    });

    it("come after energy, which has a page where the home has a meter", () => {
      const meter = single("sensor", "meter", undefined, {
        key: "grid_power",
        attributes: { device_class: "power", unit_of_measurement: "W" },
      });
      const views = viewsOf([...CODE, meter]);
      expect(tiles(views)).toEqual(["energy", "projects"]);
      const page = views.find(({ path }) => path === "topic-energy")!;
      expect(page).toMatchObject({ title: "Energy", icon: "mdi:lightning-bolt-outline" });
      expect(sections(page)).toEqual(["fh-energy-page-card"]);
      const bar = everything(CONFIG, fixtureHass(AREAS, [...CODE, meter]))
        .views[0]!.sections.flatMap(({ cards }) => cards)
        .find(isBar)!;
      expect(bar.pages).toContainEqual(
        expect.objectContaining({ title: "Energy", path: "topic-energy" }),
      );
    });

    it("stay where they are when the moment area is switched on", () => {
      const entities = [...MACHINES, ...DOORS, ...CODE, ...SERVER];
      const [without, withArea] = [
        viewsOf(entities),
        viewsOf(entities, { moment: { enabled: true } }),
      ];
      const types = (view: GeneratedView): string[] =>
        view.sections[0]!.cards.map(({ type }) => type);
      const [header, ...rest] = types(without[0]!);
      expect(types(withArea[0]!)).toEqual([header, "custom:fh-moment-card", ...rest]);
      expect(topicPages(withArea)).toEqual(topicPages(without));
    });

    it("share a page where both are small, and have none with too little", () => {
      const both = viewsOf([...CODE.slice(0, 20), ...speedTest()]);
      expect([tiles(both), topicPages(both)]).toEqual([
        ["projects_technology"],
        ["topic-projects-technology"],
      ]);
      expect(tiles(viewsOf(speedTest()))).toEqual([]);
    });

    it("follow the settings in name and visibility", () => {
      const topics = { hide: ["technology" as const], names: { development: "Work" } };
      const views = viewsOf([...CODE, ...SERVER], { topics });
      expect(tiles(views)).toEqual(["projects"]);
      expect(views.find(({ path }) => path === "topic-projects")!.title).toBe("Work");
    });

    it("tell a heading that only they stand below it", () => {
      const flag = (entities: FixtureEntity[]): unknown =>
        viewsOf(entities)[0]!.sections[0]!.cards.find(({ heading }) => heading === "Topics")!
          .for_topics;
      expect(flag(CODE)).toEqual(["projects"]);
      expect(flag([...DOORS, ...CODE])).toEqual(["security", "projects"]);
    });
  });

  describe("about the people of the home", () => {
    const WATCH = [...watch(), ADA];

    it("are missing until somebody says whose the watch is", () => {
      expect(topicPages(viewsOf([...WATCH, BEN]))).not.toContain("topic-activity");
      const topics = { owners: { watch: "person.ben" } };
      expect(topicPages(viewsOf([...WATCH, BEN], { topics }))).toContain("topic-activity");
    });

    it("come last, with a page, for a dashboard that is the same for everybody", () => {
      const views = viewsOf([...MACHINES, ...speedTest(), ...WATCH]);
      const types = views[0]!.sections[0]!.cards.map(({ type }) => type);
      expect(types.indexOf("custom:fh-activity-card")).toBeGreaterThan(
        types.lastIndexOf("custom:fh-topic-card"),
      );
      expect(topicPages(views).at(-1)).toBe("topic-activity");
      const page = views.find(({ path }) => path === "topic-activity")!;
      expect(page).toMatchObject({ title: "Activity", subview: true, icon: "mdi:walk" });
      expect(sections(page)).toEqual(["fh-activity-page-card"]);
      // What is stored on a dashboard after "Take control" is for everybody.
      expect(JSON.stringify(views)).not.toMatch(/6240|sensor\.watch/);
    });

    it("stand behind What was found, which can add them while it is open", () => {
      const paths = (config?: object) => viewsOf([...WATCH, BEN], config).map(({ path }) => path);
      const before = paths();
      const after = paths({ topics: { owners: { watch: "person.ben" } } });
      // Home Assistant keeps the place of a page in the list, not its path.
      expect(after.indexOf("topic-found")).toBe(before.indexOf("topic-found"));
      expect(after).toHaveLength(before.length + 1);
    });

    it("follow the settings, and are missing where nobody has such a device", () => {
      const hidden = viewsOf(WATCH, { topics: { hide: ["activity"] } });
      expect(topicPages(hidden)).not.toContain("topic-activity");
      expect(topicPages(viewsOf([ADA, BEN, ...MACHINES]))).not.toContain("topic-activity");
      const named = viewsOf(WATCH, { topics: { names: { activity: "Fitness" } } });
      expect(named.find(({ path }) => path === "topic-activity")!.title).toBe("Fitness");
    });

    it("tell a heading that only they stand below it", () => {
      const heading = viewsOf(WATCH)[0]!.sections[0]!.cards.find((c) => c.heading === "Topics")!;
      expect(heading.for_topics).toEqual(["activity"]);
    });
  });

  it("have only a title above their page, by the options of the header card", () => {
    const views = viewsOf([...MACHINES, ...DOORS, calendar("family"), light("lost")]);
    for (const path of ["topic-today", "topic-household", "topic-security", "topic-unassigned"])
      expect(views.find((view) => view.path === path)!.sections[0]!.cards[0]).toMatchObject({
        hide_date: true,
        hide_chips: [...HOME_CHIPS],
      });
  });

  it("have the next event in the header instead of a card for today, which has a page of its own", () => {
    const views = viewsOf([...DOORS, calendar("family"), list("home", EDITABLE)]);
    expect(outline(views[0]!)).not.toContain("custom:fh-today-card");
    expect(views[0]!.sections[0]!.cards[0]).toMatchObject({ next_event: true });
    for (const { sections } of views.slice(1))
      expect(sections[0]!.cards[0]).not.toHaveProperty("next_event");
    expect(topicPages(views)).toEqual(["topic-today", "topic-security"]);
    const page = views.find(({ path }) => path === "topic-today")!;
    expect(page).toMatchObject({ title: "Today", subview: true, icon: "mdi:calendar-outline" });
    expect(sections(page)).toEqual(["fh-today-page-card"]);
  });

  it("have no today without a calendar or a list of one's own", () => {
    const shopping = list("shopping_list", EDITABLE, { platform: "shopping_list" });
    const views = viewsOf([...DOORS, shopping]);
    expect(outline(views[0]!)).not.toContain("custom:fh-today-card");
    expect(views[0]!.sections[0]!.cards[0]).not.toHaveProperty("next_event");
    expect(topicPages(views)).toEqual(["topic-security"]);
  });

  it("change nothing where there are none", () => {
    const views = automatic(CONFIG, HOMES.smallFlat!()).views;
    expect(headings(views[0])).toEqual(["Active now", "Rooms"]);
    expect(topicPages(views)).toEqual([]);
    expect(
      topicPages(viewsOf([...MACHINES, ...DOORS], { topics: { hide: ["security"] } })),
    ).toEqual(["topic-household"]);
  });

  it("have the line about suggestions after them, at the very end", () => {
    for (const entities of [[], [...MACHINES, ...DOORS]]) {
      const [view] = viewsOf(entities);
      expect(view!.sections[0]!.cards.at(-1)).toEqual({
        type: "custom:fh-suggestions-card",
        dashboard: CONFIG,
      });
      expect(outline(view!).filter((item) => item === SUGGESTIONS)).toHaveLength(1);
    }
  });

  it("have machines and vacuums in one section and the lines in another", () => {
    const views = viewsOf([...MACHINES, ...vacuum("robot", "living")]);
    expect(sections(views.find(({ path }) => path === "topic-household")!)).toEqual([
      "Devices, fh-devices-card machines robots",
      "fh-household-card",
    ]);
    const plants = ["a", "b"].map((name) => unregistered(`plant.${name}`));
    expect(sections(viewsOf(plants).at(-1)!)).toEqual(["fh-household-card"]);
  });

  it("share a page where a tile holds both, each as a section of its own", () => {
    const [washer] = [machine("washer", "miele", "bath")];
    const shared = viewsOf([...washer!, ...contact("front")]);
    expect(topicPages(shared)).toEqual(["topic-home"]);
    expect(shared.at(-1)!.title).toBe("At home");
    const both = [
      "Security, fh-security-card",
      "Household, fh-devices-card machines robots",
      "fh-household-card",
    ];
    expect(sections(shared.at(-1)!)).toEqual(both);
    expect(sections(viewsOf([...washer!, ...DOORS]).at(-1)!)).toEqual(both);
    expect(sections(viewsOf([...MACHINES, ...contact("front")]).at(-1)!)).toEqual([
      "Household, fh-devices-card machines robots",
      "fh-household-card",
      "Security, fh-security-card",
    ]);
  });

  it("tell their cards when a section has a heading above them", () => {
    const flags = (entities: FixtureEntity[]): unknown[] =>
      viewsOf(entities)
        .filter(({ path }) => path.startsWith("topic-"))
        .flatMap(({ sections }) => sections.flatMap(({ cards }) => cards))
        .filter(({ type }) => /fh-(household|security)-card/.test(type))
        .map(({ below_heading }) => below_heading);
    expect(flags([...machine("washer", "miele", "bath"), ...contact("front")])).toEqual([
      true,
      true,
    ]);
    expect(flags([...MACHINES, ...DOORS])).toEqual([false, false]);
  });

  describe("in the bar", () => {
    type Bar = { type: string; current: string; pages: Page[] };
    const barsOf = (entities: FixtureEntity[], config: Partial<FullHouseConfig> = {}) =>
      everything(
        { ...CONFIG, ...config },
        fixtureHass(AREAS, [...LIGHTS, ...entities], "de"),
      ).views.map(({ path, sections, cards }: GeneratedView & { cards?: Bar[] }) => ({
        path,
        bars: [...(sections ?? []).flatMap(({ cards }) => cards), ...(cards ?? [])].filter(
          isBar,
        ) as unknown as Bar[],
      }));
    const own = [{ title: "Energy", cards: [] }];

    it("are on every page, before those of the user", () => {
      const lost = [light("lost"), ...many(3, (index) => light(`placed${index}`, "living"))];
      const all = barsOf([...MACHINES, ...DOORS, ...lost, calendar("family")], { views: own });
      expect(all.map(({ path, bars }) => [path, bars.map(({ current }) => current)])).toEqual([
        ["home", ["home"]],
        ["topic-found", ["home"]],
        ["room-bath", ["home"]],
        ["room-living", ["home"]],
        ["topic-today", ["topic-today"]],
        ["topic-household", ["topic-household"]],
        ["topic-security", ["topic-security"]],
        ["topic-unassigned", ["home"]],
        ["page-1", ["page-1"]],
      ]);
      const pages = all[0]!.bars[0]!.pages;
      expect(pages.map(({ title, path }) => [title, path])).toEqual([
        ["Start", "home"],
        ["Heute", "topic-today"],
        ["Haushalt", "topic-household"],
        ["Sicherheit", "topic-security"],
        ["Energy", "page-1"],
      ]);
      expect(all.every(({ bars }) => bars[0]!.pages === pages)).toBe(true);
    });

    it("keep their order whatever is more important", () => {
      const many = [...MACHINES, ...machine("dishwasher", "miele", "bath"), ...DOORS];
      const paths = barsOf(many)[0]!.bars[0]!.pages.map(({ path }) => path);
      expect(paths).toEqual(["home", "topic-household", "topic-security"]);
    });

    it("bring it without any setting, also as a shared page with a heart", () => {
      const [home] = barsOf([...machine("washer", "miele", "bath"), ...contact("front")]);
      expect(home!.bars[0]!.pages).toMatchObject([
        { title: "Start", icon: "mdi:home-outline" },
        { title: "Zuhause", path: "topic-home", icon: "mdi:home-heart" },
      ]);
    });

    it("are missing when they are hidden, and what was found brings none", () => {
      const paths = barsOf([...MACHINES, ...DOORS], { topics: { hide: ["security"] } });
      expect(paths[0]!.bars[0]!.pages.map(({ path }) => path)).toEqual(["home", "topic-household"]);
      expect(barsOf([]).flatMap(({ bars }) => bars)).toEqual([]);
    });
  });

  it("use only cards that exist", () => {
    const types = viewsOf([
      ...MACHINES,
      ...DOORS,
      ...vacuum("robot"),
      calendar("family"),
      ...many(3, (index) => repository(`repo_${index}`)),
    ]).flatMap((view) => view.sections.flatMap(({ cards }) => cards.map(({ type }) => type)));
    for (const type of new Set(types))
      expect(customElements.get(type.replace("custom:", "")), type).toBeDefined();
  });

  it("are decided again when entities, devices or areas change", async () => {
    // Home Assistant generates the views again when one of these changes.
    expect(FullHouseStrategy.registryDependencies).toEqual(["entities", "devices", "areas"]);
    const hass = fixtureHass(AREAS, [...LIGHTS, ...DOORS]);
    const pathsOf = async (next: HomeAssistant): Promise<string[]> =>
      (await FullHouseStrategy.generate(CONFIG, next)).views.map(({ path }) => path);
    expect(await pathsOf(hass)).not.toContain("topic-household");
    expect(await pathsOf(withDevice(hass, MACHINES))).toContain("topic-household");
  });
});

describe("what was found", () => {
  const doors = [...contact("front"), ...contact("terrace", "living")];
  const viewsOf = (entities: FixtureEntity[], config: Partial<FullHouseConfig> = {}) =>
    everything({ ...CONFIG, ...config }, fixtureHass({ living: "Living room" }, entities)).views;

  it("comes right after the home view in every home, also in an empty one", () => {
    const bar = { type: "custom:fh-navigation-card" };
    for (const [entities, end] of [
      [[], []],
      [[light("lamp", "living")], []],
      [doors, [bar]],
    ])
      expect(viewsOf(entities as FixtureEntity[])[1]).toMatchObject({
        path: "topic-found",
        title: "What was found",
        subview: true,
        sections: [
          { cards: [{ type: "custom:fh-header-card", title: "What was found" }] },
          { column_span: 3, cards: [{ type: "custom:fh-found-card", dashboard: CONFIG }, ...end!] },
        ],
      });
  });

  it("is linked at the end of every topic page, and of no other", () => {
    const linked = (views: GeneratedView[]): string[] =>
      views.filter(({ sections }) => isFoundLink(sections.at(-1)!)).map(({ path }) => path);
    const washer = machine("washer", "miele", "living");
    const lamps = many(6, (index) => light(`l${index}`, "living"));
    const views = viewsOf([...doors, ...washer, calendar("family"), light("lost"), ...lamps]);
    expect(linked(views)).toEqual(["topic-today", "topic-security"]);
    expect(linked(viewsOf([...washer, ...contact("front")]))).toEqual(["topic-home"]);
    const machines = [...washer, ...machine("dryer", "miele", "living")];
    expect(linked(viewsOf([...doors, ...machines]))).toEqual(["topic-household", "topic-security"]);
  });
});

describe("devices without a room", () => {
  const AREAS = { living: "Living room" };
  const viewsOf = (entities: FixtureEntity[], config: Partial<FullHouseConfig> = {}) =>
    automatic({ ...CONFIG, ...config }, fixtureHass(AREAS, entities)).views;
  const outline = (view: GeneratedView): unknown[] =>
    view.sections[0]!.cards.map(
      ({ type, heading, room, topic }) => heading ?? room ?? topic ?? type,
    );
  const cardOf = (views: GeneratedView[]) =>
    views[0]!.sections[0]!.cards.find(({ type }) => type === "custom:fh-unassigned-card");
  const pageOf = (views: GeneratedView[]) => views.find(({ path }) => path === "topic-unassigned");
  const placed = many(6, (index) => light(`placed${index}`, "living"));
  const lost = [light("lost"), single("lock", "front"), single("climate", "heating")];

  it("are a card after the rooms and before the topics", () => {
    const views = viewsOf([...placed, ...lost, ...contact("front"), ...contact("back")]);
    expect(outline(views[0]!)).toEqual([
      "custom:fh-header-card",
      "Active now",
      "custom:fh-active-card",
      "Rooms",
      "living",
      "custom:fh-unassigned-card",
      "Topics",
      "security",
      SUGGESTIONS,
    ]);
  });

  it("are one line with a page of their own, grouped by kind like a room", () => {
    const views = viewsOf([...placed, ...lost]);
    expect(cardOf(views)).toEqual({
      type: "custom:fh-unassigned-card",
      dashboard: CONFIG,
      entities: ["light.lost", "lock.front", "climate.heating"],
      is_most: false,
    });
    const page = pageOf(views)!;
    expect(page).toMatchObject({
      title: "Not assigned",
      subview: true,
      icon: "mdi:home-search-outline",
    });
    expect(page.sections[0]!.cards).toMatchObject([
      { type: "custom:fh-header-card", title: "Not assigned" },
      { type: "custom:fh-unassigned-note-card", dashboard: CONFIG },
    ]);
    expect(
      page.sections.slice(1).map(({ cards }) => cards.map((c) => c.heading ?? c.entities)),
    ).toEqual([
      ["Lights", ["light.lost"]],
      ["Climate", ["climate.heating"]],
      ["Devices", ["lock.front"]],
    ]);
  });

  it("lists a light group on the page in place of its lights", () => {
    const group = single("light", "group", undefined, {
      attributes: { entity_id: ["light.a", "light.b"] },
    });
    const page = pageOf(viewsOf([...placed, group, light("a"), light("b")]))!;
    expect(page.sections[1]!.cards[1]!.entities).toEqual(["light.group"]);
  });

  it("are shown on the home view itself where most have no area, without a page", () => {
    const views = viewsOf([light("placed", "living"), ...lost]);
    expect(cardOf(views)).toMatchObject({ is_most: true });
    expect(pageOf(views)).toBeUndefined();
  });

  it("leave no empty heading where there are no rooms", () => {
    const views = viewsOf([light("lost"), single("climate", "heating")]);
    expect(outline(views[0]!)).toEqual([
      "custom:fh-header-card",
      "Active now",
      "custom:fh-active-card",
      "custom:fh-unassigned-card",
      SUGGESTIONS,
    ]);
  });

  it("have neither card nor page where there are none", () => {
    const views = viewsOf(placed);
    expect(cardOf(views)).toBeUndefined();
    expect(pageOf(views)).toBeUndefined();
  });

  it("are none where only browsers that show the dashboard have no room", () => {
    // With a second page, so that there is a bar.
    const hass = fixtureHass(AREAS, [...placed, ...browser(), ...contact("a"), ...contact("b")]);
    const { views } = everything(CONFIG, hass);
    expect(cardOf(views)).toBeUndefined();
    expect(pageOf(views)).toBeUndefined();
    const bars = views.flatMap(({ sections }) =>
      sections.flatMap(({ cards }) => cards.filter(isBar)),
    );
    expect(bars).toHaveLength(views.length);
    for (const { pages } of bars)
      expect((pages as Page[]).map(({ path }) => path)).toEqual(["home", "topic-security"]);
  });

  it("do not include such a browser where others have no room", () => {
    const views = viewsOf([...placed, ...lost, ...browser()]);
    expect(cardOf(views)).toMatchObject({
      entities: ["light.lost", "lock.front", "climate.heating"],
    });
  });

  it("move to their room with an area, without any other disappearing", () => {
    const views = viewsOf([...placed, light("lost", "living"), ...lost.slice(1)]);
    expect(cardOf(views)).toMatchObject({ entities: ["lock.front", "climate.heating"] });
  });
});

describe("moment area on the home view", () => {
  const MOMENT = { enabled: true };
  const RULES: MomentRule[] = [
    {
      name: "Evening",
      icon: "mdi:weather-night",
      when: { type: "time", start: "18:00", end: "23:00" },
    },
  ];

  const cardsOf = (config: FullHouseConfig, hass: HomeAssistant = home()) =>
    automatic(config, hass).views[0]!.sections[0]!.cards;

  /** The generated sections, without the configuration each card holds in `dashboard`. */
  const sectionsWithoutConfig = (config: FullHouseConfig, hass: HomeAssistant = home()) =>
    everything(config, hass).views.map(({ sections }) =>
      sections.map((section) => ({
        ...section,
        cards: section.cards.map((card) =>
          Object.fromEntries(Object.entries(card).filter(([key]) => key !== "dashboard")),
        ),
      })),
    );

  it("is the second card of the home view, right after the header", () => {
    const config = { ...CONFIG, moment: MOMENT };
    const cards = cardsOf(config);
    expect(cards[1]).toEqual({
      type: "custom:fh-moment-card",
      dashboard: config,
      grid_options: { columns: "full" },
    });
    // On a phone, what is active now follows, and then the rooms.
    expect(cards.slice(2, 5)).toMatchObject([
      { type: "custom:fh-heading-card", heading: "Active now" },
      { type: "custom:fh-active-card", row: true },
      { type: "custom:fh-heading-card", heading: "Rooms" },
    ]);
  });

  it("is there without rooms too, right after the header", () => {
    const config = { ...CONFIG, moment: MOMENT };
    const cards = cardsOf(config, fixtureHass({}, []));
    expect(cards.map(({ type }) => type).slice(0, 2)).toEqual([
      "custom:fh-header-card",
      "custom:fh-moment-card",
    ]);
    expect(cards.some(({ heading }) => heading === "Rooms")).toBe(false);
  });

  it("is missing without the setting", () => {
    expect(cardsOf(CONFIG).some(({ type }) => type === "custom:fh-moment-card")).toBe(false);
  });

  it.each([
    ["switched off", { enabled: false, rules: RULES }],
    ["switched off without rules", { enabled: false }],
  ])("is missing when %s, and every section is as without the setting", (_, moment) => {
    const config = { ...CONFIG, moment };
    expect(cardsOf(config).some(({ type }) => type === "custom:fh-moment-card")).toBe(false);
    expect(sectionsWithoutConfig(config)).toEqual(sectionsWithoutConfig(CONFIG));
  });
});

describe("registration", () => {
  it("offers the dashboard once in Home Assistant's list", () => {
    expect(window.customStrategies?.filter(({ type }) => type === "full-house")).toHaveLength(1);
    expect(customElements.get("ll-strategy-dashboard-full-house")).toBeDefined();
  });

  it("describes itself in the language of the page", () => {
    const entry = window.customStrategies!.find(({ type }) => type === "full-house")!;
    document.documentElement.lang = "de";
    expect(entry.description).toMatch(/Räumen und Geräten/);
    document.documentElement.lang = "";
    expect(entry.description).toMatch(/rooms and devices/);
  });
});

describe("pages of the user", () => {
  const ENERGY: ViewConfig = { title: "Energy", icon: "mdi:flash", cards: [{ type: "gauge" }] };
  const GARDEN: ViewConfig = { title: "Garden", path: "garden", sections: [{ type: "grid" }] };
  const views = (...list: ViewConfig[]) =>
    generateDashboard({ ...CONFIG, views: list }, home()).views;
  type Bar = { type: string; current: string; pages: { path: string }[] };
  const bars = (item: unknown): Bar[] => {
    if (typeof item !== "object" || item === null) return [];
    const isBar = (item as Bar).type === "custom:fh-navigation-card";
    return isBar ? [item as Bar] : Object.values(item).flatMap(bars);
  };
  const page = (view: object): ViewConfig =>
    views({ title: "A", ...view }, GARDEN).at(-2) as unknown as ViewConfig;

  it("shows no bar while there is only one page, whatever the number of rooms", () => {
    expect(views().flatMap(bars)).toEqual([]);
    const [bar, ...others] = views({ ...ENERGY, subview: true }).flatMap(bars);
    expect([bar!.pages.length, others]).toEqual([1, []]);
  });

  it("puts one bar on every page and on every room", () => {
    const all = views(ENERGY, GARDEN);
    expect(all.map((view) => view.path)).toEqual([
      "home",
      "topic-found",
      "room-bath",
      "room-living",
      "page-1",
      "garden",
    ]);
    expect(all.map((view) => bars(view).map((bar) => bar.current))).toEqual([
      ["home"],
      ["home"],
      ["home"],
      ["home"],
      ["page-1"],
      ["garden"],
    ]);
    expect(bars(all[0]!)[0]!.pages.map((page) => page.path)).toEqual(["home", "page-1", "garden"]);
  });

  it("replaces Home Assistant's tabs and keeps who may see a page", () => {
    const all = views({ ...ENERGY, visible: [{ user: "abc" }] });
    expect(all.filter((view) => !view.subview).map((view) => view.path)).toEqual(["home"]);
    expect(bars(all[0]!)[0]!.pages[1]).toMatchObject({ visible: [{ user: "abc" }] });
  });

  it("keeps the content of the page and adds only what is missing", () => {
    const [energy, garden] = views({ ...ENERGY, background: "red" }, GARDEN).slice(-2);
    expect(energy).toMatchObject({
      background: "red",
      cards: [{ cards: [{ type: "gauge" }, {}] }],
    });
    expect(garden).toMatchObject({ type: "sections", background: "var(--fh-background)" });
  });

  it("adds no section or card that would take a column on a wide screen", () => {
    const tile = { type: "tile" };
    const hidden = { visibility: [{ condition: "screen" }] };
    const sections = page({
      sections: [
        { type: "grid", cards: [tile] },
        { type: "grid", cards: [tile], ...hidden },
        { type: "grid", cards: [{ ...tile, ...hidden }, { type: "conditional" }] },
      ],
    }).sections!;
    expect(sections.map((section) => bars(section).length)).toEqual([1, 0, 0]);
    const placed = { type: "gauge", view_layout: { position: "sidebar" } };
    const cards = page({ cards: [tile, placed, { ...tile, ...hidden }] }).cards!;
    expect(cards.map((card) => [card.type, bars(card).length])).toEqual([
      ["tile", 0],
      ["vertical-stack", 1],
      ["tile", 0],
    ]);
    expect(cards[1]).toMatchObject({ view_layout: placed.view_layout, cards: [placed, {}] });
  });

  it("gives the bar a place of its own only when nothing on the page is always shown", () => {
    expect(page({ cards: [] }).cards!.map((card) => card.type)).toEqual([
      "custom:fh-navigation-card",
    ]);
    expect(page({ sections: [{ type: "grid", cards: [] }] }).sections).toHaveLength(2);
  });

  it("leaves the place of the bar free of Home Assistant's switch for a sidebar", () => {
    const sidebar = { sections: [], content_label: "Content", sidebar_label: "More" };
    const view = { sections: [{ type: "grid", cards: [{ type: "tile" }] }], sidebar };
    expect(page(view).sidebar).toEqual({ sections: [] });
    const alone = views({ title: "A", subview: true, ...view }).at(-1) as unknown as ViewConfig;
    expect(alone.sidebar).toEqual(sidebar);
  });

  it.each<[string, unknown, RegExp]>([
    ["no title", { cards: [] }, /views\[0\] needs a title/],
    ["no content", { title: "A" }, /views\[0\] needs either cards/],
    ["a panel", { title: "A", type: "panel", cards: [] }, /panels/],
    ["a panel in the older spelling", { title: "A", panel: true, cards: [] }, /panels/],
    ["cards in a view of sections", { title: "A", type: "sections", cards: [] }, /type that fits/],
    [
      "sections in a view of cards",
      { title: "A", type: "masonry", sections: [] },
      /type that fits/,
    ],
    ["cards and sections", { title: "A", cards: [], sections: [] }, /either cards or sections/],
    ["an empty title", { title: " ", cards: [] }, /needs a title/],
    ["a position as path", { title: "A", path: "1", cards: [] }, /numbers are not possible/],
    ["a disguised number", { title: "A", path: "1e1", cards: [] }, /numbers are not possible/],
    ["a strategy", { title: "A", cards: [], strategy: {} }, /strategies/],
    ["a number as path", { title: "A", path: 2026, cards: [] }, /views\[0\]\.path must be a text/],
    ["an empty path", { title: "A", path: "", cards: [] }, /must be a text/],
    ["a path of two parts", { title: "A", path: "a/b", cards: [] }, /must be a text/],
    ["the path of the home", { title: "A", path: "home", cards: [] }, /own path/],
    ["the path of a room", { title: "A", path: "room-energy", cards: [] }, /belong to the rooms/],
  ])("refuses a page with %s", (_, view, message) => {
    expect(() => views(view as ViewConfig)).toThrow(message);
  });

  it("refuses two pages with the same path", () => {
    expect(() => views(GARDEN, GARDEN)).toThrow(/views\[1\]\.path/);
  });
});

describe("title", () => {
  it("names the home view, which Home Assistant shows at the top", () => {
    const config = { type: "custom:full-house", title: "Villa" };
    const { title, views } = generateDashboard(config, fixtureHass({}, []));
    expect(title).toBe("Villa");
    expect(views[0]!.title).toBe("Villa");
  });

  it.each(["en", "de"])("stays empty when none is set, in %s", (language) => {
    const hass = fixtureHass({}, [], language);
    const { title, views } = generateDashboard({ type: "custom:full-house" }, hass);
    expect(title).toBe("");
    // Not left out: Home Assistant would show the name of the dashboard instead.
    expect(views[0]!.title).toBe("");
  });

  it("does not replace the word in the bar, where a long title has no space", () => {
    const views = [{ title: "Energy", cards: [] }];
    const dashboard = generateDashboard(
      { type: "custom:full-house", title: "The villa by the lake", views },
      fixtureHass({}, []),
    );
    const cards = (dashboard.views[0] as GeneratedView).sections[0]!.cards;
    const pages = cards.at(-1)!.pages as { title: string }[];
    expect(pages.map(({ title }) => title)).toEqual(["Home", "Energy"]);
  });
});
