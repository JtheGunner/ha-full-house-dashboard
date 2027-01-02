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
import type { FullHouseDial } from "../../components/dial";
import type { FullHouseSlider } from "../../components/slider";
import { CLIMATE, COVER, FAN, MEDIA, VACUUM } from "../../core/features";
import type { FullHouseConfig } from "../../core/config";
import type { HomeAssistant } from "../../core/types";
import type { DeviceControls } from "./base-controls";
import type { UpkeepControls } from "./upkeep-controls";

async function controls(
  tag: string,
  entity: FixtureEntity,
  others: FixtureEntity[] = [],
): Promise<{ element: DeviceControls; calls: ServiceCall[]; hass: HomeAssistant }> {
  const hass = fixtureHass({}, [entity, ...others]);
  const calls = recordCalls(hass);
  const element = await mount<DeviceControls>(tag, { hass, entity: entity.id });
  return { element, calls, hass };
}

const labels = (element: Element): (string | null)[] =>
  findAll(element, "button").map((button) => button.getAttribute("aria-label") ?? textOf(button));
const press = (element: Element, label: string): void =>
  find(element, `button[aria-label="${label}"]`).click();
const slide = (element: Element, label: string, value: number): boolean =>
  find(element, `fh-slider[label="${label}"]`).dispatchEvent(
    new CustomEvent("fh-change", { detail: { value } }),
  );
const pick = (element: Element, label: string, value: string): void => {
  const select = find<HTMLSelectElement>(element, `select[aria-label="${label}"]`);
  select.value = value;
  select.dispatchEvent(new Event("change"));
};
const arrowOf = (select: HTMLSelectElement): string | undefined =>
  (select.nextElementSibling as (Element & { icon?: string }) | null)?.icon;
const sent = (calls: ServiceCall[]): unknown[] =>
  calls.map(({ service, data }) => {
    const rest = { ...data };
    delete rest.entity_id;
    return [service, rest];
  });

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("all controls", () => {
  it.each([
    ["fh-climate-controls", "climate.a"],
    ["fh-cover-controls", "cover.a"],
    ["fh-media-controls", "media_player.a"],
    ["fh-vacuum-controls", "vacuum.a"],
    ["fh-fan-controls", "fan.a"],
    ["fh-lock-controls", "lock.a"],
  ])("%s shows nothing for a device that is not available", async (tag, id) => {
    const { element } = await controls(tag, { id, state: "unavailable" });
    expect(findAll(element, ".panel")).toHaveLength(0);
    expect(element.hidden).toBe(true);
  });
});

