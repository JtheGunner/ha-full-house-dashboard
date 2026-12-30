import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { FakeImages } from "../../test/images";
import { find, findAll, mount, textOf } from "../../test/mount";
import type { BackgroundPreview } from "../components/background-preview";
import type { GradientEditor } from "../components/gradient-editor";
import { backgroundProblem, type StyleBackground } from "../core/background";
import { forgetPictures } from "../core/background-picture";
import type { FullHouseConfig } from "../core/config";
import { dictionaries } from "../core/i18n";
import { SKY } from "../core/scenes";
import { changeBackground } from "../core/settings-edit";
import { STYLE_NAMES, styleOf } from "../core/tokens";
import type { HomeAssistant } from "../core/types";
import type { BackgroundSettings } from "./background-settings";

const type = "custom:full-house";
type Form = HTMLElement & { data: { image?: object }; schema: { selector: object }[] };

const RED = { colors: ["#ff0000 0", "#880000 100"] };
const BLUE = { colors: ["#0000ff"] };
const UPLOADED = "media-source://image_upload/abc";

const images = new FakeImages();
let sent: (StyleBackground | undefined)[] = [];

beforeAll(() => {
  if (!customElements.get("ha-form"))
    customElements.define("ha-form", class extends HTMLElement {});
});
beforeEach(() => {
  sent = [];
  forgetPictures();
  images.install();
});
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const home = (elevation = 40): HomeAssistant =>
  fixtureHass({}, [{ id: "sun.sun", attributes: { elevation, rising: true } }]);

/** Inside a parent that hands every change back, as an equal but new object. */
async function settings(
  config: Partial<FullHouseConfig> = {},
  hass = home(),
): Promise<BackgroundSettings> {
  const element = await mount<BackgroundSettings>("fh-background-settings", {
    hass,
    config: { type, ...config },
  });
  element.addEventListener("background-changed", (event) => {
    const { value } = (event as CustomEvent<{ value: StyleBackground | undefined }>).detail;
    sent.push(value);
    const style = styleOf(element.config!);
    expect(backgroundProblem({ [style]: value })).toBeUndefined();
    element.config = structuredClone(changeBackground(element.config!, style, value));
  });
  return element;
}

function button(element: Element, name: string): HTMLButtonElement {
  const found = findAll<HTMLButtonElement>(element, "button").find((item) => textOf(item) === name);
  if (!found) throw new Error(`No button ${name}`);
  return found;
}
const names = (element: Element): string[] => findAll(element, "button").map(textOf);
const press = async (element: BackgroundSettings, ...labels: string[]): Promise<void> => {
  for (const label of labels) {
    button(element, label).click();
    await element.updateComplete;
  }
};
const chooseStyle = async (
  element: BackgroundSettings,
  style: FullHouseConfig["style"],
): Promise<void> => {
  element.config = { ...element.config!, style };
  await element.updateComplete;
};
const gradient = (element: Element): GradientEditor => find(element, "fh-gradient-editor");
const paint = async (element: BackgroundSettings, value: object): Promise<void> => {
  gradient(element).dispatchEvent(new CustomEvent("gradient-changed", { detail: { value } }));
  await element.updateComplete;
};
const pick = async (element: BackgroundSettings, id: string | undefined): Promise<void> => {
  const image = id && { media_content_id: id, media_content_type: "image/png", metadata: {} };
  find(element, "ha-form").dispatchEvent(
    new CustomEvent("value-changed", { detail: { value: { image } }, bubbles: true }),
  );
  await element.updateComplete;
};
const slider = (element: Element): HTMLInputElement => find(element, "input[type=range]");
const slide = async (element: BackgroundSettings, value: number): Promise<void> => {
  slider(element).value = String(value);
  slider(element).dispatchEvent(new Event("input"));
  await element.updateComplete;
};
const large = (element: Element): BackgroundPreview[] =>
  findAll(element, "fh-background-preview:not([small])");
const notes = (element: Element): string => findAll(element, ".note").map(textOf).join(" ");

