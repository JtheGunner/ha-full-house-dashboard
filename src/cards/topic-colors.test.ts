import { afterEach, describe, expect, it } from "vitest";
import { warningStyle } from "../core/accent";
import { contrast, mix, parseColor, type Rgb } from "../core/color";
import type { FullHouseConfig } from "../core/config";
import { applyLook, STYLES, tokensCss } from "../core/tokens";
import type { HomeAssistant } from "../core/types";
import { ApplianceControls } from "../popup/controls/appliance-controls";
import { UpkeepControls } from "../popup/controls/upkeep-controls";

const LOUD = ["#ffffff", "#000000", "#ffff00", "#0000ff", "#ff0000", "#808080", "#ffd400"];
const PAGES = ["#ffffff", "#000000", "#777777", "#1a1b26", "#ffff00", "#c62828"];
const MODES = ["light", "dark"] as const;
type Mode = (typeof MODES)[number];

/** What is written or drawn on the cards for the topics, today, machines and "What was found". */
const TEXTS = ["text", "text-soft", "accent-text", "warning-text"];
const GRAPHICS = ["accent", "fill", "warning-text"];
const SURFACES = ["surface", "surface-rest", "surface-solid", "control", "popup"];

const root = document.documentElement;
/** What `:root` has in every style. */
const COMMON = Object.fromEntries(
  [
    ...tokensCss()
      .split("\n")[0]!
      .matchAll(/--fh-([a-z-]+): ([^;]+);/g),
  ].map(([, name, value]) => [name!, value!]),
);

/** The colour a card gets from the page, as the style sheet and `applyLook` set it. */
function shown(style: "focus" | "theme", hassMode: Mode): (name: string) => Rgb {
  const mode = root.dataset.fhMode as Mode;
  const set = /--fh-warning-text: ([^;]+);/.exec(warningStyle(style, hassMode))?.[1];
  const values: Record<string, string> = {
    ...COMMON,
    ...STYLES[style].shared,
    ...STYLES[style][mode],
  };
  const read = (name: string): Rgb => {
    const value =
      (name === "warning-text" ? set : undefined) ??
      (root.style.getPropertyValue(`--fh-${name}`) || values[name] || "");
    const other = /^var\(--fh-([a-z-]+)\)$/.exec(value)?.[1];
    return other ? read(other) : parseColor(value)!;
  };
  return read;
}

function expectLegible(read: (name: string) => Rgb, label: string): void {
  const ratio = (name: string, ground: string): number => contrast(read(name), read(ground));
  for (const ground of SURFACES) {
    for (const name of TEXTS)
      expect(ratio(name, ground), `${name} on ${ground}, ${label}`).toBeGreaterThanOrEqual(4.5);
    for (const name of GRAPHICS)
      expect(ratio(name, ground), `${name} on ${ground}, ${label}`).toBeGreaterThanOrEqual(3);
  }
  // An answer that was chosen on "What was found", and the question before switching off.
  expect(ratio("on-accent", "accent"), label).toBeGreaterThanOrEqual(4.5);
  expect(ratio("on-warning", "warning"), label).toBeGreaterThanOrEqual(4.5);
}

describe("the cards of the topics in the colours of the user", () => {
  afterEach(() => {
    applyLook({ states: {} }, {});
    root.removeAttribute("style");
  });

  it.each(MODES)("stay legible in focus with an own colour in %s", (mode) => {
    const hass = { states: {}, themes: { darkMode: mode === "dark" } };
    for (const wanted of LOUD) {
      const accent_color = parseColor(wanted)!.join(", ");
      const config: Partial<FullHouseConfig> = { style: "focus", accent_color };
      applyLook(hass, config);
      expectLegible(shown("focus", mode), wanted);
    }
  });

  // Home Assistant may call a theme light whose page is dark, so both are tried on every page.
  it.each(PAGES)("stay legible in the colours of a theme with a page in %s", (page) => {
    for (const mode of MODES)
      for (const other of LOUD) {
        const colors = {
          "primary-background-color": page,
          "card-background-color": other,
          "secondary-background-color": other,
          "primary-text-color": other,
          "secondary-text-color": page,
          "primary-color": other,
        };
        for (const [name, value] of Object.entries(colors))
          root.style.setProperty(`--${name}`, value);
        const themes: HomeAssistant["themes"] = { darkMode: mode === "dark" };
        applyLook({ states: {}, themes }, { style: "theme" });
        expectLegible(shown("theme", mode), `${other}, ${mode}`);
      }
  });
});

describe("a warning written in a popup", () => {
  const written = [
    ["a due part", UpkeepControls.styles, ".due .value"],
    ["maintenance", ApplianceControls.styles, ".maintenance .caption"],
  ] as const;
  it.each(written)("is legible in every style for %s", (_name, styles, selector) => {
    const css = String(styles);
    const rule = css.slice(css.indexOf(`${selector} {`));
    const value = /color: (.+);/.exec(rule)![1]!;
    for (const [name, { shared, light, dark }] of Object.entries(STYLES))
      for (const [mode, values] of Object.entries({ light, dark })) {
        const all: Record<string, string> = { ...COMMON, ...shared, ...values };
        const white = value.includes("--fh-tint-white") ? Number.parseInt(all["tint-white"]!) : 0;
        const color = mix([255, 255, 255], white, parseColor(all.warning!)!);
        const ground = parseColor(all["surface-solid"]!)!;
        expect(contrast(color, ground), `${name}, ${mode}`).toBeGreaterThanOrEqual(4.5);
      }
  });
});