describe("fh-climate-controls", () => {
  const thermostat = (attributes: object, state = "heat"): FixtureEntity => ({
    id: "climate.a",
    state,
    attributes: {
      supported_features: CLIMATE.TARGET,
      hvac_modes: ["off", "heat"],
      temperature: 21,
      current_temperature: 20.4,
      ...attributes,
    },
  });

  it("changes target and mode of a simple thermostat", async () => {
    const { element, calls } = await controls("fh-climate-controls", thermostat({}));
    const dial = find<FullHouseDial>(element, "fh-dial");
    expect([dial.label, dial.note, dial.step]).toEqual(["Target temperature", "Now 20.4°", 0.5]);
    press(element, "Target temperature: Warmer");
    press(element, "Target temperature: Warmer");
    press(element, "off");
    await element.updateComplete;
    expect(textOf(find(dial, "output"))).toBe("22°");
    dial.dispatchEvent(new CustomEvent("fh-change", { detail: { value: 19 } }));
    expect(sent(calls)).toEqual([
      ["set_temperature", { temperature: 21.5 }],
      ["set_temperature", { temperature: 22 }],
      ["set_hvac_mode", { hvac_mode: "off" }],
      ["set_temperature", { temperature: 19 }],
    ]);
    expect(findAll(element, "select")).toHaveLength(0);
  });

  it("always sends both ends of a range, including changes not confirmed yet", async () => {
    const { element, calls } = await controls(
      "fh-climate-controls",
      thermostat(
        {
          supported_features: CLIMATE.RANGE,
          temperature: null,
          target_temp_low: 19,
          target_temp_high: 25,
          target_temp_step: 1,
        },
        "heat_cool",
      ),
    );
    press(element, "Heat to: Warmer");
    press(element, "Cool to: Cooler");
    expect(sent(calls)).toEqual([
      ["set_temperature", { target_temp_low: 20, target_temp_high: 25 }],
      ["set_temperature", { target_temp_low: 20, target_temp_high: 24 }],
    ]);
  });

  it("sends no range with an unknown end", async () => {
    const { element, calls } = await controls(
      "fh-climate-controls",
      thermostat(
        {
          supported_features: CLIMATE.RANGE,
          temperature: null,
          target_temp_low: 21,
          target_temp_high: null,
        },
        "heat_cool",
      ),
    );
    expect(findAll(element, ".target").map(textOf)).toEqual(["21°", "–"]);
    for (const button of findAll<HTMLButtonElement>(element, ".range button"))
      expect(button.disabled).toBe(true);
    press(element, "Heat to: Cooler");
    expect(sent(calls)).toEqual([]);
  });

  it("never lets the lower end of a range pass the upper one", async () => {
    const { element, calls } = await controls(
      "fh-climate-controls",
      thermostat(
        {
          supported_features: CLIMATE.RANGE,
          temperature: null,
          target_temp_low: 21,
          target_temp_high: 22,
          target_temp_step: 1,
        },
        "heat_cool",
      ),
    );
    press(element, "Heat to: Warmer");
    press(element, "Heat to: Warmer");
    press(element, "Cool to: Cooler");
    expect(sent(calls)).toEqual([
      ["set_temperature", { target_temp_low: 22, target_temp_high: 22 }],
    ]);
  });

  it("offers fan, preset and air direction where the device has them", async () => {
    const { element, calls } = await controls(
      "fh-climate-controls",
      thermostat({
        supported_features: CLIMATE.TARGET | CLIMATE.FAN | CLIMATE.PRESET | CLIMATE.SWING,
        fan_modes: ["low", "high"],
        fan_mode: "low",
        preset_modes: ["eco", "boost"],
        swing_modes: ["on"],
      }),
    );
    expect(findAll(element, "select").map((item) => item.getAttribute("aria-label"))).toEqual([
      "Fan speed",
      "Preset",
    ]);
    pick(element, "Fan speed", "high");
    pick(element, "Preset", "eco");
    expect(sent(calls)).toEqual([
      ["set_fan_mode", { fan_mode: "high" }],
      ["set_preset_mode", { preset_mode: "eco" }],
    ]);
  });

  it("keeps the ring while it is off, without effect", async () => {
    const { element } = await controls("fh-climate-controls", thermostat({}, "off"));
    const dial = find<HTMLElement & { disabled: boolean }>(element, ".dial-row fh-dial");
    expect(dial.disabled).toBe(true);
    expect(textOf(find(dial, "output"))).toBe("–");
    const steps = findAll<HTMLButtonElement>(element, ".dial-row button");
    expect(steps.map((button) => button.disabled)).toEqual([true, true]);
  });

  it("keeps both ends of a range while it is off", async () => {
    const range = { supported_features: CLIMATE.RANGE, temperature: null };
    const { element } = await controls("fh-climate-controls", thermostat(range, "off"));
    expect(findAll(element, ".target").map(textOf)).toEqual(["–", "–"]);
  });

  it("gives ring and range the same place", async () => {
    const range = {
      supported_features: CLIMATE.RANGE,
      temperature: null,
      target_temp_low: 19,
      target_temp_high: 25,
    };
    const single = (await controls("fh-climate-controls", thermostat({}))).element;
    expect(findAll(single, ".targets > .dial-row:not(.spacer)")).toHaveLength(1);
    const double = (await controls("fh-climate-controls", thermostat(range, "heat_cool"))).element;
    expect(findAll(double, ".targets > .spacer fh-dial")).toHaveLength(1);
    expect(findAll(double, ".range .target").map(textOf)).toEqual(["19°", "25°"]);
  });

  it("shows only the current temperature of a device without a target", async () => {
    const plain = { supported_features: 0, temperature: null };
    const { element } = await controls("fh-climate-controls", thermostat(plain));
    expect(findAll(element, ".targets, .target, fh-dial")).toHaveLength(0);
    expect(textOf(find(element, ".caption"))).toBe("Now 20.4°");
  });
});

