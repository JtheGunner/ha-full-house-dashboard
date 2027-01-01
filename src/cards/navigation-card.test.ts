import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../test/fixture";
import { detector, single, unregistered } from "../../test/homes/parts";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import type { Page } from "../core/bar";
import type { FullHouseConfig } from "../core/config";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import type { NavigationCard } from "./navigation-card";

const HOME: Page = { title: "Home", path: "home", icon: "mdi:home" };
const ENERGY: Page = { title: "Energy", path: "energy" };

const OURS: FullHouseConfig = { type: "custom:full-house" };
const TODAY: Page = { title: "Today", path: "topic-today" };
const HOUSEHOLD: Page = { title: "Household", path: "topic-household" };
const SECURITY: Page = { title: "Security", path: "topic-security" };

const bar = (
  pages: Page[],
  userId = "abc",
  current = "home",
  dashboard?: FullHouseConfig,
): Promise<NavigationCard> =>
  mount<NavigationCard>("fh-navigation-card", {
    hass: { ...fixtureHass({}, []), user: { id: userId } },
    config: { type: "", pages, current, dashboard },
  });

afterEach(() => {
  document.body.replaceChildren();
  window.history.replaceState(null, "", "/");
  forgetDashboards();
  vi.useRealTimers();
});

const titles = (card: NavigationCard): string[] => findAll(card, ".title").map(textOf);

