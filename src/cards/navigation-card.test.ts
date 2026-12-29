import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { find, findAll, mount, textOf } from "../../test/mount";
import type { NavigationCard, Page } from "./navigation-card";

const HOME: Page = { title: "Home", path: "home", icon: "mdi:home" };
const ENERGY: Page = { title: "Energy", path: "energy" };

const bar = (pages: Page[], userId = "abc"): Promise<NavigationCard> =>
  mount<NavigationCard>("fh-navigation-card", {
    hass: { ...fixtureHass({}, []), user: { id: userId } },
    config: { type: "", pages, current: "home" },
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

  it("keeps room for itself at the end of the page while it is shown", async () => {
    const page = document.body.appendChild(document.createElement("hui-view-container"));
    const root = page.attachShadow({ mode: "open" });
    const card = await bar([HOME, ENERGY]);
    root.append(card);
    expect(page.style.paddingBottom).toContain("84px");
    card.remove();
    expect(page.style.cssText).toBe("");
  });
});