describe("fh-cover-controls", () => {
  it("moves, stops and tilts a blind", async () => {
    const { element, calls } = await controls("fh-cover-controls", {
      id: "cover.a",
      state: "open",
      attributes: {
        supported_features:
          COVER.OPEN | COVER.CLOSE | COVER.STOP | COVER.POSITION | COVER.TILT_POSITION,
        current_position: 40,
        current_tilt_position: 10,
      },
    });
    slide(element, "Position", 70);
    slide(element, "Tilt", 50);
    ["Open", "Stop", "Close"].forEach((label) => press(element, label));
    expect(sent(calls)).toEqual([
      ["set_cover_position", { position: 70 }],
      ["set_cover_tilt_position", { tilt_position: 50 }],
      ["open_cover", {}],
      ["stop_cover", {}],
      ["close_cover", {}],
    ]);
  });

  it("disables the direction it cannot move any further", async () => {
    const cover = (state: string, attributes: object): FixtureEntity => ({
      id: "cover.a",
      state,
      attributes: { supported_features: COVER.OPEN | COVER.CLOSE, ...attributes },
    });
    const disabled = async (entity: FixtureEntity): Promise<boolean[]> =>
      findAll<HTMLButtonElement>(
        (await controls("fh-cover-controls", entity)).element,
        "button",
      ).map((button) => button.disabled);
    expect(await disabled(cover("closed", { current_position: 0 }))).toEqual([false, true]);
    expect(await disabled(cover("open", { current_position: 100 }))).toEqual([true, false]);
    expect(await disabled(cover("open", { current_position: 50 }))).toEqual([false, false]);
    expect(await disabled(cover("open", {}))).toEqual([true, false]);
    expect(await disabled(cover("closed", { assumed_state: true }))).toEqual([false, false]);
  });

  describe.each(["garage", "gate", "door"])("of the class %s", (device_class) => {
    const entrance = (state: string, supported_features: number): FixtureEntity => ({
      id: "cover.a",
      state,
      attributes: { device_class, supported_features, current_position: state === "open" ? 50 : 0 },
    });
    const tap = async (element: DeviceControls, label: string): Promise<void> => {
      findAll(element, "button")
        .find((button) => textOf(button) === label)!
        .click();
      await element.updateComplete;
    };

    it("asks before it opens, and closes at once", async () => {
      const all = COVER.OPEN | COVER.CLOSE | COVER.STOP | COVER.POSITION;
      const { element, calls } = await controls("fh-cover-controls", entrance("closed", all));
      expect(find<FullHouseSlider>(element, "fh-slider").disabled).toBe(true);
      await tap(element, "Open");
      expect(calls).toEqual([]);
      await tap(element, "Tap again to open");
      const open = await controls("fh-cover-controls", entrance("open", all));
      expect(find<FullHouseSlider>(open.element, "fh-slider").disabled).toBe(false);
      await tap(open.element, "Stop");
      await tap(open.element, "Close");
      expect(sent(calls)).toEqual([["open_cover", {}]]);
      expect(sent(open.calls)).toEqual([
        ["stop_cover", {}],
        ["close_cover", {}],
      ]);
    });

    it("has a button to open it where only its position can be set", async () => {
      const { element, calls } = await controls(
        "fh-cover-controls",
        entrance("closed", COVER.POSITION),
      );
      await tap(element, "Open");
      await tap(element, "Tap again to open");
      expect(sent(calls)).toEqual([["set_cover_position", { position: 100 }]]);
    });
  });
});

