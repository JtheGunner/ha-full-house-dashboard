import { afterEach, describe, expect, it, vi } from "vitest";
import { fixtureHass, type FixtureEntity } from "../../../test/fixture";
import {
  find,
  findAll,
  mount,
  recordCalls,
  textOf,
  withState,
  type ServiceCall,
} from "../../../test/mount";
import type { EmbeddedCard } from "../embedded-card";
import { canSwitch, CAMERA, REMOTE } from "../../core/features";
import type { HomeAssistant } from "../../core/types";
import type { DeviceControls } from "./base-controls";

async function controls(
  tag: string,
  entity: FixtureEntity,
  change: Partial<HomeAssistant> = {},
  beside: FixtureEntity[] = [],
): Promise<{ element: DeviceControls; calls: ServiceCall[]; hass: HomeAssistant }> {
  const hass = { ...fixtureHass({}, [entity, ...beside]), ...change };
  const calls = recordCalls(hass);
  const element = await mount<DeviceControls>(tag, { hass, entity: entity.id });
  return { element, calls, hass };
}

const buttons = (element: Element): HTMLButtonElement[] =>
  findAll<HTMLButtonElement>(element, "button");
const tap = async (element: DeviceControls, index: number): Promise<void> => {
  buttons(element)[index]!.click();
  await element.updateComplete;
};
const input = (element: Element): HTMLInputElement => find<HTMLInputElement>(element, "input");
const enter = async (element: DeviceControls, value: string, event = "input"): Promise<void> => {
  input(element).value = value;
  input(element).dispatchEvent(new Event(event));
  await element.updateComplete;
};
const pick = (element: Element, value: string): void => {
  const select = find<HTMLSelectElement>(element, "select");
  select.value = value;
  select.dispatchEvent(new Event("change"));
};
const sent = (calls: ServiceCall[]): unknown[] =>
  calls.map(({ domain, service, data }) => {
    const rest = { ...data };
    delete rest.entity_id;
    return [`${domain}.${service}`, rest];
  });

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("what is not available", () => {
  it.each([
    ["fh-alarm-controls", "alarm_control_panel.a"],
    ["fh-button-controls", "button.a"],
    ["fh-run-controls", "scene.a"],
    ["fh-select-controls", "select.a"],
    ["fh-number-controls", "number.a"],
    ["fh-remote-controls", "remote.a"],
    ["fh-field-controls", "text.a"],
    ["fh-picture-controls", "camera.a"],
    ["fh-event-controls", "event.a"],
    ["fh-update-controls", "update.a"],
  ])("%s shows nothing", async (tag, id) => {
    const { element } = await controls(tag, { id, state: "unavailable" });
    expect(findAll(element, ".panel")).toHaveLength(0);
    expect(element.hidden).toBe(true);
  });
});

describe("fh-button-controls", () => {
  it.each(["button", "input_button"])("presses a %s at once", async (domain) => {
    const { element, calls } = await controls("fh-button-controls", {
      id: `${domain}.identify`,
      state: "unknown",
      attributes: { device_class: "identify" },
    });
    await tap(element, 0);
    expect(sent(calls)).toEqual([[`${domain}.press`, {}]]);
  });

  it.each<Partial<FixtureEntity>>([
    { attributes: { device_class: "restart" } },
    { attributes: { device_class: "update" } },
    { key: "factory_reset" },
    { id: "button.gate_open", key: "gate" },
    { id: "button.tor_auf" },
  ])("asks first: %o", async (entity) => {
    const { element, calls } = await controls("fh-button-controls", {
      id: "button.a",
      state: "unknown",
      ...entity,
    });
    await tap(element, 0);
    expect(calls).toEqual([]);
    expect(textOf(buttons(element)[0]!)).toBe("Tap again");
    await tap(element, 0);
    expect(sent(calls)).toEqual([["button.press", {}]]);
  });

  it("takes no word for a part of another", async () => {
    const { element, calls } = await controls("fh-button-controls", {
      id: "button.preset_next",
      key: "preset_next",
    });
    await tap(element, 0);
    expect(calls).toHaveLength(1);
  });
});

