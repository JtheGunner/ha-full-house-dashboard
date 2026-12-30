import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { find, findAll, textOf } from "../../test/mount";
import type { FullHouseConfig } from "../core/config";
import type { SettingsSource } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import { openSettings, type SettingsDialog } from "./settings-dialog";
import type { SettingsEditor } from "./settings-editor";

const type = "custom:full-house";
const CONFIG: FullHouseConfig = { type, style: "rooms", title: "Home" };

beforeAll(() => {
  if (!customElements.get("ha-form"))
    customElements.define("ha-form", class extends HTMLElement {});
});

let sent: {
  type: string;
  config?: { full_house?: FullHouseConfig; strategy?: FullHouseConfig };
}[] = [];
beforeEach(() => (sent = []));
afterEach(() => {
  document.querySelector("fh-settings-dialog")?.remove();
  window.history.replaceState(null, "", "/");
  forgetDashboards();
});

async function settled(dialog: SettingsDialog): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve));
  await dialog.updateComplete;
}

async function open(
  config = CONFIG,
  save: () => unknown = () => null,
  now: object = { full_house: CONFIG, views: [] },
  source: SettingsSource = "block",
): Promise<SettingsDialog> {
  const hass = fixtureHass({ bath: "Bath" }, [{ id: "light.bath", area: "bath" }]);
  hass.callWS = (async (message: (typeof sent)[number]) => {
    sent.push(message);
    return message.type === "lovelace/config" ? now : save();
  }) as HomeAssistant["callWS"];
  openSettings(hass, "home", { config, source });
  const dialog = document.querySelector<SettingsDialog>("fh-settings-dialog")!;
  await settled(dialog);
  // The link to "What was found" looks up the dashboard of the page.
  sent = [];
  return dialog;
}

const change = async (dialog: SettingsDialog, values: object): Promise<void> => {
  const form = find<HTMLElement & { data: object }>(
    find<SettingsEditor>(dialog, "fh-settings-editor"),
    "[data-group=general] ha-form",
  );
  form.dispatchEvent(
    new CustomEvent("value-changed", { detail: { value: { ...form.data, ...values } } }),
  );
  await settled(dialog);
};
const press = async (dialog: SettingsDialog, selector: string): Promise<void> => {
  find(dialog, selector).click();
  await settled(dialog);
};
const canSave = (dialog: SettingsDialog): boolean =>
  !find<HTMLButtonElement>(dialog, "button.primary").disabled;