describe("fh-media-controls", () => {
  const ALL = Object.values(MEDIA).reduce((sum, bit) => sum | bit, 0);
  const player = (attributes: object, state = "playing"): FixtureEntity => ({
    id: "media_player.a",
    state,
    attributes: { supported_features: ALL, volume_level: 0.35, ...attributes },
  });

  it("shows what is playing and controls it", async () => {
    const { element, calls } = await controls(
      "fh-media-controls",
      player({
        media_title: "Song",
        media_artist: "Band",
        entity_picture: "/cover.png",
        source_list: ["TV", "Radio"],
        source: "TV",
      }),
    );
    expect(textOf(find(element, ".now"))).toBe("Song Band");
    ["Previous", "Pause", "Next", "Mute"].forEach((label) => press(element, label));
    slide(element, "Volume", 50);
    pick(element, "Source", "Radio");
    expect(sent(calls)).toEqual([
      ["media_previous_track", {}],
      ["media_pause", {}],
      ["media_next_track", {}],
      ["volume_mute", { is_volume_muted: true }],
      ["volume_set", { volume_level: 0.5 }],
      ["select_source", { source: "Radio" }],
    ]);
  });

  it("keeps every control while it is off, without effect", async () => {
    const attributes = { source_list: ["TV", "Radio"], source: "TV" };
    const rows = async (state: string, extra: object = {}) =>
      findAll<HTMLButtonElement>(
        (await controls("fh-media-controls", player({ ...attributes, ...extra }, state))).element,
        "button, fh-slider, select",
      );
    const on = await rows("playing", { media_title: "Song" });
    const off = await rows("off", { volume_level: undefined });
    expect(off.map((control) => control.localName)).toEqual(on.map((control) => control.localName));
    expect(on.some((control) => control.disabled)).toBe(false);
    expect(off.every((control) => control.disabled)).toBe(true);
  });

  it("says how it is where the title of what is playing would be", async () => {
    const { element } = await controls("fh-media-controls", player({}, "idle"));
    expect(textOf(find(element, ".now .title"))).toBe("idle");
  });

  it("gives the next picture a chance after one that is broken", async () => {
    const { element, hass } = await controls(
      "fh-media-controls",
      player({ media_title: "Song", entity_picture: "/broken.png" }),
    );
    find(element, "img").dispatchEvent(new Event("error"));
    await element.updateComplete;
    expect(findAll(element, "img")).toHaveLength(0);
    element.hass = withState(hass, "media_player.a", "playing", { entity_picture: "/next.png" });
    await element.updateComplete;
    expect(find(element, "img").getAttribute("src")).toBe("/next.png");
  });

  it("makes no button another one when one before it comes or goes", async () => {
    const { element, hass } = await controls("fh-media-controls", player({}));
    const next = find(element, 'button[aria-label="Next"]');
    const play = find(element, 'button[aria-label="Pause"]');
    const without = { supported_features: ALL & ~MEDIA.PREVIOUS };
    element.hass = withState(hass, "media_player.a", "paused", without);
    await element.updateComplete;
    expect(find(element, 'button[aria-label="Next"]')).toBe(next);
    // It stays the same button, and with it the focus.
    expect(find(element, 'button[aria-label="Play"]')).toBe(play);
  });

  it("makes no list another one", async () => {
    const modes = (fan: boolean) => ({
      supported_features: CLIMATE.TARGET | CLIMATE.PRESET | (fan ? CLIMATE.FAN : 0),
      temperature: 20,
      fan_modes: ["low", "high"],
      preset_modes: ["eco", "away"],
    });
    const { element, hass } = await controls("fh-climate-controls", {
      id: "climate.a",
      state: "heat",
      attributes: modes(true),
    });
    const nameOf = (list: Element): string | null => list.getAttribute("aria-label");
    const before = findAll(element, "select");
    element.hass = withState(hass, "climate.a", "heat", modes(false));
    await element.updateComplete;
    expect(findAll(element, "select").map(nameOf)).toEqual(["Preset"]);
    expect(before.map(nameOf)).toEqual(["Fan speed", "Preset"]);
  });

  it("falls back to volume steps", async () => {
    const { element, calls } = await controls(
      "fh-media-controls",
      player({ supported_features: MEDIA.VOLUME_STEP, volume_level: undefined }, "idle"),
    );
    expect(labels(element)).toEqual(["Quieter", "Louder"]);
    press(element, "Louder");
    expect(sent(calls)).toEqual([["volume_up", {}]]);
  });
});