describe("fh-background-settings", () => {
  it("offers the background of the style that is chosen", async () => {
    const element = await settings({ style: "sky", backgrounds: { rooms: BLUE } });
    expect(textOf(find(element, "h3"))).toBe("Background of “Sky”");
    expect(button(element, "Through the day").getAttribute("aria-pressed")).toBe("true");
    await chooseStyle(element, "rooms");
    expect(textOf(find(element, "h3"))).toBe("Background of “Room colours”");
    expect(button(element, "Colours").getAttribute("aria-pressed")).toBe("true");
    expect(gradient(element).value).toEqual(BLUE);
    expect(sent).toEqual([]);
  });

  it.each(Object.entries(dictionaries))(
    "names the styles as their choice does in %s",
    (_, texts) => {
      for (const style of STYLE_NAMES)
        expect(texts[`style_${style}`].startsWith(texts[`style_name_${style}`]), style).toBe(true);
    },
  );

  it("stores nothing for the day as it is built in", async () => {
    const element = await settings({ backgrounds: { lamplight: RED } });
    await press(element, "Through the day");
    expect(sent).toEqual([undefined]);
    expect(element.config).toEqual({ type });
    expect(names(element)).toEqual([
      "Through the day",
      "Colours",
      "Picture",
      "Morning Built in",
      "Day Built in",
      "Evening Built in",
      "Night Built in",
    ]);
  });

  it("stores one time only and marks its tile", async () => {
    const element = await settings({ style: "sky" });
    expect(findAll(element, ".time")).toHaveLength(0);
    await press(element, "Evening Built in");
    expect(button(element, "Evening Built in").getAttribute("aria-pressed")).toBe("true");
    find(element, ".time button").click();
    await element.updateComplete;
    // Nothing is chosen yet, so nothing changes.
    expect(sent).toEqual([]);
    expect(notes(element)).toContain("until you change the colours");
    await paint(element, RED);
    expect(sent).toEqual([{ evening: RED }]);
    expect(names(element)).toContain("Evening Own");
    expect(names(element)).toContain("Night Built in");
    expect(notes(element)).not.toContain("until you change the colours");
    await press(element, "Night Built in");
    expect(findAll(element, "fh-gradient-editor")).toHaveLength(0);
  });

  it("starts with the colours that are built in, in theme with the page of the theme", async () => {
    const element = await settings({ style: "sky" });
    await press(element, "Evening Built in");
    find(element, ".time button").click();
    await element.updateComplete;
    expect(gradient(element).value).toEqual({ colors: SKY.light.evening.tones });
    document.documentElement.style.setProperty("--primary-background-color", "#ddeeff");
    await chooseStyle(element, "theme");
    await press(element, "Colours");
    document.documentElement.removeAttribute("style");
    expect(gradient(element).value).toEqual({ colors: ["#ddeeff"] });
    expect(sent).toEqual([]);
  });

  it("goes back to built in for one time and for all", async () => {
    const backgrounds = { lamplight: { morning: RED, evening: BLUE, night: RED } };
    const element = await settings({ backgrounds });
    await press(element, "Evening Own", "Evening: back to built in");
    expect(sent).toEqual([{ morning: RED, night: RED }]);
    // The button is gone, and the focus must not be lost with it.
    expect(element.shadowRoot!.activeElement).toBe(button(element, "Evening Built in"));
    await press(element, "All times back to built in");
    expect(sent.at(-1)).toBeUndefined();
    expect(element.config).toEqual({ type });
    expect(element.shadowRoot!.activeElement).toBe(button(element, "Through the day"));
    expect(names(element).join()).not.toContain("back to built in");
  });

  it("goes back to built in from one for the whole day", async () => {
    const element = await settings({ backgrounds: { lamplight: BLUE } });
    await press(element, "Back to built in");
    expect(sent).toEqual([undefined]);
    expect(button(element, "Through the day").getAttribute("aria-pressed")).toBe("true");
  });

  it("keeps colours, picture and times while the dialog is open", async () => {
    const element = await settings({ backgrounds: { lamplight: { evening: BLUE } } });
    await press(element, "Colours");
    await paint(element, RED);
    await press(element, "Picture");
    await pick(element, UPLOADED);
    await slide(element, 80);
    await press(element, "Colours");
    expect(gradient(element).value).toEqual(RED);
    await press(element, "Picture");
    expect(slider(element).value).toBe("80");
    await press(element, "Through the day");
    expect(sent).toEqual([
      undefined,
      RED,
      undefined,
      { image: UPLOADED },
      { image: UPLOADED, veil: 80 },
      RED,
      { image: UPLOADED, veil: 80 },
      { evening: BLUE },
    ]);
  });

  it("keeps what was entered for a style while another one is chosen", async () => {
    const element = await settings();
    await press(element, "Colours");
    await paint(element, RED);
    await press(element, "Picture");
    await chooseStyle(element, "sky");
    expect(button(element, "Through the day").getAttribute("aria-pressed")).toBe("true");
    await chooseStyle(element, "lamplight");
    expect(button(element, "Picture").getAttribute("aria-pressed")).toBe("true");
    await press(element, "Colours");
    expect(sent.at(-1)).toEqual(RED);
  });

  it("takes over what is changed elsewhere, such as in the code", async () => {
    const element = await settings({ backgrounds: { lamplight: RED } });
    element.config = { type, backgrounds: { lamplight: { night: BLUE } } };
    await element.updateComplete;
    expect(names(element)).toContain("Night Own");
    expect(sent).toEqual([]);
  });

  it("stores the id of a picture and nothing while none is chosen", async () => {
    const element = await settings();
    await press(element, "Picture");
    expect(sent).toEqual([]);
    expect(notes(element)).toContain("until you choose a picture");
    expect(findAll(element, "input[type=range]")).toHaveLength(0);
    const { schema } = find<Form>(element, "ha-form");
    expect(schema.map(({ selector }) => selector)).toEqual([
      { media: { accept: ["image/*"], image_upload: true, hide_content_type: true } },
    ]);
    const heard = vi.fn();
    document.body.addEventListener("value-changed", heard);
    await pick(element, UPLOADED);
    document.body.removeEventListener("value-changed", heard);
    expect(heard).not.toHaveBeenCalled();
    expect(sent).toEqual([{ image: UPLOADED }]);
    expect(find<Form>(element, "ha-form").data.image).toMatchObject({ media_content_id: UPLOADED });
    await pick(element, undefined);
    expect(sent.at(-1)).toBeUndefined();
  });

  it.each([
    ["sky", 56],
    ["focus", 56],
  ] as const)("does not go below the legible veil in %s", async (style, minimum) => {
    const element = await settings({
      style,
      backgrounds: { [style]: { image: UPLOADED, veil: 20 } },
    });
    expect(slider(element).min).toBe(String(minimum));
    expect(slider(element).max).toBe("95");
    expect(slider(element).value).toBe(String(minimum));
    expect(textOf(find(element, "output"))).toBe(`${minimum}%`);
    expect(notes(element)).toContain("such as in dark mode");
    await slide(element, 70);
    await slide(element, minimum);
    expect(sent).toEqual([{ image: UPLOADED, veil: 70 }, { image: UPLOADED }]);
  });

  it("refuses a camera with a reason", async () => {
    const element = await settings({ backgrounds: { lamplight: { image: UPLOADED } } });
    await pick(element, "media-source://camera/camera.door");
    expect(sent).toEqual([]);
    expect(textOf(find(element, "[role=alert]"))).toContain(
      "cannot be a camera; choose a still picture",
    );
    expect(find<Form>(element, "ha-form").data.image).toMatchObject({ media_content_id: UPLOADED });
    await pick(element, "/local/a.jpg");
    expect(sent).toEqual([{ image: "/local/a.jpg" }]);
    expect(findAll(element, "[role=alert]")).toHaveLength(0);
  });

  it("previews light and dark, and theme in the present mode only", async () => {
    const element = await settings({ backgrounds: { lamplight: RED, theme: RED } });
    expect(large(element).map(({ mode }) => mode)).toEqual(["light", "dark"]);
    expect(large(element).map(({ background }) => background)).toEqual([RED, RED]);
    element.hass = { ...home(), themes: { darkMode: true } as HomeAssistant["themes"] };
    await chooseStyle(element, "theme");
    expect(large(element).map(({ mode }) => mode)).toEqual(["dark"]);
  });

  it("previews the time that is chosen, before that the present one", async () => {
    const element = await settings({ backgrounds: { lamplight: { night: BLUE } } });
    expect(textOf(find(element, ".preview-title"))).toBe("Preview: Day");
    expect(large(element).map(({ background }) => background)).toEqual([undefined, undefined]);
    await press(element, "Night Own");
    expect(textOf(find(element, ".preview-title"))).toBe("Preview: Night");
    expect(large(element).map(({ time, background }) => [time, background])).toEqual([
      ["night", BLUE],
      ["night", BLUE],
    ]);
    const small = findAll<BackgroundPreview>(element, "fh-background-preview[small]");
    expect(small.map(({ time, background }) => [time, background])).toEqual([
      ["morning", undefined],
      ["day", undefined],
      ["evening", undefined],
      ["night", BLUE],
    ]);
  });

  it("says so where Home Assistant's form is missing, and keeps the colours usable", async () => {
    vi.spyOn(customElements, "get").mockReturnValue(undefined);
    const element = await settings({ backgrounds: { lamplight: { image: UPLOADED } } });
    expect(findAll(element, "ha-form")).toHaveLength(0);
    expect(notes(element)).toContain("form is missing");
    expect(slider(element).min).toBe("56");
    await press(element, "Colours");
    await paint(element, BLUE);
    expect(sent).toEqual([undefined, BLUE]);
  });
});