describe("fh-run-controls", () => {
  it("activates a scene", async () => {
    const { element, calls } = await controls("fh-run-controls", {
      id: "scene.a",
      state: "unknown",
    });
    await tap(element, 0);
    expect(sent(calls)).toEqual([["scene.turn_on", {}]]);
  });

  it("starts a script and stops it while it runs", async () => {
    const script = (state: string, attributes: object) =>
      controls("fh-run-controls", { id: "script.a", state, attributes: { ...attributes } });
    const idle = await script("off", { mode: "single" });
    expect(buttons(idle.element).map(({ disabled }) => disabled)).toEqual([false, true]);
    await tap(idle.element, 0);
    expect(sent(idle.calls)).toEqual([["script.turn_on", {}]]);
    const running = await script("on", { mode: "single" });
    expect(buttons(running.element).map(({ disabled }) => disabled)).toEqual([true, false]);
    await tap(running.element, 1);
    expect(sent(running.calls)).toEqual([["script.turn_off", {}]]);
    const canStart = async (attributes: object) =>
      !buttons((await script("on", attributes)).element)[0]!.disabled;
    expect(await canStart({ mode: "restart" })).toBe(true);
    expect(await canStart({ mode: "parallel", current: 1, max: 2 })).toBe(true);
    expect(await canStart({ mode: "queued", current: 2, max: 2 })).toBe(false);
  });
});

describe("fh-select-controls", () => {
  const select = (domain: string, state: string, options: unknown): FixtureEntity => ({
    id: `${domain}.a`,
    state,
    attributes: { friendly_name: "Mode", options },
  });

  it.each(["select", "input_select"])("chooses an option of a %s", async (domain) => {
    const { element, calls } = await controls(
      "fh-select-controls",
      select(domain, "eco", ["eco", "boost"]),
    );
    const list = find<HTMLSelectElement>(element, "select");
    expect([list.getAttribute("aria-label"), list.value]).toEqual(["Mode", "eco"]);
    pick(element, "boost");
    expect(sent(calls)).toEqual([[`${domain}.select_option`, { option: "boost" }]]);
  });

  it("asks before an option that ends a program", async () => {
    const { element, calls } = await controls(
      "fh-select-controls",
      {
        ...select("select", "run", ["run", "pause", "stop"]),
        ...{ key: "operating_state", device: "washer" },
      },
      {},
      [{ id: "sensor.washer_job_state", key: "job_state", device: "washer" }],
    );
    pick(element, "stop");
    await element.updateComplete;
    expect(calls).toEqual([]);
    expect(textOf(find(element, "button"))).toBe("Tap to confirm: stop");
    find<HTMLButtonElement>(element, "button").click();
    await element.updateComplete;
    expect(sent(calls)).toEqual([["select.select_option", { option: "stop" }]]);
    expect(findAll(element, "button")).toHaveLength(0);
    pick(element, "pause");
    expect(calls).toHaveLength(2);
  });

  it("has an empty choice while none is known, which cannot be sent", async () => {
    const { element, calls } = await controls(
      "fh-select-controls",
      select("select", "unknown", ["eco"]),
    );
    expect(textOf(findAll(element, "option")[0]!)).toBe("–");
    expect(find<HTMLSelectElement>(element, "select").disabled).toBe(false);
    pick(element, "");
    expect(calls).toEqual([]);
  });

  it("shows nothing without options", async () => {
    for (const options of [[], null, "eco"]) {
      const { element } = await controls("fh-select-controls", select("select", "eco", options));
      expect(element.hidden).toBe(true);
    }
  });
});