describe("fh-vacuum-controls", () => {
  const ALL = Object.values(VACUUM).reduce((sum, bit) => sum | bit, 0);
  const robot = (state: string): FixtureEntity => ({
    id: "vacuum.a",
    state,
    device: "robot",
    attributes: { supported_features: ALL, fan_speed_list: ["quiet", "max"], fan_speed: "quiet" },
  });

  it("starts from the dock and reads the battery of the device", async () => {
    const { element, calls } = await controls("fh-vacuum-controls", robot("docked"), [
      {
        id: "sensor.battery",
        state: "87",
        device: "robot",
        category: "diagnostic",
        attributes: { device_class: "battery" },
      },
    ]);
    expect(labels(element)).toEqual(["Start", "Stop", "Return to dock", "Locate"]);
    expect(textOf(element.shadowRoot!.querySelector(".panel > .row:last-child")!)).toBe(
      "Battery87 %",
    );
    press(element, "Start");
    press(element, "Return to dock");
    pick(element, "Suction power", "max");
    expect(sent(calls)).toEqual([
      ["start", {}],
      ["set_fan_speed", { fan_speed: "max" }],
    ]);
  });

  const settled = async (element: DeviceControls): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve));
    await element.updateComplete;
  };
  const withRooms = async (
    answer: () => Promise<unknown>,
    props: object = {},
  ): Promise<{ element: DeviceControls; calls: ServiceCall[] }> => {
    const hass = fixtureHass({ bath: "Bath", kitchen: "Kitchen", attic: "Attic" }, [
      robot("docked"),
    ]);
    hass.user = { is_admin: true };
    const calls = recordCalls(hass);
    hass.callWS = answer as HomeAssistant["callWS"];
    const element = await mount<DeviceControls>("fh-vacuum-controls", {
      hass,
      entity: "vacuum.a",
      ...props,
    });
    await settled(element);
    return { element, calls };
  };
  const mapping = (area_mapping: object) => async () => ({ options: { vacuum: { area_mapping } } });
  const room = (element: Element, name: string): HTMLElement =>
    findAll(element, ".rooms button").find((button) => textOf(button) === name)!;

  it("cleans the chosen rooms in the order they were tapped", async () => {
    const { element, calls } = await withRooms(
      mapping({ kitchen: ["1"], bath: ["2"], attic: [], gone: ["3"] }),
      { dashboard: { type: "custom:full-house", rooms: { bath: { name: "Spa" } } } },
    );
    expect(findAll(element, ".rooms button").map(textOf)).toEqual(["Kitchen", "Spa"]);
    const clean = find<HTMLButtonElement>(element, ".clean");
    expect(clean.disabled).toBe(true);
    for (const name of ["Spa", "Kitchen", "Spa", "Spa"]) {
      room(element, name).click();
      await element.updateComplete;
    }
    expect(room(element, "Spa").getAttribute("aria-pressed")).toBe("true");
    clean.click();
    await element.updateComplete;
    expect(sent(calls)).toEqual([["clean_area", { cleaning_area_id: ["kitchen", "bath"] }]]);
    expect(clean.disabled).toBe(true);
  });

  it("says how to assign rooms when there are none, and copes without an answer", async () => {
    const none = await withRooms(mapping({}));
    expect(textOf(find(none.element, ".note"))).toContain("assign the rooms");
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const failed = await withRooms(() => Promise.reject(new Error("no")));
    expect(findAll(failed.element, ".rooms, .note")).toHaveLength(0);
    const deleted = await withRooms(mapping({ gone: ["1"] }));
    expect(textOf(find(deleted.element, ".note"))).toContain("assign the rooms");
    expect(labels(failed.element)).toContain("Start");
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it("shows what follows the rooms only once they are known, or when no answer comes", async () => {
    vi.useFakeTimers();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const hass = fixtureHass({}, [robot("docked")]);
    hass.callWS = () => new Promise(() => undefined);
    const element = await mount<DeviceControls>("fh-vacuum-controls", { hass, entity: "vacuum.a" });
    expect(labels(element)).toContain("Start");
    expect(findAll(element, "select")).toHaveLength(0);
    expect(element.hasAttribute("loading")).toBe(true);
    await vi.advanceTimersByTimeAsync(3000);
    await element.updateComplete;
    expect(findAll(element, "select")).toHaveLength(1);
    expect(element.hasAttribute("loading")).toBe(false);
    warn.mockRestore();
  });

  it("keeps the line for warnings when there is none", async () => {
    const water = { id: "binary_sensor.w", key: "water_shortage", device: "robot" };
    const { element, hass } = await controls("fh-vacuum-controls", robot("docked"), [
      { ...water, name: "Water shortage" },
    ]);
    const line = find<HTMLButtonElement>(element, ".alert");
    expect([textOf(line), line.disabled]).toEqual(["All good", true]);
    element.hass = withState(hass, "binary_sensor.w", "on");
    await element.updateComplete;
    expect([textOf(line), line.disabled]).toEqual(["Water shortage", false]);
  });

  it("does not say that all is good while the vacuum says nothing", async () => {
    const { element } = await controls("fh-vacuum-controls", robot("unknown"), [
      { id: "binary_sensor.w", key: "water_shortage", device: "robot" },
    ]);
    expect(textOf(find(element, ".alert"))).toBe("Not reachable");
  });

  it("asks for the rooms when the vacuum offers them only later", async () => {
    const hass = fixtureHass({ bath: "Bath" }, [robot("docked")]);
    hass.callWS = mapping({ bath: ["1"] }) as HomeAssistant["callWS"];
    const early = withState(hass, "vacuum.a", "docked", { supported_features: VACUUM.START });
    const element = await mount<DeviceControls>("fh-vacuum-controls", {
      hass: early,
      entity: "vacuum.a",
    });
    expect(findAll(element, ".rooms")).toHaveLength(0);
    element.hass = hass;
    await settled(element);
    expect(findAll(element, ".rooms button").map(textOf)).toEqual(["Bath"]);
  });

  it("never says that all is good while the vacuum reports an error", async () => {
    const bin = { id: "binary_sensor.bin", key: "bin_full", device: "robot" };
    const { element, hass } = await controls("fh-vacuum-controls", robot("error"), [bin]);
    await settled(element);
    expect(textOf(find(element, ".alert"))).toBe("error");
    element.hass = withState(hass, "vacuum.a", "error", { error: "Stuck" });
    await element.updateComplete;
    expect(textOf(find(element, ".alert"))).toBe("error: Stuck");
  });

  it("names the error of the vacuum although another sensor warns", async () => {
    const bag = { id: "sensor.bag", key: "dust_bag_status", state: "full", device: "robot" };
    const cause = { id: "sensor.cause", key: "error", state: "stuck", device: "robot" };
    const { element } = await controls("fh-vacuum-controls", robot("error"), [bag]);
    await settled(element);
    expect(textOf(find(element, ".alert"))).toMatch(/^error · .*full/);
    const dock = { id: "sensor.dock", key: "dock_error", state: "jammed", device: "robot" };
    const station = await controls("fh-vacuum-controls", robot("error"), [dock]);
    await settled(station.element);
    expect(textOf(find(station.element, ".alert"))).toMatch(/^error · .*jammed/);
    const known = await controls("fh-vacuum-controls", robot("error"), [bag, cause]);
    await settled(known.element);
    expect(textOf(find(known.element, ".alert"))).not.toMatch(/^error ·/);
    expect(textOf(find(known.element, ".alert"))).toContain("stuck");
  });

  it("keeps the height of an opened warning until the next tap", async () => {
    const water = { id: "binary_sensor.w", key: "water_shortage", state: "on", device: "robot" };
    const { element, hass } = await controls("fh-vacuum-controls", robot("docked"), [water]);
    const line = find<HTMLButtonElement>(element, ".alert");
    Object.defineProperty(line, "offsetHeight", { value: 90 });
    line.click();
    await settled(element);
    expect(line.style.height).toBe("90px");
    element.hass = withState(hass, "binary_sensor.w", "off");
    await element.updateComplete;
    expect([textOf(line), line.style.height, line.disabled]).toEqual(["All good", "90px", false]);
    line.click();
    await settled(element);
    expect([line.style.height, line.disabled]).toEqual(["", true]);
  });

  it("shows warnings, settings and the station of a known vacuum", async () => {
    const part = (id: string, key: string, state: string, attributes = {}): FixtureEntity => ({
      id,
      key,
      state,
      attributes,
      device: "robot",
      name: key,
    });
    const { element, calls } = await controls("fh-vacuum-controls", robot("docked"), [
      part("select.mode", "cleaning_mode", "vacuum", { options: ["vacuum", "mop"] }),
      part("select.humidity", "mop_pad_humidity", "unavailable"),
      part("button.empty", "start_auto_empty", "unknown"),
      part("button.wash", "self_clean", "unavailable"),
      part("binary_sensor.water", "water_shortage", "on"),
      part("sensor.error", "error", "104", { description: "Wheel is stuck" }),
      part("sensor.dock", "dock_error", "ok"),
    ]);
    expect(textOf(find(element, ".alert"))).toBe("water_shortage · error: Wheel is stuck");
    const humidity = find<HTMLSelectElement>(element, 'select[aria-label="mop_pad_humidity"]');
    expect(humidity.disabled).toBe(true);
    expect(arrowOf(humidity)).toBe("mdi:chevron-down");
    expect(find<HTMLButtonElement>(element, 'button[aria-label="Wash mop"]').disabled).toBe(true);
    pick(element, "cleaning_mode", "mop");
    press(element, "Empty dustbin");
    expect(calls).toEqual([
      {
        domain: "select",
        service: "select_option",
        data: { entity_id: "select.mode", option: "mop" },
      },
      { domain: "button", service: "press", data: { entity_id: "button.empty" } },
    ]);
  });

  it("pauses, stops and returns while it is cleaning", async () => {
    const { element, calls } = await controls("fh-vacuum-controls", robot("cleaning"));
    ["Pause", "Stop", "Return to dock"].forEach((label) => press(element, label));
    expect(sent(calls)).toEqual([
      ["pause", {}],
      ["stop", {}],
      ["return_to_base", {}],
    ]);
  });
});

