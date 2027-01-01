import type { LitElement } from "lit";
import { afterEach, describe, expect, it } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { mount } from "../../test/mount";
import "../cards/header-card";
import "../cards/navigation-card";
import { adaptFrame, BACKGROUND } from "./page";

interface Frame {
  root: ShadowRoot;
  bar: HTMLElement;
  layer: HTMLElement;
}

/** The parts of Home Assistant's page around our cards, with this background. */
function frame(background: unknown = BACKGROUND): Frame {
  const page = document.body.appendChild(document.createElement("hui-root"));
  const root = page.attachShadow({ mode: "open" });
  const bar = root.appendChild(document.createElement("div"));
  bar.className = "header";
  const layer = root.appendChild(document.createElement("hui-view-background"));
  Object.assign(layer, { background });
  return { root, bar, layer };
}

const cardIn = ({ root }: Frame): HTMLElement => root.appendChild(document.createElement("i"));
const pictureOf = ({ bar }: Frame): string => bar.style.getPropertyValue("background-image");
const topOf = ({ layer }: Frame): string => layer.style.getPropertyValue("top");

afterEach(() => document.body.replaceChildren());

describe("the bar of Home Assistant", () => {
  it("shows the background, which starts at the upper edge, and gives both back", () => {
    const page = frame();
    page.bar.style.setProperty("--bar-box-shadow", "red 0 0 1px");
    const before = page.bar.style.cssText;
    const undo = adaptFrame(cardIn(page), { isEdited: false });
    expect(pictureOf(page)).toContain("--fh-header-image");
    // As large as the page, else it would be another piece than the one behind the bar.
    expect(page.bar.style.getPropertyValue("background-size")).toBe(
      "var(--fh-background-size, 100% 100dvh)",
    );
    expect(page.bar.style.getPropertyValue("background-position")).toBe("center top");
    expect(topOf(page)).toMatch(/^0(px)?$/);
    undo();
    expect(page.bar.style.cssText).toBe(before);
    expect(page.layer.style.cssText).toBe("");
  });

  it("keeps the background while another card of the page still asks for it", () => {
    const page = frame();
    const first = adaptFrame(cardIn(page), { isEdited: false });
    const second = adaptFrame(cardIn(page), { isEdited: false });
    first();
    expect(pictureOf(page)).not.toBe("");
    second();
    expect(pictureOf(page)).toBe("");
  });

  it.each([
    ["with a colour of its own", "red"],
    ["with a picture", { image: "/local/garden.jpg" }],
    ["without a background", null],
  ])("keeps its colour on a page %s", (_, background) => {
    const page = frame(background);
    adaptFrame(cardIn(page), { isEdited: false });
    expect(page.bar.style.cssText).toBe("");
    expect(topOf(page)).toContain("--header-height");
  });

  it("follows the background, which Home Assistant hands over after it put a page back", async () => {
    const page = frame("red");
    /** As the element does it: the property first, then its style. */
    const handOver = async (background: string): Promise<void> => {
      Object.assign(page.layer, { background });
      page.layer.style.setProperty("--view-background", background);
      await Promise.resolve();
    };
    const undo = [cardIn(page), cardIn(page)].map((card) => adaptFrame(card, { isEdited: false }));
    for (let visit = 0; visit < 2; visit++) {
      await handOver(BACKGROUND);
      expect(pictureOf(page)).not.toBe("");
      expect(topOf(page)).toMatch(/^0(px)?$/);
      await handOver("red");
      expect(pictureOf(page)).toBe("");
      expect(topOf(page)).toContain("--header-height");
    }
    undo.forEach((restore) => restore());
    await handOver(BACKGROUND);
    expect(page.bar.style.cssText).toBe("");
    expect(topOf(page)).toBe("");
  });

  it("leaves a background alone that is not to be pinned", () => {
    const page = frame("red");
    adaptFrame(cardIn(page), { isEdited: false, isPinned: false });
    expect([page.bar.style.cssText, page.layer.style.cssText]).toEqual(["", ""]);
  });

  it("keeps its own colour while cards are edited, and the background its place", () => {
    const page = frame();
    adaptFrame(cardIn(page), { isEdited: true });
    expect(page.bar.style.cssText).toBe("");
    expect(topOf(page)).toMatch(/^0(px)?$/);
  });

  it("only takes our colour where the elements inside are gone", () => {
    const page = document.body.appendChild(document.createElement("hui-root"));
    const card = document.createElement("i");
    page.attachShadow({ mode: "open" }).append(card);
    const undo = adaptFrame(card, { isEdited: false });
    expect(page.style.getPropertyValue("--app-header-background-color")).toBe("var(--fh-header)");
    undo();
    expect(page.style.cssText).toBe("");
  });

  it.each([
    ["fh-header-card", {}],
    ["fh-navigation-card", { pages: [], current: "home" }],
  ])("follows %s into the edit mode and back", async (name, config) => {
    const page = frame();
    const dashboard = { type: "custom:full-house" };
    const card = await mount<LitElement & { preview?: boolean }>(name, {
      hass: fixtureHass({}, []),
      config: { type: "", dashboard, ...config },
    });
    page.root.append(card);
    await card.updateComplete;
    expect(pictureOf(page)).not.toBe("");
    card.preview = true;
    await card.updateComplete;
    expect(pictureOf(page)).toBe("");
    card.preview = false;
    await card.updateComplete;
    expect(pictureOf(page)).not.toBe("");
    card.remove();
    expect([page.bar.style.cssText, page.layer.style.cssText]).toEqual(["", ""]);
  });
});
