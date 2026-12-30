import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { FakeImages } from "../../test/images";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { BackgroundPreview } from "../components/background-preview";
import type { GradientEditor } from "../components/gradient-editor";
import { backgroundProblem, type StyleBackground } from "../core/background";
import { forgetPictures, retryPictures } from "../core/background-picture";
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
/** The answer of a form, which may have been removed while a picture was uploaded. */
const answer = async (
  element: BackgroundSettings,
  form: Element,
  id: string | undefined,
): Promise<void> => {
  const image = id && { media_content_id: id, media_content_type: "image/png", metadata: {} };
  form.dispatchEvent(
    new CustomEvent("value-changed", { detail: { value: { image } }, bubbles: true }),
  );
  await element.updateComplete;
};
const pick = (element: BackgroundSettings, id: string | undefined): Promise<void> =>
  answer(element, find(element, "ha-form"), id);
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

  it("opens the choice of a time below the tiles and closes it again", async () => {
    const element = await settings();
    const tile = (): HTMLElement => find(element, "[data-time=evening]");
    expect(tile().getAttribute("aria-expanded")).toBe("false");
    expect(tile().hasAttribute("aria-pressed")).toBe(false);
    await press(element, "Evening Built in");
    expect(tile().getAttribute("aria-expanded")).toBe("true");
    expect(find(element, `#${tile().getAttribute("aria-controls")}`)).toBe(find(element, ".time"));
    await press(element, "Evening Built in");
    expect(tile().getAttribute("aria-expanded")).toBe("false");
    expect(tile().hasAttribute("aria-controls")).toBe(false);
    expect(findAll(element, ".time")).toHaveLength(0);
  });

  it("stores one time only and marks its tile", async () => {
    const element = await settings({ style: "sky" });
    expect(findAll(element, ".time")).toHaveLength(0);
    await press(element, "Evening Built in");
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

  it("starts for the whole day with the colours of the time that the preview shows", async () => {
    const element = await settings({ style: "sky" }, home(-20));
    await press(element, "Colours");
    expect(gradient(element).value).toEqual({ colors: SKY.light.night.tones });
    expect(large(element).map(({ time }) => time)).toEqual(["night", "night"]);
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

  it("shows a stored picture in the field as when it was picked, not as a long number", async () => {
    const ENTITY = "media-source://image/image.garden";
    const stored = async (image: string): Promise<object | undefined> => {
      const hass = fixtureHass({}, [
        { id: "image.garden", state: "1", attributes: { friendly_name: "Garden" } },
      ]);
      const element = await settings({ backgrounds: { lamplight: { image } } }, hass);
      return find<Form>(element, "ha-form").data.image;
    };
    expect(await stored(UPLOADED)).toEqual({
      media_content_id: UPLOADED,
      metadata: {
        media_class: "image",
        title: "Picture",
        thumbnail: "/api/image/serve/abc/256x256",
      },
    });
    expect(await stored(ENTITY)).toMatchObject({
      metadata: { title: "Garden", thumbnail: "/api/image_proxy/image.garden" },
    });
    expect(await stored("media-source://image/image.gone")).toMatchObject({
      metadata: { title: "image.gone", thumbnail: undefined },
    });
    // The field shows an address as it is.
    expect(await stored("/local/a.jpg")).toEqual({
      media_content_id: "/local/a.jpg",
      metadata: { media_class: "image" },
    });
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
    expect(textOf(find(element, "[role=alert]"))).toBe(
      "A camera cannot be the background. Choose a still picture.",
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

  it("forgets a refusal with the next choice", async () => {
    const element = await settings({ backgrounds: { lamplight: { image: UPLOADED } } });
    const refuse = () => pick(element, "media-source://camera/camera.door");
    await refuse();
    await press(element, "Back to built in", "Picture");
    expect(findAll(element, "[role=alert]")).toHaveLength(0);
    await press(element, "Through the day", "Evening Built in");
    findAll(element, ".time .choices button")[1]!.click();
    await element.updateComplete;
    await refuse();
    expect(findAll(element, "[role=alert]")).toHaveLength(1);
    await press(element, "Picture");
    expect(findAll(element, "[role=alert]")).toHaveLength(0);
  });

  it("says when a picture is of no use for another reason", async () => {
    const element = await settings();
    await press(element, "Picture");
    await pick(element, "https://example.com/a.jpg");
    expect(sent).toEqual([]);
    expect(textOf(find(element, "[role=alert]"))).toBe(
      "This picture cannot be used. Choose one from Home Assistant.",
    );
  });

  describe("what comes late", () => {
    const openTime = async (element: BackgroundSettings, time: string, kind: number) => {
      find(element, `[data-time=${time}]`).click();
      await element.updateComplete;
      findAll(element, ".time .choices button")[kind]!.click();
      await element.updateComplete;
    };
    const [COLORS, PICTURE] = [0, 1];

    it("a picture stays with its style and is told once that style is shown again", async () => {
      const element = await settings({ backgrounds: { sky: BLUE } });
      await press(element, "Picture");
      const form = find(element, "ha-form");
      await chooseStyle(element, "sky");
      await answer(element, form, UPLOADED);
      expect(sent).toEqual([]);
      expect(gradient(element).value).toEqual(BLUE);
      expect(element.config!.backgrounds).toEqual({ sky: BLUE });
      await chooseStyle(element, "lamplight");
      expect(find<Form>(element, "ha-form").data.image).toMatchObject({
        media_content_id: UPLOADED,
      });
      // It is shown now, so it has to be saved, too.
      expect(sent).toEqual([{ image: UPLOADED }]);
      expect(element.config!.backgrounds).toEqual({ sky: BLUE, lamplight: { image: UPLOADED } });
    });

    it("a picture stays with its time, beside newer changes", async () => {
      const element = await settings();
      await openTime(element, "evening", PICTURE);
      const form = find(element, "ha-form");
      await openTime(element, "morning", COLORS);
      await paint(element, RED);
      await answer(element, form, UPLOADED);
      expect(sent).toEqual([{ morning: RED }, { morning: RED, evening: { image: UPLOADED } }]);
      expect(gradient(element).value).toEqual(RED);
    });

    it("a picture is only kept where colours were chosen meanwhile", async () => {
      const element = await settings();
      await press(element, "Picture");
      const form = find(element, "ha-form");
      await press(element, "Colours");
      await paint(element, RED);
      await answer(element, form, UPLOADED);
      expect(sent).toEqual([RED]);
      await press(element, "Picture");
      expect(sent.at(-1)).toEqual({ image: UPLOADED });
    });

    it("a camera is refused without a word at another time or style", async () => {
      const element = await settings();
      await openTime(element, "evening", PICTURE);
      const form = find(element, "ha-form");
      await openTime(element, "morning", PICTURE);
      await answer(element, form, "media-source://camera/camera.door");
      expect(findAll(element, "[role=alert]")).toHaveLength(0);
      await chooseStyle(element, "sky");
      await answer(element, form, "media-source://camera/camera.door");
      await chooseStyle(element, "lamplight");
      expect(sent).toEqual([]);
    });

    it("colours and veil stay with their style and time", async () => {
      const element = await settings({
        backgrounds: { lamplight: { evening: RED, night: { image: UPLOADED } }, sky: BLUE },
      });
      find(element, "[data-time=evening]").click();
      await element.updateComplete;
      const editor = gradient(element);
      find(element, "[data-time=night]").click();
      await element.updateComplete;
      const veil = slider(element);
      editor.dispatchEvent(new CustomEvent("gradient-changed", { detail: { value: BLUE } }));
      await element.updateComplete;
      expect(sent).toEqual([{ evening: BLUE, night: { image: UPLOADED } }]);
      await chooseStyle(element, "sky");
      veil.value = "80";
      veil.dispatchEvent(new Event("input"));
      editor.dispatchEvent(new CustomEvent("gradient-changed", { detail: { value: RED } }));
      await element.updateComplete;
      expect(sent).toHaveLength(1);
      await chooseStyle(element, "lamplight");
      expect(sent.slice(1)).toEqual([{ evening: RED, night: { image: UPLOADED, veil: 80 } }]);
    });
  });

  describe("a picture that is shown", () => {
    const PHOTO = "/local/a.jpg";
    const answered = async (element: BackgroundSettings): Promise<void> => {
      await new Promise((resolve) => setTimeout(resolve));
      await element.updateComplete;
    };
    const FAILED = "cannot be loaded";

    it("is not worked out again for the state of a device", async () => {
      const element = await settings({
        backgrounds: { lamplight: { evening: { image: PHOTO, veil: 80 }, night: BLUE } },
      });
      await press(element, "Evening Own");
      images.last().finish();
      await answered(element);
      const render = vi.spyOn(
        BackgroundPreview.prototype as unknown as { render: () => unknown },
        "render",
      );
      element.hass = withState(element.hass!, "sun.sun", "above_horizon");
      await answered(element);
      expect(render).not.toHaveBeenCalled();
      await slide(element, 85);
      await answered(element);
      // Its tile, and the previews for light and dark.
      expect(render).toHaveBeenCalledTimes(3);
    });

    it("says when it cannot be loaded, without asking again and again", async () => {
      vi.spyOn(console, "warn").mockImplementation(() => undefined);
      const element = await settings({ backgrounds: { lamplight: { image: PHOTO } } });
      expect(notes(element)).not.toContain(FAILED);
      images.last().fail();
      await answered(element);
      expect(notes(element)).toContain(FAILED);
      element.hass = withState(element.hass!, "sun.sun", "above_horizon");
      await answered(element);
      expect(images.all).toHaveLength(1);
      // The connection is back, and the picture as well.
      retryPictures();
      element.hass = { ...element.hass! };
      await answered(element);
      images.last().finish();
      await answered(element);
      expect(images.all).toHaveLength(2);
      expect(notes(element)).not.toContain(FAILED);
    });

    it("says so for an image entity that is unavailable", async () => {
      vi.spyOn(console, "warn").mockImplementation(() => undefined);
      const image = "media-source://image/image.door";
      const element = await settings({ backgrounds: { lamplight: { image } } });
      expect(notes(element)).toContain(FAILED);
    });
  });
});