describe("fh-fan-controls", () => {
  it("sets the speed", async () => {
    const { element, calls } = await controls("fh-fan-controls", {
      id: "fan.a",
      state: "on",
      attributes: { supported_features: FAN.SPEED | FAN.TURN_OFF, percentage: 33.33 },
    });
    slide(element, "Fan speed", 66);
    expect(sent(calls)).toEqual([["set_percentage", { percentage: 66 }]]);
  });

  it("offers the presets", async () => {
    const { element, calls } = await controls("fh-fan-controls", {
      id: "fan.a",
      state: "on",
      attributes: { supported_features: FAN.PRESET, preset_modes: ["auto", "sleep"] },
    });
    const presets = find<HTMLSelectElement>(element, 'select[aria-label="Preset"]');
    expect(arrowOf(presets)).toBe("mdi:chevron-down");
    pick(element, "Preset", "sleep");
    expect(sent(calls)).toEqual([["set_preset_mode", { preset_mode: "sleep" }]]);
  });
});

describe("fh-lock-controls", () => {
  it("locks at once but unlocks only after a second tap", async () => {
    const open = await controls("fh-lock-controls", { id: "lock.a", state: "unlocked" });
    find(open.element, "button").click();
    expect(sent(open.calls)).toEqual([["lock", {}]]);

    const { element, calls } = await controls("fh-lock-controls", {
      id: "lock.a",
      state: "locked",
    });
    find(element, "button").click();
    await element.updateComplete;
    expect(calls).toEqual([]);
    expect(labels(element)).toEqual(["Tap again to unlock"]);
    find(element, "button").click();
    expect(sent(calls)).toEqual([["unlock", {}]]);
  });

  it("keeps the button, and with it the focus, and says the question", async () => {
    const { element } = await controls("fh-lock-controls", { id: "lock.a", state: "locked" });
    const button = find(element, "button");
    button.click();
    await element.updateComplete;
    expect(find(element, "button")).toBe(button);
    expect(textOf(find(element, '[role="status"]'))).toBe("Tap again to unlock");
  });

  it("stops asking after a while", async () => {
    vi.useFakeTimers();
    const { element, calls } = await controls("fh-lock-controls", {
      id: "lock.a",
      state: "locked",
    });
    find(element, "button").click();
    vi.advanceTimersByTime(10_000);
    await element.updateComplete;
    expect(labels(element)).toEqual(["Unlock"]);
    expect(calls).toEqual([]);
  });

  it("leaves a lock with a code to Home Assistant", async () => {
    const { element } = await controls("fh-lock-controls", {
      id: "lock.a",
      state: "locked",
      attributes: { code_format: "number" },
    });
    expect(findAll(element, "button")).toHaveLength(0);
    expect(textOf(find(element, ".note"))).toMatch(/needs a code/);
  });
});