describe("fh-number-controls", () => {
  const number = (state: string, attributes: object, domain = "number"): FixtureEntity => ({
    id: `${domain}.a`,
    state,
    attributes: { friendly_name: "Delay", min: 0, max: 100, step: 1, ...attributes },
  });
  const slide = async (element: DeviceControls, value: number): Promise<void> => {
    find(element, "fh-slider").dispatchEvent(new CustomEvent("fh-change", { detail: { value } }));
    await element.updateComplete;
  };

  it.each(["number", "input_number"])("slides a %s to a multiple of its step", async (domain) => {
    const { element, calls } = await controls(
      "fh-number-controls",
      number("20", { min: 10, max: 62, step: 5, unit_of_measurement: "min" }, domain),
    );
    expect(textOf(find(element, ".figure"))).toBe("20 min");
    await slide(element, 37);
    await slide(element, 62);
    expect(sent(calls)).toEqual([
      [`${domain}.set_value`, { value: 35 }],
      [`${domain}.set_value`, { value: 60 }],
    ]);
  });

  it("steps in fractions without rounding errors, and quick taps add up", async () => {
    const { element, calls } = await controls(
      "fh-number-controls",
      number("0.1", { max: 0.3, step: 0.1 }),
    );
    expect(buttons(element).map((item) => item.getAttribute("aria-label"))).toEqual([
      "Delay: Lower",
      "Delay: Higher",
    ]);
    await tap(element, 1);
    await tap(element, 1);
    expect(buttons(element)[1]!.disabled).toBe(true);
    expect(sent(calls)).toEqual([
      ["number.set_value", { value: 0.2 }],
      ["number.set_value", { value: 0.3 }],
    ]);
  });

  it.each([
    [{ max: 5000 }, "box"],
    [{ mode: "box" }, "box"],
    [{ min: 0.5 }, "box"],
    [{ step: 0.5 }, "box"],
    [{ max: 5000, mode: "slider" }, "slider"],
    [{ min: null, max: "?", step: 0 }, "slider"],
  ])("%o is a %s", async (attributes, kind) => {
    const { element } = await controls("fh-number-controls", number("3", attributes));
    expect(findAll(element, "fh-slider")).toHaveLength(kind === "slider" ? 1 : 0);
    expect(findAll(element, "input")).toHaveLength(kind === "slider" ? 0 : 1);
  });

  it("makes what is typed a value that is allowed", async () => {
    const { element, calls } = await controls(
      "fh-number-controls",
      number("100", { min: 50, max: 2000, step: 50, mode: "box" }),
    );
    for (const typed of ["1234", "99999", "-3", ""]) await enter(element, typed, "change");
    expect(sent(calls)).toEqual([
      ["number.set_value", { value: 1250 }],
      ["number.set_value", { value: 2000 }],
      ["number.set_value", { value: 50 }],
    ]);
    expect(input(element).value).toBe("50");
  });

  it("goes from a value between two steps to the next one", async () => {
    const between = number("120", { min: 50, max: 2000, step: 50, mode: "box" });
    const up = await controls("fh-number-controls", between);
    await tap(up.element, 1);
    const down = await controls("fh-number-controls", between);
    await tap(down.element, 0);
    expect(sent([...up.calls, ...down.calls])).toEqual([
      ["number.set_value", { value: 150 }],
      ["number.set_value", { value: 100 }],
    ]);
  });

  it("can be set while its value is not known, but not stepped", async () => {
    const { element, calls } = await controls(
      "fh-number-controls",
      number("unknown", { mode: "box" }),
    );
    expect(buttons(element).every(({ disabled }) => disabled)).toBe(true);
    expect(input(element).value).toBe("");
    await enter(element, "7", "change");
    expect(input(element).value).toBe("7");
    expect(sent(calls)).toEqual([["number.set_value", { value: 7 }]]);
    const slider = await controls("fh-number-controls", number("unknown", {}));
    expect(textOf(find(slider.element, ".figure"))).toBe("–");
  });

  it("shows nothing where there is no choice", async () => {
    const { element } = await controls("fh-number-controls", number("5", { min: 5, max: 5 }));
    expect(element.hidden).toBe(true);
  });
});

describe("fh-remote-controls", () => {
  const remote = (features: number, activity_list: unknown): FixtureEntity => ({
    id: "remote.a",
    state: "off",
    attributes: { supported_features: features, activity_list, current_activity: "TV" },
  });

  it("starts an activity, and has its switch in the header", async () => {
    const { element, calls, hass } = await controls(
      "fh-remote-controls",
      remote(REMOTE.ACTIVITY, ["TV", "Music"]),
    );
    pick(element, "Music");
    expect(sent(calls)).toEqual([["remote.turn_on", { activity: "Music" }]]);
    expect(canSwitch(hass.states["remote.a"]!)).toBe(true);
  });

  it("shows nothing without activities", async () => {
    for (const entity of [remote(0, ["TV", "Music"]), remote(REMOTE.ACTIVITY, null)])
      expect((await controls("fh-remote-controls", entity)).element.hidden).toBe(true);
  });
});