describe("fh-navigation-card", () => {
  it("shows the pages and marks the current one", async () => {
    const card = await bar([HOME, ENERGY]);
    expect(findAll(card, ".page").map(textOf)).toEqual(["Home", "Energy"]);
    expect(findAll(card, ".page").map((page) => page.getAttribute("aria-current"))).toEqual([
      "page",
      null,
    ]);
    expect(find(card, "nav").getAttribute("aria-label")).toBe("Pages");
  });

  it("opens a page of the same dashboard", async () => {
    window.history.replaceState(null, "", "/my-home/home");
    const card = await bar([HOME, ENERGY]);
    let changes = 0;
    card.addEventListener("location-changed", () => changes++);
    findAll(card, ".page")[1]!.click();
    expect([window.location.pathname, changes]).toEqual(["/my-home/energy", 1]);
  });

  it("adds no step back for the page that is open, but leads home from a room", async () => {
    window.history.replaceState(null, "", "/my-home/home");
    const card = await bar([HOME, ENERGY]);
    const before = window.history.length;
    let changes = 0;
    card.addEventListener("location-changed", () => changes++);
    findAll(card, ".page")[0]!.click();
    expect([window.history.length, changes]).toEqual([before, 0]);
    window.history.replaceState(null, "", "/my-home/room-kitchen");
    findAll(card, ".page")[0]!.click();
    expect([window.location.pathname, changes]).toEqual(["/my-home/home", 1]);
  });

  it("follows the user in what it shows and in which order", async () => {
    const show = async (settings: Partial<FullHouseConfig>): Promise<string[]> =>
      titles(await bar([HOME, TODAY, SECURITY, ENERGY], "abc", "home", { ...OURS, ...settings }));
    expect(await show({ bar: { order: ["energy", "gone", "topic-security"] } })).toEqual([
      "Home",
      "Energy",
      "Security",
      "Today",
    ]);
    expect(await show({ bar: { hide: ["topic-today", "gone"] } })).toEqual([
      "Home",
      "Security",
      "Energy",
    ]);
    const home = { hide: ["home"], order: ["energy", "home"] };
    expect(await show({ bar: home })).toEqual(["Home", "Energy", "Today", "Security"]);
    expect(await show({ bar: { hide: ["energy", "topic-today", "topic-security"] } })).toEqual([]);
    expect(await show({ topics: { hide: ["today", "household"] } })).toEqual([
      "Home",
      "Security",
      "Energy",
    ]);
  });

  it("hides a shared page only with both of its topics", async () => {
    const shared: Page = { title: "At home", path: "topic-home" };
    const show = async (hide: ("household" | "security")[]): Promise<string[]> =>
      titles(await bar([HOME, shared, ENERGY], "abc", "home", { ...OURS, topics: { hide } }));
    expect(await show(["household"])).toContain("At home");
    expect(await show(["household", "security"])).toEqual(["Home", "Energy"]);
  });

  it("leaves out a page that was deleted after Take control and gives its space back", async () => {
    const callWS = (async () => ({
      full_house: OURS,
      views: [{ path: "home" }, { path: "topic-security" }],
    })) as HomeAssistant["callWS"];
    const show = async (pages: Page[]): Promise<HTMLElement> => {
      forgetDashboards();
      const page = document.body.appendChild(document.createElement("hui-view-container"));
      page.attachShadow({ mode: "open" });
      const card = document.createElement("fh-navigation-card") as NavigationCard;
      Object.assign(card, {
        hass: { ...fixtureHass({}, []), callWS },
        config: { type: "", pages, current: "home", dashboard: OURS },
      });
      page.shadowRoot!.append(card);
      await card.updateComplete;
      expect(page.style.paddingBottom).toContain("84px");
      await new Promise((resolve) => setTimeout(resolve));
      await card.updateComplete;
      return page;
    };
    const kept = await show([HOME, HOUSEHOLD, SECURITY]);
    expect(titles(kept.shadowRoot!.firstElementChild as NavigationCard)).toEqual([
      "Home",
      "Security",
    ]);
    expect(kept.style.paddingBottom).toContain("84px");
    expect((await show([HOME, HOUSEHOLD])).style.paddingBottom).toBe("");
  });

  describe("with pages that a dashboard has saved", () => {
    const saved = [
      "home",
      "topic-today",
      "topic-household",
      "topic-security",
      "topic-home",
      "topic-projects",
      "topic-technology",
    ].map((path) => ({ title: `My ${path}`, path }));
    const shown = async (settings: Partial<FullHouseConfig>): Promise<string[]> =>
      titles(
        await bar(saved, "abc", "home", {
          ...OURS,
          ...settings,
          // The bar of this test is not that of an administrator.
          topics: { show_to_everyone: true, ...settings.topics },
        }),
      );
    const names = { today: "Agenda", household: "Chores", security: "Safety" };

    it("keeps their titles without names in the settings", async () => {
      // Projects and Technology follow the settings also then.
      const stored = [...saved.slice(0, -2).map(({ title }) => title), "Projects", "Technology"];
      expect(await shown({})).toEqual(stored);
      expect(await shown({ bar: { home: " " }, topics: { names: { today: " " } } })).toEqual(
        stored,
      );
    });

    it("follows the names of the settings", async () => {
      const all = { ...names, development: "Work", technology: "Lab" };
      expect(await shown({ bar: { home: "Base" }, topics: { names: all } })).toEqual([
        "Base",
        "Agenda",
        "Chores",
        "Safety",
        "Chores and Safety",
        "Work",
        "Lab",
      ]);
    });

    it("names a shared page after both, once one of them has a name", async () => {
      expect((await shown({ topics: { names: { security: "Safety" } } }))[4]).toBe(
        "Household and Safety",
      );
    });
  });

  describe("numbers", () => {
    const door = (state: string): FixtureEntity => ({ ...detector("door", "front"), state });
    const smoke = (state: string): FixtureEntity => ({ ...detector("smoke", "smoke"), state });
    const plant = (name: string, state: string): FixtureEntity =>
      unregistered(`plant.${name}`, state);
    const show = (entities: FixtureEntity[], pages = [HOME, TODAY, HOUSEHOLD, SECURITY]) =>
      mount<NavigationCard>("fh-navigation-card", {
        hass: fixtureHass({}, entities),
        config: { type: "", pages, current: "home", dashboard: OURS },
      });
    const counts = (card: NavigationCard): string[] => findAll(card, ".page").map(textOf);

    it("say what is open and what needs the user, and nothing else", async () => {
      const alarm = single("alarm_control_panel", "alarm", undefined, { state: "pending" });
      const silent = { ...detector("window", "back"), state: "unavailable" };
      const all = [door("on"), silent, alarm, plant("a", "problem"), plant("b", "ok")];
      const card = await show(all);
      expect(counts(card)).toEqual(["Home", "Today", "Household 1", "Security 2"]);
      expect(findAll(card, ".warning")).toHaveLength(0);
      const shared = await show(all, [HOME, { title: "At home", path: "topic-home" }]);
      expect(counts(shared)).toEqual(["Home", "At home 3"]);
      expect(counts(await show([door("off"), silent, plant("a", "ok")]))).toEqual([
        "Home",
        "Today",
        "Household",
        "Security",
      ]);
    });

    it("follow every change and warn of danger only", async () => {
      const card = await show([door("off"), smoke("off"), plant("a", "ok"), plant("b", "ok")]);
      const change = async (id: string, state: string): Promise<string> => {
        card.hass = withState(card.hass!, id, state);
        await card.updateComplete;
        return counts(card).join();
      };
      expect(await change("binary_sensor.front", "on")).toBe("Home,Today,Household,Security 1");
      expect(findAll(card, ".warning")).toHaveLength(0);
      expect(await change("binary_sensor.smoke", "on")).toBe("Home,Today,Household,Security 2");
      expect(findAll(card, ".warning").map(textOf)).toEqual(["2"]);
      expect(await change("plant.a", "problem")).toBe("Home,Today,Household 1,Security 2");
    });

    it("are looked at again every minute, because a finished machine only reminds for a while", async () => {
      vi.useFakeTimers();
      const card = await show([door("on")]);
      const draw = vi.spyOn(card, "requestUpdate");
      vi.advanceTimersByTime(60_000);
      expect(draw).toHaveBeenCalled();
    });
  });

  it("leaves out what the user may not see, and disappears with a single page", async () => {
    const own: Page = { ...ENERGY, visible: [{ user: "abc" }] };
    expect(findAll(await bar([HOME, own]), ".page")).toHaveLength(2);
    expect(findAll(await bar([HOME, own], "other"), "nav")).toHaveLength(0);
    expect(findAll(await bar([HOME, { ...ENERGY, visible: false }]), "nav")).toHaveLength(0);
  });

  /** Puts the card into Home Assistant's page and returns the element with the background. */
  async function onPage(current: string, pages: Page[]): Promise<[NavigationCard, HTMLElement]> {
    const page = document.body.appendChild(document.createElement("hui-view-container"));
    const views = [{ title: "Energy", path: "energy", cards: [] }];
    const card = await bar(pages, "abc", current, { ...OURS, views });
    page.attachShadow({ mode: "open" }).append(card);
    await card.updateComplete;
    return [card, page];
  }

  it("keeps space for itself at the end of the page only while it is shown", async () => {
    const [card, page] = await onPage("home", [HOME, ENERGY]);
    expect(page.style.paddingBottom).toContain("84px");
    card.remove();
    expect(page.style.cssText).toBe("");
    const [, alone] = await onPage("home", [HOME]);
    expect(alone.style.paddingBottom).toBe("");
  });

  it("gives other cards the look of the dashboard on the pages of the user", async () => {
    const [card, page] = await onPage("energy", [HOME, ENERGY]);
    const radius = (element: HTMLElement): string =>
      element.style.getPropertyValue("--ha-card-border-radius");
    expect(radius(page)).toBe("var(--fh-radius)");
    card.remove();
    expect(page.style.cssText).toBe("");
    page.style.setProperty("--ha-card-border-radius", "3px"); // from the theme of a page
    page.shadowRoot!.append(card);
    expect(radius(page)).toBe("var(--fh-radius)");
    card.remove();
    expect(radius(page)).toBe("3px");
    for (const current of ["home", "topic-security"]) {
      const [, automatic] = await onPage(current, [HOME, SECURITY, ENERGY]);
      expect(radius(automatic), current).toBe("");
    }
  });
});
