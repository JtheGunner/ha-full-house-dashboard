import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STYLES_AND_MODES } from "../../test/backgrounds";
import { fixtureHass } from "../../test/fixture";
import { FakeImages } from "../../test/images";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import type { Background } from "../core/background";
import { backgroundValues } from "../core/background-paint";
import { forgetPictures } from "../core/background-picture";
import { sceneBackground } from "../core/scenes";
import type { HomeAssistant } from "../core/types";
import type { BackgroundPreview } from "./background-preview";

const images = new FakeImages();
const PICTURE = { image: "/local/evening.jpg", veil: 80 };
const COLORS = { colors: ["#ffee00 0", "#0000ff 100"] };

beforeEach(() => {
  forgetPictures();
  images.install();
});
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute("style");
  vi.unstubAllGlobals();
});

const home = (): HomeAssistant => fixtureHass({}, [{ id: "light.a" }]);
const preview = (props: Partial<BackgroundPreview> = {}): Promise<BackgroundPreview> =>
  mount("fh-background-preview", { hass: home(), config: {}, time: "evening", ...props });
const tokenOf = (element: BackgroundPreview, name: string): string =>
  find(element, ".page").style.getPropertyValue(`--fh-${name}`);
const settled = async (element: BackgroundPreview): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve));
  await element.updateComplete;
};

describe("fh-background-preview", () => {
  it.each(STYLES_AND_MODES.filter(([style]) => style !== "theme"))(
    "shows %s in %s as the page would",
    async (style, mode) => {
      const element = await preview({ config: { style }, mode });
      expect(tokenOf(element, "background")).toBe(sceneBackground(style, mode, "evening"));
      element.background = COLORS;
      await element.updateComplete;
      const values = backgroundValues(COLORS, style, mode, {})!;
      for (const [name, value] of Object.entries(values))
        expect(tokenOf(element, name)).toBe(value);
      expect(document.documentElement.getAttribute("style")).toBeNull();
    },
  );

  it("shows a picture once it is loaded, and the built-in background before", async () => {
    const element = await preview({ config: { style: "sky" }, background: PICTURE });
    expect(tokenOf(element, "background")).toBe(sceneBackground("sky", "light", "evening"));
    images.last().finish(1600, 800);
    await settled(element);
    const picture = { url: PICTURE.image, ratio: 2 };
    expect(tokenOf(element, "background")).toBe(
      backgroundValues(PICTURE, "sky", "light", {}, picture)!.background,
    );
  });

  it("says on and off in the words of Home Assistant", async () => {
    const localize = (key: string): string =>
      ({
        "component.light.entity_component._.state.on": "An",
        "component.light.entity_component._.state.off": "Aus",
      })[key] ?? "";
    const element = await preview({ hass: { ...home(), localize } });
    expect(findAll(element, ".state").map(textOf)).toEqual(["Aus", "An"]);
  });

  it("works nothing out again for the state of a device", async () => {
    const element = await preview({ background: COLORS as Background });
    const render = vi.spyOn(element as unknown as { render: () => unknown }, "render");
    element.hass = withState(element.hass!, "light.a", "on");
    element.config = { ...element.config };
    await element.updateComplete;
    expect(render).not.toHaveBeenCalled();
    element.hass = { ...element.hass, themes: { darkMode: true } as HomeAssistant["themes"] };
    await element.updateComplete;
    expect(render).toHaveBeenCalledTimes(1);
  });
});