describe("fh-settings-dialog", () => {
  it("saves only what was changed, and closes", async () => {
    const now = { full_house: { ...CONFIG, weather: "weather.a" }, views: [] };
    const dialog = await open(CONFIG, undefined, now);
    expect(canSave(dialog)).toBe(false);
    await change(dialog, { style: "sky" });
    expect(sent).toEqual([]);
    await press(dialog, "button.primary");
    expect(sent[1]!.config!.full_house).toEqual({ ...CONFIG, weather: "weather.a", style: "sky" });
    expect(sent).toHaveLength(2);
    expect(dialog.isConnected).toBe(false);
  });

  it("opens only once", async () => {
    await open();
    await open();
    expect(document.querySelectorAll("fh-settings-dialog")).toHaveLength(1);
  });

  it("keeps the changes to itself until they are saved", async () => {
    const heard = vi.fn();
    document.body.addEventListener("config-changed", heard);
    await change(await open(), { style: "sky" });
    expect(heard).not.toHaveBeenCalled();
    document.body.removeEventListener("config-changed", heard);
  });

  it("cannot save while the editor reports a problem", async () => {
    const dialog = await open();
    await change(dialog, { style: "sky" });
    const report = async (isValid: boolean): Promise<void> => {
      find(dialog, "fh-settings-editor").dispatchEvent(
        new CustomEvent("fh-settings-checked", { detail: { isValid } }),
      );
      await settled(dialog);
    };
    await report(false);
    expect(canSave(dialog)).toBe(false);
    await report(true);
    expect(canSave(dialog)).toBe(true);
  });

  it("stays open with a message when saving fails", async () => {
    const dialog = await open(CONFIG, () => {
      throw { message: "Unauthorized" };
    });
    await change(dialog, { style: "sky" });
    await press(dialog, "button.primary");
    expect(textOf(find(dialog, ".problem"))).toBe("Not saved: Unauthorized");
    expect(canSave(dialog)).toBe(true);
  });

  it("shows the block for a dashboard that is kept in a file", async () => {
    const dialog = await open(CONFIG, () => {
      throw { message: "Not supported" };
    });
    await change(dialog, { style: "sky" });
    await press(dialog, "button.primary");
    expect(find(dialog, "pre").textContent).toMatch(/^full_house:\n[^]*style: sky/);
    await change(dialog, { style: "focus" });
    expect(findAll(dialog, "pre")).toHaveLength(0);
  });

  describe("on a dashboard that builds itself", () => {
    const openAutomatic = (save?: () => unknown): Promise<SettingsDialog> =>
      open(CONFIG, save, { strategy: { ...CONFIG, weather: "weather.a" } }, "strategy");

    it("saves into the strategy, so that it goes on building itself", async () => {
      const dialog = await openAutomatic();
      await change(dialog, { style: "sky" });
      await press(dialog, "button.primary");
      const strategy = { ...CONFIG, weather: "weather.a", style: "sky" };
      expect(sent.at(-1)!.config).toEqual({ strategy });
      expect(dialog.isConnected).toBe(false);
    });

    it("offers what only the strategy can do", async () => {
      const offered = (dialog: SettingsDialog): number[] =>
        ["[data-group=pages]", '[aria-label="Hide: Bath"]', '[aria-label="Move: Bath"]'].map(
          (selector) => findAll(find(dialog, "fh-settings-editor"), selector).length,
        );
      const automatic = await openAutomatic();
      expect(offered(automatic)).toEqual([1, 1, 1]);
      automatic.remove();
      expect(offered(await open())).toEqual([0, 0, 0]);
    });

    it("shows the block of the strategy when it is kept in a file", async () => {
      const dialog = await openAutomatic(() => {
        throw { message: "Not supported" };
      });
      await change(dialog, { style: "sky" });
      await press(dialog, "button.primary");
      const block = find(dialog, "pre").textContent;
      expect(block).toMatch(/^strategy:\n/);
      expect(block).toContain("style: sky");
      expect(block).toContain("weather: weather.a");
      expect(textOf(find(dialog, ".problem"))).toContain("the block strategy:");
    });
  });

  it("says so when the settings are not valid", async () => {
    const dialog = await open({ type, hide: "light.a" as never });
    expect(textOf(find(dialog, ".problem"))).toMatch(/hide/);
    expect(canSave(dialog)).toBe(false);
  });

  const leave: [string, (dialog: SettingsDialog) => void][] = [
    ["Cancel", (dialog) => find(dialog, "button.cancel").click()],
    ["Close", (dialog) => find(dialog, 'button[aria-label="Close"]').click()],
    [
      "Escape",
      (dialog) =>
        find(dialog, "dialog").dispatchEvent(new Event("cancel", { cancelable: true })) &&
        find<HTMLDialogElement>(dialog, "dialog").close(),
    ],
    ["the back button", () => window.dispatchEvent(new PopStateEvent("popstate", { state: null }))],
    [
      "a page change",
      () => {
        window.history.pushState(null, "", "/elsewhere");
        window.dispatchEvent(new CustomEvent("location-changed"));
      },
    ],
  ];

  it.each(leave)("%s closes it without changes and asks first with them", async (_, go) => {
    const unchanged = await open();
    go(unchanged);
    await settled(unchanged);
    expect(unchanged.isConnected).toBe(false);

    window.history.replaceState(null, "", "/");
    const dialog = await open();
    await change(dialog, { style: "sky" });
    go(dialog);
    await settled(dialog);
    expect(textOf(find(dialog, ".problem"))).toBe("Discard your changes?");
    await press(dialog, "button.keep");
    expect(canSave(dialog)).toBe(true);
    go(dialog);
    window.history.replaceState(null, "", "/");
    await settled(dialog);
    await press(dialog, "button.discard");
    expect(dialog.isConnected).toBe(false);
    expect(sent.filter((message) => message.type.endsWith("save"))).toEqual([]);
  });
});
