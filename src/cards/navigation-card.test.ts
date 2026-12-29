import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { find, findAll, mount, textOf } from "../../test/mount";
import type { NavigationCard, Page } from "./navigation-card";

const HOME: Page = { title: "Home", path: "home", icon: "mdi:home" };
const ENERGY: Page = { title: "Energy", path: "energy" };

const bar = (pages: Page[], userId = "abc", current = "home"): Promise<NavigationCard> =>
  mount<NavigationCard>("fh-navigation-card", {
    hass: { ...fixtureHass({}, []), user: { id: userId } },
    config: { type: "", pages, current },
  });

afterEach(() => {
  document.body.replaceChildren();
  window.history.replaceState(null, "", "/");
});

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

  it("leaves out what the user may not see, and disappears with a single page", async () => {
    const own: Page = { ...ENERGY, visible: [{ user: "abc" }] };
    expect(findAll(await bar([HOME, own]), ".page")).toHaveLength(2);
    expect(findAll(await bar([HOME, own], "other"), "nav")).toHaveLength(0);
    expect(findAll(await bar([HOME, { ...ENERGY, visible: false }]), "nav")).toHaveLength(0);
  });

  /** Puts the card into Home Assistant's page and returns the element with the background. */
  async function onPage(current: string, pages: Page[]): Promise<[NavigationCard, HTMLElement]> {
    const page = document.body.appendChild(document.createElement("hui-view-container"));
    const card = await bar(pages, "abc", current);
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
    const [, home] = await onPage("home", [HOME, ENERGY]);
    expect(radius(home)).toBe("");
  });
});