describe("fh-upkeep-controls", () => {
  const worn = (id: string, key: string, state: string, unit = "%"): FixtureEntity => ({
    id,
    key,
    state,
    name: key,
    device: "robot",
    category: "diagnostic",
    attributes: { unit_of_measurement: unit },
  });
  const parts = [
    worn("sensor.brush", "main_brush_left", "51"),
    worn("sensor.filter", "filter_left", "6"),
    worn("button.filter", "reset_filter", "unknown"),
  ];
  const robot: FixtureEntity = { id: "vacuum.a", state: "docked", device: "robot" };

  it("lists the most urgent part first and asks before it resets one", async () => {
    vi.useFakeTimers();
    const { element, calls } = await controls("fh-upkeep-controls", robot, parts);
    expect(findAll(element, ".caption span:first-child").map(textOf)).toEqual([
      "filter_left",
      "main_brush_left",
    ]);
    expect(findAll(element, ".due")).toHaveLength(1);
    expect(labels(element)).toEqual(["Reset: filter_left"]);
    press(element, "Reset: filter_left");
    await element.updateComplete;
    expect(calls).toEqual([]);
    vi.advanceTimersByTime(5000);
    await element.updateComplete;
    press(element, "Reset: filter_left");
    await element.updateComplete;
    press(element, "Tap again: filter_left");
    expect(calls).toEqual([
      { domain: "button", service: "press", data: { entity_id: "button.filter" } },
    ]);
  });

  it("asks for one part at a time, keeps the button and says the question", async () => {
    vi.useFakeTimers();
    const { element, calls } = await controls("fh-upkeep-controls", robot, [
      ...parts,
      worn("button.brush", "reset_main_brush", "unknown"),
    ]);
    const buttons = findAll(element, "button");
    const said = (): string[] => findAll(element, '[role="status"]').map(textOf);
    expect(said()).toEqual(["", ""]);
    for (const [index, name] of ["filter_left", "main_brush_left"].entries()) {
      buttons[index]!.click();
      await element.updateComplete;
      expect(said().filter(Boolean)).toEqual([`Tap again: ${name}`]);
      expect(findAll(element, "button.ask")).toEqual([buttons[index]]);
    }
    expect(calls).toEqual([]);
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("cannot reset a part whose button is unavailable", async () => {
    const { element } = await controls("fh-upkeep-controls", robot, [
      parts[1]!,
      worn("button.filter", "reset_filter", "unavailable"),
    ]);
    expect(find<HTMLButtonElement>(element, "button").disabled).toBe(true);
  });

  it("keeps the order after a reset, so that no other button comes under the finger", async () => {
    const { element, hass } = await controls("fh-upkeep-controls", robot, parts);
    element.hass = withState(hass, "sensor.filter", "100");
    await element.updateComplete;
    expect(findAll(element, ".caption").map(textOf)).toEqual([
      "filter_left100",
      "main_brush_left51",
    ]);
  });

  it("keeps the line of a part whose sensor drops out", async () => {
    const { element, hass } = await controls("fh-upkeep-controls", robot, parts);
    const lines = (): string[] => findAll(element, ".caption").map(textOf);
    element.hass = withState(hass, "sensor.filter", "unavailable");
    await element.updateComplete;
    expect(lines()).toEqual(["filter_left–", "main_brush_left51"]);
    expect(findAll(element, ".level")).toHaveLength(2);
    element.hass = hass;
    await element.updateComplete;
    expect(lines()).toEqual(["filter_left6", "main_brush_left51"]);
  });

  it("takes a part for due by the same rule as the list of what needs the user", async () => {
    const due = async (state: string, attributes: object, dashboard?: FullHouseConfig) => {
      const filter = worn("sensor.filter", "filter_left", state);
      const hass = fixtureHass({}, [
        robot,
        { ...filter, attributes: { ...filter.attributes, ...attributes } },
      ]);
      const element = await mount<UpkeepControls>("fh-upkeep-controls", {
        hass,
        entity: "vacuum.a",
        dashboard,
      });
      return [findAll(element, ".due").length, ...findAll(element, ".value").map(textOf)];
    };
    expect(await due("15", { marker_low_level: 20 })).toEqual([1, "15"]);
    expect(await due("8", { marker_low_level: 5 })).toEqual([0, "8"]);
    const dashboard = { type: "x", topics: { used: ["sensor.filter"] } };
    expect(await due("95", {}, dashboard)).toEqual([1, "5 % left"]);
    expect(await due("5", {}, dashboard)).toEqual([0, "95 % left"]);
  });
});