describe("fh-field-controls", () => {
  const field = (id: string, state: string, attributes: object = {}): FixtureEntity => ({
    id,
    state,
    attributes: { ...attributes },
  });
  const zone = { config: { time_zone: "Asia/Tokyo" } };
  const both = { has_date: true, has_time: true };

  it.each<[FixtureEntity, string, string, string, string, object]>([
    [field("text.a", "old"), "text", "old", "new", "text.set_value", { value: "new" }],
    [field("input_text.a", "old"), "text", "old", "", "input_text.set_value", { value: "" }],
    [field("time.a", "07:30:00"), "time", "07:30", "08:15", "time.set_value", { time: "08:15" }],
    [
      field("date.a", "2026-12-30"),
      "date",
      "2026-12-30",
      "2027-01-02",
      "date.set_value",
      { date: "2027-01-02" },
    ],
    [
      field("datetime.a", "2026-12-30T20:00:00+00:00"),
      "datetime-local",
      "2026-12-31T05:00",
      "2027-01-02T06:30",
      "datetime.set_value",
      { datetime: "2027-01-02 06:30" },
    ],
    [
      field("input_datetime.a", "2026-12-30 20:00:00", both),
      "datetime-local",
      "2026-12-30T20:00",
      "2027-01-02T06:30",
      "input_datetime.set_datetime",
      { datetime: "2027-01-02 06:30" },
    ],
    [
      field("input_datetime.a", "2026-12-30", { has_date: true, has_time: false }),
      "date",
      "2026-12-30",
      "2027-01-02",
      "input_datetime.set_datetime",
      { date: "2027-01-02" },
    ],
    [
      field("input_datetime.a", "20:00:00", { has_date: false, has_time: true }),
      "time",
      "20:00",
      "06:30",
      "input_datetime.set_datetime",
      { time: "06:30" },
    ],
  ])("saves %o", async (entity, type, shown, typed, service, data) => {
    const { element, calls } = await controls("fh-field-controls", entity, zone);
    expect([input(element).type, input(element).value]).toEqual([type, shown]);
    expect(buttons(element)[0]!.disabled).toBe(true);
    await enter(element, typed);
    expect(calls).toEqual([]);
    await tap(element, 0);
    expect(sent(calls)).toEqual([[service, data]]);
  });

  it("keeps the seconds where there are some", async () => {
    const { element } = await controls("fh-field-controls", field("time.a", "07:30:15"));
    expect([input(element).value, input(element).getAttribute("step")]).toEqual(["07:30:15", "1"]);
  });

  it.each(["time.a", "date.a", "datetime.a"])("sends nothing empty for %s", async (id) => {
    const { element, calls } = await controls("fh-field-controls", field(id, "unknown"));
    expect(input(element).value).toBe("");
    await enter(element, "");
    input(element).dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
    expect(buttons(element)[0]!.disabled).toBe(true);
    expect(calls).toEqual([]);
  });

  it("saves only a text of the right length and pattern", async () => {
    const canSave = async (attributes: object, text: string): Promise<boolean> => {
      const { element } = await controls("fh-field-controls", field("text.a", "old", attributes));
      await enter(element, text);
      return !buttons(element)[0]!.disabled;
    };
    expect(await canSave({ min: 2, max: 3 }, "a")).toBe(false);
    expect(await canSave({ min: 2, max: 3 }, "abcd")).toBe(false);
    expect(await canSave({ min: 2, max: 3 }, "🏠🏠🏠")).toBe(true);
    expect(await canSave({ pattern: "[0-9]+" }, "x1")).toBe(false);
    expect(await canSave({ pattern: "[0-9]+" }, "1x")).toBe(true);
    expect(await canSave({ pattern: "(?P<a>x)" }, "1")).toBe(true);
  });

  it("never shows a secret text, and forgets it once it is saved", async () => {
    const { element, calls } = await controls(
      "fh-field-controls",
      field("text.a", "hunter2", { mode: "password" }),
    );
    expect([input(element).type, input(element).value]).toEqual(["password", ""]);
    expect(element.shadowRoot!.innerHTML).not.toContain("hunter2");
    await enter(element, "swordfish");
    await tap(element, 0);
    expect(sent(calls)).toEqual([["text.set_value", { value: "swordfish" }]]);
    expect(input(element).value).toBe("");
  });

  it("shows what was saved until the device answers or a while has passed", async () => {
    vi.useFakeTimers();
    const { element, hass } = await controls("fh-field-controls", field("text.a", "old"));
    await enter(element, "new");
    await tap(element, 0);
    expect([input(element).value, buttons(element)[0]!.disabled]).toEqual(["new", true]);
    vi.advanceTimersByTime(5000);
    await element.updateComplete;
    expect(input(element).value).toBe("old");
    await enter(element, "new");
    await tap(element, 0);
    element.hass = withState(hass, "text.a", "NEW");
    await element.updateComplete;
    expect(input(element).value).toBe("NEW");
  });

  it("keeps what is being typed when Home Assistant sends something", async () => {
    const { element, hass } = await controls("fh-field-controls", field("text.a", "old"));
    await enter(element, "ne");
    element.hass = withState(hass, "text.a", "other");
    await element.updateComplete;
    expect(input(element).value).toBe("ne");
  });

  it("shows nothing for a helper with neither date nor time", async () => {
    const { element } = await controls("fh-field-controls", field("input_datetime.a", "unknown"));
    expect(element.hidden).toBe(true);
  });
});

