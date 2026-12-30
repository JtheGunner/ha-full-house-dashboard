import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import { find, findAll, mount, textOf } from "../../../test/mount";
import { withSocket } from "../../../test/washer";
import type { CustomSection, FullHouseConfig, PopupsConfig } from "../../core/config";
import type { HomeAssistant } from "../../core/types";
import type { CardsEditor } from "./cards-editor";
import type { PopupEditor } from "./popup-editor";
import type { SectionEditor } from "./section-editor";

const TYPE = "custom:full-house";

function setup(popups?: PopupsConfig, save: () => unknown = () => null) {
  const strategy: FullHouseConfig = { type: TYPE, ...(popups && { popups }) };
  const hass = fixtureHass({}, [
    { id: "climate.a", state: "heat" },
    { id: "sensor.a", state: "1" },
  ]);
  const saved: FullHouseConfig[] = [];
  hass.callWS = (async (message: { type: string; config?: { strategy: FullHouseConfig } }) => {
    if (message.type === "lovelace/config") return { strategy };
    save();
    saved.push(message.config!.strategy);
  }) as HomeAssistant["callWS"];
  return { hass, strategy, saved };
}

async function editor(popups?: PopupsConfig, save?: () => unknown, entity = "climate.a") {
  const { hass, strategy, saved } = setup(popups, save);
  const element = await mount<PopupEditor>("fh-popup-editor", {
    hass,
    dashboard: strategy,
    entity,
  });
  const closed = vi.fn();
  element.addEventListener("fh-editor-close", (event) => closed((event as CustomEvent).detail));
  return { element, saved, closed };
}

const rows = (element: Element): string[] =>
  findAll(element, "li").map(
    (row) => `${row.classList.contains("hidden") ? "-" : "+"} ${textOf(row)}`,
  );
const press = async (element: PopupEditor, selector: string): Promise<void> => {
  find(element, selector).click();
  await element.updateComplete;
};
const labelled = (label: string): string => `button[aria-label="${label}"]`;
const save = (element: PopupEditor): Promise<void> => press(element, "button.primary");
const chooseAll = async (element: PopupEditor): Promise<void> => {
  findAll<HTMLInputElement>(element, "input[type=radio]")[1]!.dispatchEvent(new Event("change"));
  await element.updateComplete;
};
const fill = (element: PopupEditor, section: CustomSection): boolean =>
  find(element, "fh-section-editor").dispatchEvent(
    new CustomEvent("fh-section-changed", { detail: { section } }),
  );

afterEach(() => document.body.replaceChildren());

