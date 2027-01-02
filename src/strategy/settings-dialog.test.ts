import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../test/fixture";
import { find, findAll, mount, textOf } from "../../test/mount";
import type { HeaderCard } from "../cards/header-card";
import type { FullHouseConfig } from "../core/config";
import type { SettingsSource } from "../core/saved-dashboard";
import { forgetDashboards } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import { frameStyles } from "../popup/frame-styles";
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
    "[data-group=style_and_background] ha-form",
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

  it("gets the words of Home Assistant that are loaded after it was opened", async () => {
    const config = { ...CONFIG, popups: { domains: { light: { title: "Lamp" } } } };
    const hass: HomeAssistant = {
      ...fixtureHass({ bath: "Bath" }, [{ id: "light.bath", area: "bath" }]),
      user: { is_admin: true },
      callWS: (async () => ({ strategy: config })) as HomeAssistant["callWS"],
      localize: () => "",
    };
    const header = await mount<HeaderCard>("fh-header-card", { hass, config: { type: "" } });
    await new Promise((resolve) => setTimeout(resolve));
    await header.updateComplete;
    find(header, "button.settings").click();
    const dialog = document.querySelector<SettingsDialog>("fh-settings-dialog")!;
    await settled(dialog);
    await change(dialog, { style: "sky" });
    const popupRow = (): string =>
      textOf(find(find(dialog, "fh-settings-editor"), "[data-list=popups] li"));
    expect(popupRow()).not.toContain("Lights");

    const localize = (key: string): string =>
      key === "component.light.entity_component._.name" ? "Lights" : "";
    header.hass = { ...hass, localize };
    await header.updateComplete;
    await settled(dialog);
    expect(popupRow()).toContain("Lights");
    expect(canSave(dialog)).toBe(true);

    // Every change of a state brings a new object; the settings are not drawn again for it.
    const shown = dialog.hass;
    header.hass = { ...hass, localize, states: { ...hass.states } };
    await header.updateComplete;
    expect(dialog.hass).toBe(shown);
    header.remove();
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

  describe("the page behind it", () => {
    const mine = { title: "Mine", path: "mine", cards: [] };
    /** Saves `edited` while the page is open and tells where that leads. */
    const saveOn = async (
      path: string,
      before: Partial<FullHouseConfig>,
      edited: Partial<FullHouseConfig>,
      source: SettingsSource = "strategy",
    ): Promise<string> => {
      window.history.replaceState(null, "", `/dashboard/${path}`);
      const config = { ...CONFIG, ...before };
      const now = source === "strategy" ? { strategy: config } : { full_house: config, views: [] };
      const dialog = await open(config, undefined, now, source);
      find(dialog, "fh-settings-editor").dispatchEvent(
        new CustomEvent("config-changed", { detail: { config: { ...CONFIG, ...edited } } }),
      );
      await settled(dialog);
      await press(dialog, "button.primary");
      expect(sent.some((message) => message.type === "lovelace/config/save")).toBe(true);
      expect(dialog.isConnected).toBe(false);
      // Longer than the step back in the history may take.
      await new Promise((resolve) => setTimeout(resolve, 350));
      return window.location.pathname.replace("/dashboard/", "");
    };

    it.each<[string, string, Partial<FullHouseConfig>, Partial<FullHouseConfig>]>([
      ["a room that is hidden", "room-bath", {}, { rooms: { bath: { hide: true } } }],
      ["an own page that is deleted", "mine", { views: [mine] }, {}],
      ["What was found when it is hidden", "topic-found", {}, { hide_found: true }],
    ])("is left for the home page: %s", async (_, path, before, edited) => {
      expect(await saveOn(path, before, edited)).toBe("home");
    });

    it.each<[string, string, Partial<FullHouseConfig>, Partial<FullHouseConfig>]>([
      ["a room", "room-bath", {}, { style: "sky" }],
      ["an own page", "mine", { views: [mine] }, { views: [mine], style: "sky" }],
      ["What was found", "topic-found", {}, { style: "sky" }],
      [
        "What was found, opened by its address although it is hidden",
        "topic-found",
        { hide_found: true },
        { hide_found: true, style: "sky" },
      ],
      ["What was found when it is shown again", "topic-found", { hide_found: true }, {}],
      ["another page when What was found is hidden", "room-bath", {}, { hide_found: true }],
    ])("stays when it is still there: %s", async (_, path, before, edited) => {
      expect(await saveOn(path, before, edited)).toBe(path);
    });

    it("is left after taking control only when What was found is hidden there", async () => {
      expect(await saveOn("topic-found", {}, { hide_found: true }, "block")).toBe("home");
      // The settings do not tell which pages there are then.
      expect(await saveOn("mine", {}, { hide_found: true }, "block")).toBe("mine");
    });
  });

  describe("when another device saves while it is open", () => {
    const page = (path: string, title = path) => ({ title, path, cards: [] });
    const fill = async (dialog: SettingsDialog, selector: string, values: object) => {
      const form = find<HTMLElement & { data: object }>(
        find(dialog, "fh-settings-editor"),
        `${selector} ha-form`,
      );
      form.dispatchEvent(
        new CustomEvent("value-changed", { detail: { value: { ...form.data, ...values } } }),
      );
      await settled(dialog);
    };
    const pressIn = async (dialog: SettingsDialog, selector: string): Promise<void> => {
      find(find(dialog, "fh-settings-editor"), selector).click();
      await settled(dialog);
    };
    const openBeside = (
      before: Partial<FullHouseConfig>,
      theirs: Partial<FullHouseConfig>,
      save?: () => unknown,
    ): Promise<SettingsDialog> =>
      open({ ...CONFIG, ...before }, save, { strategy: { ...CONFIG, ...theirs } }, "strategy");
    const savedViews = (): unknown => sent.at(-1)!.config!.strategy!.views;

    it("keeps the page that was added there", async () => {
      const views = [page("garden")];
      const dialog = await openBeside({ views }, { views: [...views, page("page-2", "Theirs")] });
      await pressIn(dialog, ".add-page");
      await press(dialog, "button.primary");
      expect(savedViews()).toEqual([
        ...views,
        page("page-2", "Theirs"),
        page("page-3", "New page"),
      ]);
    });

    it("still knows a page whose address is changed here", async () => {
      const dialog = await openBeside(
        { views: [page("office"), page("garden")] },
        { views: [page("office"), page("garden", "Theirs")], bar: { hide: ["garden"] } },
      );
      // One page is gone and one is new before the address changes, so places do not match.
      await pressIn(dialog, '[aria-label="Remove: office"]');
      await pressIn(dialog, '[aria-label="Edit: garden"]');
      await fill(dialog, "[data-list=pages]", { path: "yard" });
      await pressIn(dialog, ".add-page");
      await press(dialog, "button.primary");
      expect(savedViews()).toEqual([page("yard", "Theirs"), page("page-2", "New page")]);
      expect(sent.at(-1)!.config!.strategy!.bar).toEqual({ hide: ["yard"] });
    });

    it("adds nothing twice when it is saved again after a failure", async () => {
      let isBroken = true;
      const strategy: FullHouseConfig = { ...CONFIG, views: [page("page-1", "Theirs")] };
      const now = { strategy };
      const dialog = await open(
        CONFIG,
        () => {
          // Home Assistant has saved it, but its answer got lost.
          if (isBroken) now.strategy = sent.at(-1)!.config!.strategy!;
          if (isBroken) throw { message: "Connection lost" };
          return null;
        },
        now,
        "strategy",
      );
      await pressIn(dialog, ".add-page");
      await press(dialog, "button.primary");
      expect(dialog.isConnected).toBe(true);
      isBroken = false;
      await press(dialog, "button.primary");
      expect(dialog.isConnected).toBe(false);
      expect(savedViews()).toEqual([page("page-1", "Theirs"), page("page-2", "New page")]);
    });

    it.each<[string, object, boolean, string[]]>([
      ["lost, and another device added an equal one", { code: 3 }, true, ["page-1", "page-2"]],
      [
        "a refusal, and another device added an equal one",
        { code: "no" },
        false,
        ["page-1", "page-2"],
      ],
      ["lost, and nobody else saved", { code: 3 }, true, ["page-1"]],
    ])("saves a new page again: the answer was %s", async (_, error, isSaved, expected) => {
      let failure: object | undefined = { message: "Failed", ...error };
      const now: { strategy: FullHouseConfig } = { strategy: CONFIG };
      const fail = (): null => {
        if (!failure) return null;
        if (isSaved) now.strategy = sent.at(-1)!.config!.strategy!;
        throw failure;
      };
      const dialog = await open(CONFIG, fail, now, "strategy");
      await pressIn(dialog, ".add-page");
      await press(dialog, "button.primary");
      failure = undefined;
      const { views = [] } = now.strategy;
      if (expected.length > views.length)
        now.strategy = {
          ...now.strategy,
          views: [...views, page(`page-${views.length + 1}`, "New page")],
        };
      await press(dialog, "button.primary");
      expect(savedViews()).toEqual(expected.map((path) => page(path, "New page")));
    });

    it("keeps the lists of a dashboard after Take control, too", async () => {
      const before: FullHouseConfig = { ...CONFIG, hide: ["light.a"] };
      const theirs = { ...before, hide: ["light.a", "light.t"], bar: { order: ["garden"] } };
      const dialog = await open(before, undefined, { full_house: theirs, views: [] });
      await fill(dialog, "[data-group=hidden_devices]", { hide: ["light.a", "light.m"] });
      await press(dialog, "button.primary");
      expect(sent.at(-1)!.config!.full_house).toEqual({
        ...theirs,
        hide: ["light.a", "light.t", "light.m"],
      });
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

  it("renders a pinned footer outside body and marks editor as in-own-dialog", async () => {
    const dialog = await open();
    const element = find(dialog, "dialog");
    const body = find(dialog, ".body");
    const footer = find(dialog, ".footer");
    const editor = find(dialog, "fh-settings-editor");
    expect(editor.hasAttribute("in-own-dialog")).toBe(true);
    expect(body.contains(editor)).toBe(true);
    expect(body.contains(footer)).toBe(false);
    expect(footer.parentElement).toBe(element);
    expect(body.parentElement).toBe(element);
  });

  it("overrides dialog dimensions locally without changing shared popup frameStyles", () => {
    const css = String(
      (customElements.get("fh-settings-dialog") as unknown as { styles: unknown[] }).styles
        .flat()
        .join("\n"),
    );
    expect(css).toContain("960px");
    expect(css).toContain("820px");
    expect(css).toContain("min-width: 768px");
    expect(css).toContain("max-height: 500px");
    expect(css).toContain("max-height: 55%");
    expect(css).toContain("overflow-y: auto");
    expect(String(frameStyles)).toContain("560px");
    expect(String(frameStyles)).not.toContain("960px");
  });
});