describe("fh-picture-controls", () => {
  const configOf = async (entity: FixtureEntity) =>
    find<EmbeddedCard>((await controls("fh-picture-controls", entity)).element, "fh-embedded-card")
      .config;

  it("shows a camera live where it can stream", async () => {
    const camera = (supported_features: number): FixtureEntity => ({
      id: "camera.a",
      state: "idle",
      attributes: { supported_features },
    });
    expect(await configOf(camera(CAMERA.STREAM))).toMatchObject({
      type: "picture-entity",
      entity: "camera.a",
      camera_view: "live",
      tap_action: { action: "none" },
    });
    expect(await configOf(camera(0))).toMatchObject({ camera_view: "auto" });
  });

  it("switches a camera on and off where it can", async () => {
    const camera = (supported_features: number): FixtureEntity => ({
      id: "camera.a",
      state: "idle",
      attributes: { supported_features },
    });
    const { element, calls } = await controls(
      "fh-picture-controls",
      camera(CAMERA.ON_OFF | CAMERA.STREAM),
    );
    for (const button of findAll<HTMLButtonElement>(element, "button")) button.click();
    expect(calls.map(({ domain, service }) => [domain, service])).toEqual([
      ["camera", "turn_on"],
      ["camera", "turn_off"],
    ]);
    const plain = await controls("fh-picture-controls", camera(CAMERA.STREAM));
    expect(findAll(plain.element, "button")).toHaveLength(0);
  });

  it("shows an image once there is one", async () => {
    const image = (state: string): FixtureEntity => ({ id: "image.a", state });
    expect(await configOf(image("2027-01-01T08:00:00+00:00"))).not.toHaveProperty("camera_view");
    const { element } = await controls("fh-picture-controls", image("unknown"));
    expect(element.hidden).toBe(true);
  });
});

describe("fh-event-controls", () => {
  const AT = "2027-01-01T08:00:00.000+00:00";
  const said = async (state: string, attributes: object): Promise<string[]> => {
    const { element } = await controls(
      "fh-event-controls",
      { id: "event.a", state, attributes: { ...attributes } },
      { formatEntityState: () => "9:00" },
    );
    expect(buttons(element)).toHaveLength(0);
    return findAll(element, ".caption span").map(textOf);
  };

  it("says what happened last and when", async () => {
    expect(await said(AT, { event_type: "ring" })).toEqual(["ring", "9:00"]);
    expect(await said(AT, { event_type: "multi_press", press_count: 3 })).toEqual([
      "multi_press × 3",
      "9:00",
    ]);
    expect(await said(AT, { event_type: null })).toEqual(["When", "9:00"]);
    expect(await said("unknown", { event_type: null })).toEqual(["Nothing yet", ""]);
  });
});

describe("fh-update-controls", () => {
  it("names both versions and installs nothing", async () => {
    const { element } = await controls("fh-update-controls", {
      id: "update.a",
      state: "on",
      attributes: { installed_version: "1.0", latest_version: null, supported_features: 1 },
    });
    expect(findAll(element, ".caption").map(textOf)).toEqual([
      "Installed version1.0",
      "Latest version–",
    ]);
    expect(buttons(element)).toHaveLength(0);
  });
});