describe("fh-popup-editor", () => {
  it("hides a section for this device", async () => {
    const { element, saved, closed } = await editor();
    expect(rows(element)).toEqual(["+ Controls", "+ More from this device", "+ History"]);
    expect(find<HTMLButtonElement>(element, "button.primary").disabled).toBe(true);
    await press(element, labelled("Hide: History"));
    expect(rows(element)).toEqual(["+ Controls", "+ More from this device", "- History"]);
    await save(element);
    const popups = { entities: { "climate.a": { sections: ["controls", "device"] } } };
    await vi.waitFor(() => expect(saved).toEqual([{ type: TYPE, popups }]));
    expect(closed).toHaveBeenCalledWith({ dashboard: { type: TYPE, popups } });
  });

  it("saves for all devices of the kind", async () => {
    const { element, saved } = await editor();
    await press(element, labelled("Hide: History"));
    await chooseAll(element);
    expect(rows(element)[2]).toBe("- History");
    await save(element);
    await vi.waitFor(() =>
      expect(saved[0]!.popups).toEqual({
        domains: { climate: { sections: ["controls", "device"] } },
      }),
    );
  });

  it("shows what applies to the kind before anything is changed", async () => {
    const { element } = await editor({
      entities: { "climate.a": { sections: ["history"] }, "climate.b": { sections: [] } },
    });
    expect(rows(element)).toEqual(["- Controls", "- More from this device", "+ History"]);
    await chooseAll(element);
    expect(rows(element)).toEqual(["+ Controls", "+ More from this device", "+ History"]);
    expect(textOf(find(element, ".note"))).toMatch(/keep their own content: 1/);
  });

  it("sorts with the keyboard, keeps the focus and says so", async () => {
    const { element, saved } = await editor();
    const handle = find(element, labelled("Move: History"));
    handle.focus();
    handle.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    await element.updateComplete;
    await element.updateComplete;
    expect(rows(element)[1]).toBe("+ History");
    expect(element.shadowRoot!.activeElement).toBe(handle);
    expect(textOf(find(element, ".announcement"))).toBe("History: 2 / 3");
    await save(element);
    await vi.waitFor(() =>
      expect(saved[0]!.popups!.entities!["climate.a"]!.sections).toEqual([
        "controls",
        "history",
        "device",
      ]),
    );
  });

  it("sorts by dragging", async () => {
    const { element } = await editor();
    findAll(element, "li").forEach((row, index) => {
      row.getBoundingClientRect = () => ({ top: index * 50, height: 50 }) as DOMRect;
    });
    const handle = find(element, labelled("Move: Controls"));
    handle.dispatchEvent(new PointerEvent("pointerdown", { button: 0, bubbles: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientY: 90 }));
    window.dispatchEvent(new PointerEvent("pointerup"));
    window.dispatchEvent(new PointerEvent("pointermove", { clientY: 500 }));
    await element.updateComplete;
    expect(rows(element)).toEqual(["+ More from this device", "+ Controls", "+ History"]);
  });

  it("adds a text, but refuses to save it empty", async () => {
    const { element, saved } = await editor();
    await press(element, 'button[data-type="text"]');
    await save(element);
    expect(textOf(find(element, ".problem"))).toMatch(/still empty/);
    expect(saved).toEqual([]);
    fill(element, { type: "text", text: "Bleed the radiator" });
    await element.updateComplete;
    // Above the history, which stays last.
    expect(rows(element).slice(2)).toEqual(["+ Bleed the radiator", "+ History"]);
    await save(element);
    await vi.waitFor(() =>
      expect(saved[0]!.popups!.entities!["climate.a"]!.sections!.slice(-2)).toEqual([
        { type: "text", text: "Bleed the radiator" },
        "history",
      ]),
    );
  });

  it("removes added content and goes back to the default", async () => {
    const { element, saved } = await editor({
      entities: {
        "climate.a": { sections: ["history"], add: [{ type: "text", title: "Note", text: "x" }] },
      },
    });
    expect(rows(element)[1]).toBe("+ Note");
    await press(element, labelled("Remove: Note"));
    expect(rows(element)).toHaveLength(3);
    await press(element, ".reset");
    expect(rows(element)).toEqual(["+ Controls", "+ More from this device", "+ History"]);
    expect(find<HTMLButtonElement>(element, ".reset").disabled).toBe(true);
    await save(element);
    await vi.waitFor(() => expect(saved).toEqual([{ type: TYPE }]));
  });

  it("resets a kind without own controls completely", async () => {
    const { element, saved } = await editor(
      { entities: { "sensor.a": { sections: ["device"] } } },
      undefined,
      "sensor.a",
    );
    await press(element, ".reset");
    await save(element);
    await vi.waitFor(() => expect(saved).toEqual([{ type: TYPE }]));
  });

  it("keeps nothing of its own after resetting a socket whose kind lacks the controls", async () => {
    const popups: PopupsConfig = {
      domains: { switch: { sections: ["history"] } },
      entities: { "switch.plug": { sections: ["controls", "device"] } },
    };
    const strategy: FullHouseConfig = { type: TYPE, popups };
    const saved: FullHouseConfig[] = [];
    const hass = withSocket();
    hass.callWS = (async (message: { type: string; config?: { strategy: FullHouseConfig } }) => {
      if (message.type === "lovelace/config") return { strategy };
      saved.push(message.config!.strategy);
    }) as HomeAssistant["callWS"];
    const element = await mount<PopupEditor>("fh-popup-editor", {
      hass,
      dashboard: strategy,
      entity: "switch.plug",
    });
    await press(element, ".reset");
    expect(rows(element).at(-1)).toBe("+ History");
    await save(element);
    await vi.waitFor(() =>
      expect(saved).toEqual([{ type: TYPE, popups: { domains: popups.domains } }]),
    );
  });

  it("asks before cancelling changes, but not without any", async () => {
    const { element, closed } = await editor();
    await press(element, labelled("Hide: History"));
    await press(element, ".cancel");
    expect(closed).not.toHaveBeenCalled();
    await press(element, ".discard");
    expect(closed).toHaveBeenCalledOnce();
    await press(element, ".cancel");
    expect(closed).toHaveBeenCalledTimes(2);
  });

  it("asks before the page is reloaded or closed, but only with changes", async () => {
    const { element } = await editor();
    const leave = (): boolean => {
      const event = new Event("beforeunload", { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(leave()).toBe(false);
    await press(element, labelled("Hide: History"));
    expect(leave()).toBe(true);
    await press(element, ".cancel");
    await press(element, ".discard");
    expect(leave()).toBe(false);
    await press(element, labelled("Show: History"));
    expect(leave()).toBe(true);
    element.remove();
    expect(leave()).toBe(false);
  });

  it("takes no changes while it is saving", async () => {
    const { element, closed } = await editor();
    await press(element, labelled("Hide: History"));
    await save(element);
    expect(element.inert).toBe(true);
    await vi.waitFor(() => expect(closed).toHaveBeenCalled());
    await element.updateComplete;
    expect(element.inert).toBe(false);
  });

  it("offers YAML when Home Assistant cannot save the dashboard", async () => {
    const { element, closed } = await editor(undefined, () => {
      throw { message: "Not supported" };
    });
    await press(element, labelled("Hide: History"));
    await save(element);
    await vi.waitFor(() => expect(findAll(element, "pre")).toHaveLength(1));
    expect(find(element, "pre").textContent).toBe(
      "popups:\n  entities:\n    climate.a:\n      sections:\n        - controls\n        - device",
    );
    expect(closed).not.toHaveBeenCalled();
    expect(element.isDirty).toBe(true);
  });

  it("offers the whole block when Home Assistant has taken control of a YAML dashboard", async () => {
    const { element } = await editor(undefined, () => {
      throw { message: "Not supported" };
    });
    const { callWS } = element.hass!;
    element.hass!.callWS = (async (message: { type: string }) =>
      message.type === "lovelace/config"
        ? { full_house: { style: "sky" }, views: [] }
        : callWS!(message)) as HomeAssistant["callWS"];
    await press(element, labelled("Hide: History"));
    await save(element);
    await vi.waitFor(() => expect(findAll(element, "pre")).toHaveLength(1));
    expect(find(element, "pre").textContent).toMatch(/^full_house:\n {2}style: sky\n/);
    expect(textOf(find(element, ".problem"))).toContain("full_house");
  });

  it("takes back YAML for a scope that is no longer chosen", async () => {
    const { element } = await editor(undefined, () => {
      throw { message: "Not supported" };
    });
    await press(element, labelled("Hide: History"));
    await save(element);
    await vi.waitFor(() => expect(textOf(find(element, "pre"))).toContain("entities:"));
    await chooseAll(element);
    expect(findAll(element, "pre, .problem")).toHaveLength(0);
    await save(element);
    await vi.waitFor(() => expect(textOf(find(element, "pre"))).toContain("domains:"));
  });

  it("does not save or close a section with invalid code", async () => {
    const { element, saved } = await editor();
    await press(element, 'button[data-type="cards"]');
    const section: CustomSection = { type: "cards", cards: [{ type: "gauge" }] };
    const report = async (isValid: boolean): Promise<void> => {
      find(element, "fh-section-editor").dispatchEvent(
        new CustomEvent("fh-section-changed", { detail: { section, isValid } }),
      );
      await element.updateComplete;
    };
    await report(false);
    expect(element.isDirty).toBe(true);
    await save(element);
    expect(textOf(find(element, ".problem"))).toMatch(/code/);
    await press(element, 'button[aria-label="Edit: Card · gauge"]');
    await press(element, 'button[data-type="text"]');
    expect(findAll(element, "fh-section-editor")).toHaveLength(1);
    expect(rows(element)).toHaveLength(4);
    expect(saved).toEqual([]);
    await report(true);
    await save(element);
    await vi.waitFor(() => expect(saved).toHaveLength(1));
  });

  it("saves to the given dashboard, whatever page is behind", async () => {
    const { element, saved } = await editor();
    element.urlPath = "first";
    const callWS = vi.spyOn(element.hass!, "callWS");
    await press(element, labelled("Hide: History"));
    window.history.replaceState(null, "", "/second/room");
    await save(element);
    await vi.waitFor(() => expect(saved).toHaveLength(1));
    expect(callWS.mock.calls.map(([message]) => message.url_path)).toEqual(["first", "first"]);
    window.history.replaceState(null, "", "/");
  });

  it("keeps the changes when saving fails", async () => {
    const { element } = await editor(undefined, () => {
      throw { message: "Unauthorized" };
    });
    await press(element, labelled("Hide: History"));
    await save(element);
    await vi.waitFor(() =>
      expect(textOf(find(element, ".problem"))).toBe("Not saved: Unauthorized"),
    );
    expect(findAll(element, "pre")).toHaveLength(0);
    expect(find<HTMLButtonElement>(element, "button.primary").disabled).toBe(false);
  });
});

describe("fh-section-editor", () => {
  const edit = async (section: CustomSection) => {
    const element = await mount<SectionEditor>("fh-section-editor", {
      hass: fixtureHass({}, []),
      section,
    });
    const changes: CustomSection[] = [];
    element.addEventListener("fh-section-changed", (event) =>
      changes.push((event as CustomEvent<{ section: CustomSection }>).detail.section),
    );
    return { element, changes };
  };
  const type = (element: Element, selector: string, value: string, event = "input"): void => {
    const field = find<HTMLInputElement>(element, selector);
    field.value = value;
    field.dispatchEvent(new Event(event));
  };

  it("changes heading and text, and forgets an empty heading", async () => {
    const { element, changes } = await edit({ type: "text", text: "" });
    type(element, "textarea", "Hello");
    type(element, "input", "Note");
    type(element, "input", " ");
    expect(changes).toEqual([
      { type: "text", text: "Hello" },
      { type: "text", text: "Hello", title: "Note" },
      { type: "text", text: "Hello" },
    ]);
  });

  it("takes entities by line when Home Assistant's picker is missing", async () => {
    const { element, changes } = await edit({ type: "entities", entities: [{ entity: "a.b" }] });
    await vi.waitFor(() => find(element, "textarea"));
    expect(find<HTMLTextAreaElement>(element, "textarea").value).toBe("a.b");
    type(element, "textarea", "light.a\n light.b\n");
    expect(changes).toEqual([{ type: "entities", entities: ["light.a", "light.b"] }]);
    await element.updateComplete;
    expect(find<HTMLTextAreaElement>(element, "textarea").value).toBe("light.a\n light.b\n");
  });
});

describe("fh-cards-editor", () => {
  const cards = async (list: { type: string }[]) => {
    const element = await mount<CardsEditor>("fh-cards-editor", {
      hass: fixtureHass({}, []),
      cards: list,
    });
    const changes: unknown[] = [];
    element.addEventListener("fh-cards-changed", (event) =>
      changes.push((event as CustomEvent).detail.cards),
    );
    return { element, changes };
  };

  it("says so when Home Assistant offers no card editor", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { element } = await cards([]);
    await vi.waitFor(() => expect(textOf(find(element, ".note"))).toMatch(/not available/));
  });

  it("gives every card a YAML field of its own", async () => {
    const { element, changes } = await cards([{ type: "a" }, { type: "b" }]);
    await vi.waitFor(() => expect(element.elements).toBeDefined());
    element.elements = { picker: false, cardEditor: false, form: false, yaml: true };
    await element.updateComplete;
    const first = find(element, "ha-yaml-editor");
    find(element, labelled("Edit: b")).click();
    await element.updateComplete;
    const second = find(element, "ha-yaml-editor");
    expect(second).not.toBe(first);
    second.dispatchEvent(
      new CustomEvent("value-changed", { detail: { value: { type: "c" }, isValid: true } }),
    );
    await element.updateComplete;
    expect(changes).toEqual([[{ type: "a" }, { type: "c" }]]);
    expect(find(element, "ha-yaml-editor")).toBe(second);
    find(element, labelled("Edit: a")).click();
    await element.updateComplete;
    const third = find(element, "ha-yaml-editor");
    find(element, labelled("Remove: a")).click();
    await element.updateComplete;
    expect(find(element, "ha-yaml-editor")).not.toBe(third);
  });

  it("reports invalid code and keeps it in view", async () => {
    const { element } = await cards([{ type: "a" }, { type: "b" }]);
    await vi.waitFor(() => expect(element.elements).toBeDefined());
    element.elements = { picker: false, cardEditor: false, form: false, yaml: true };
    await element.updateComplete;
    const reports: boolean[] = [];
    element.addEventListener("fh-cards-changed", (event) =>
      reports.push((event as CustomEvent).detail.isValid),
    );
    const field = find(element, "ha-yaml-editor");
    const type = async (detail: object): Promise<void> => {
      field.dispatchEvent(new CustomEvent("value-changed", { detail }));
      await element.updateComplete;
    };
    await type({ value: undefined, isValid: false });
    expect(find<HTMLButtonElement>(element, labelled("Edit: b")).disabled).toBe(true);
    // Removing another card would drop the typed code; removing this one is meant.
    expect(find<HTMLButtonElement>(element, labelled("Remove: b")).disabled).toBe(true);
    expect(find<HTMLButtonElement>(element, labelled("Remove: a")).disabled).toBe(false);
    await type({ value: { type: "a", x: 1 }, isValid: true });
    expect(find<HTMLButtonElement>(element, labelled("Edit: b")).disabled).toBe(false);
    expect(reports).toEqual([false, true]);
    expect(find(element, "fh-embedded-card").inert).toBe(true);
  });

  it("can give up a new card whose code is not valid", async () => {
    const { element, changes } = await cards([{ type: "a" }]);
    await vi.waitFor(() => expect(element.elements).toBeDefined());
    element.elements = { picker: false, cardEditor: false, form: false, yaml: true };
    element.selected = 1;
    await element.updateComplete;
    expect(findAll(element, ".abandon")).toHaveLength(0);
    find(element, "ha-yaml-editor").dispatchEvent(
      new CustomEvent("value-changed", { detail: { value: undefined, isValid: false } }),
    );
    await element.updateComplete;
    find(element, ".abandon").click();
    await element.updateComplete;
    expect(element.isInvalid).toBe(false);
    expect(changes.at(-1)).toEqual([{ type: "a" }]);
    expect(find<HTMLButtonElement>(element, labelled("Remove: a")).disabled).toBe(false);
  });

  describe("with Home Assistant's elements", () => {
    beforeEach(() => {
      for (const tag of ["hui-card-picker", "hui-card-element-editor", "hui-vertical-stack-card"])
        if (!customElements.get(tag)) customElements.define(tag, class extends HTMLElement {});
      window.loadCardHelpers = async () => ({
        createCardElement: () => document.createElement("div"),
      });
    });
    afterEach(() => delete window.loadCardHelpers);

    it("notices invalid code, which only the code field inside the editor reports", async () => {
      const { element } = await cards([{ type: "gauge" }]);
      await vi.waitFor(() => find(element, "hui-card-element-editor"));
      const reports: boolean[] = [];
      element.addEventListener("fh-cards-changed", (event) =>
        reports.push((event as CustomEvent).detail.isValid),
      );
      const field = document.createElement("div");
      field.addEventListener("value-changed", (event) => event.stopPropagation());
      find(element, "hui-card-element-editor").append(field);
      for (const detail of [
        { value: "x" },
        { isValid: false },
        { isValid: true },
        { isValid: true },
      ])
        field.dispatchEvent(new CustomEvent("value-changed", { detail, bubbles: true }));
      expect(reports).toEqual([false, true]);

      const say = (name: string, detail: object): boolean =>
        field.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
      say("value-changed", { isValid: false });
      await element.updateComplete;
      expect(find<HTMLButtonElement>(element, "button.code").disabled).toBe(true);
      say("config-changed", { config: { type: "gauge", min: 1 }, error: "" });
      expect(reports.slice(2)).toEqual([false, false]);
    });

    it("takes readable code without a proper type for no card", async () => {
      const { element, changes } = await cards([{ type: "gauge" }]);
      await vi.waitFor(() => find(element, "hui-card-element-editor"));
      find(element, "hui-card-element-editor").dispatchEvent(
        new CustomEvent("config-changed", { detail: { config: { type: [] } } }),
      );
      await element.updateComplete;
      expect(changes).toEqual([[{ type: "gauge" }]]);
      expect(find<HTMLButtonElement>(element, "button.code").disabled).toBe(true);
    });

    it("picks, changes, adds and removes cards", async () => {
      const { element, changes } = await cards([]);
      const send = async (tag: string, detail: object): Promise<void> => {
        await vi.waitFor(() => find(element, tag));
        find(element, tag).dispatchEvent(new CustomEvent("config-changed", { detail }));
        await element.updateComplete;
      };
      await send("hui-card-picker", { config: { type: "gauge" } });
      await send("hui-card-element-editor", { config: { type: "gauge", min: 1 } });
      await send("hui-card-element-editor", { config: { type: "broken" }, error: "no" });
      await send("hui-card-element-editor", { config: { type: "gauge", min: 1 } });
      findAll(element, "button").at(-1)!.click();
      await element.updateComplete;
      await send("hui-card-picker", { config: { type: "markdown" } });
      find(element, labelled("Remove: gauge")).click();
      expect(changes).toEqual([
        [{ type: "gauge" }],
        [{ type: "gauge", min: 1 }],
        [{ type: "gauge", min: 1 }],
        [{ type: "gauge", min: 1 }],
        [{ type: "gauge", min: 1 }, { type: "markdown" }],
        [{ type: "markdown" }],
      ]);
    });
  });
});
