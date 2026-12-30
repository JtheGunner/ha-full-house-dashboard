import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fixtureHass,
  lampWithSwitch,
  LIGHT_PAIRS,
  PAIR,
  type FixtureEntity,
} from "../../test/fixture";
import { browser } from "../../test/homes/parts";
import { recordCalls, withState } from "../../test/mount";
import { pairToggle } from "./card-actions";
import type { FullHouseConfig } from "./config";
import { discoveryOf } from "./discovery/discovery";
import { buildHome } from "./home-model";
import { forgetLampValues, onLampValues, receiveStates } from "./lamp-values";
import {
  adjustLight,
  shownState,
  switchAllOff,
  switchPair,
  withoutDoubles,
  type ShownState,
} from "./light-pairs";
import { brightnessPercent, stateText } from "./state";
import type { HomeAssistant } from "./types";

const { switchId, lampId } = PAIR;
const home = { lightPairs: LIGHT_PAIRS };
const NOW = new Date("2026-12-30T12:00:00Z");
const secondsAgo = (seconds: number): string => new Date(Date.now() - seconds * 1000).toISOString();

/** The pair with both states, and when the switch was switched. */
function pair(
  switched: string,
  lamp: string,
  { ago = 3600, attributes = {} }: { ago?: number; attributes?: Record<string, unknown> } = {},
): HomeAssistant {
  const hass = fixtureHass({ hall: "Hall" }, lampWithSwitch("hall"));
  hass.states[switchId] = {
    ...hass.states[switchId]!,
    state: switched,
    last_changed: secondsAgo(ago),
  };
  return withState(hass, lampId, lamp, attributes);
}
const stateOf = (hass: HomeAssistant, id = switchId): ShownState => shownState(hass, home, id)!;

beforeEach(() => {
  vi.useFakeTimers({ now: NOW });
  forgetLampValues([lampId]);
});
afterEach(() => vi.useRealTimers());

describe("the state of a lamp and its switch", () => {
  it.each([
    ["off", "unavailable", 3600, "off", "off"],
    // It was cut off a moment ago and still counts as reachable.
    ["off", "on", 1, "off", "off"],
    ["on", "on", 3600, "on", "50 %"],
    ["on", "off", 3600, "off", "off"],
    ["on", "unavailable", 5, "on", "on"],
    ["on", "unknown", 59, "on", "on"],
    ["on", "unavailable", 61, "on", "On · lamp not reachable"],
    ["unavailable", "on", 3600, "unavailable", "Not available"],
    ["unavailable", "unavailable", 3600, "unavailable", "Not available"],
  ])("with %s and %s after %i s is %s and says %s", (switched, lamp, ago, state, text) => {
    const hass = pair(switched, lamp, { ago, attributes: { brightness: 128 } });
    expect(stateOf(hass).state).toBe(state);
    expect(stateText(hass, stateOf(hass))).toBe(text);
  });

  it("does not wait when nobody knows since when the switch is on", () => {
    const hass = pair("on", "unavailable");
    delete hass.states[switchId]!.last_changed;
    expect(stateOf(hass).lamp?.is).toBe("away");
  });

  it("is the same for both ids, with the id of the switch and the name of the lamp", () => {
    const hass = pair("on", "on", { attributes: { brightness: 128 } });
    expect(stateOf(hass, lampId)).toEqual(stateOf(hass));
    expect(stateOf(hass)).toMatchObject({
      entity_id: switchId,
      attributes: {
        friendly_name: "Arc lamp",
        brightness: 128,
        supported_color_modes: ["color_temp", "hs"],
      },
    });
  });

  it("has no brightness while it is off, but knows what the lamp can do", () => {
    const { attributes } = stateOf(pair("off", "on", { attributes: { brightness: 128 } }));
    expect(attributes.brightness).toBeUndefined();
    expect(attributes.supported_color_modes).toEqual(["color_temp", "hs"]);
  });

  it("leaves every other entity as it is", () => {
    const hass = pair("on", "on");
    expect(shownState(hass, { lightPairs: {} }, lampId)).toBe(hass.states[lampId]);
    expect(shownState(hass, home, "light.gone")).toBeUndefined();
  });
});

describe("switching", () => {
  const calls = (switched: string, lamp: string, on: boolean): unknown[] => {
    const hass = pair(switched, lamp);
    const sent = recordCalls(hass);
    switchPair(hass, stateOf(hass), on);
    return sent.map(({ service, data }) => [service, data]);
  };

  it("goes to the switch, and turns on a lamp that is dark on its own", () => {
    const [on, off] = ["turn_on", "turn_off"];
    expect(calls("off", "unavailable", true)).toEqual([[on, { entity_id: switchId }]]);
    expect(calls("on", "on", false)).toEqual([[off, { entity_id: switchId }]]);
    expect(calls("on", "unavailable", false)).toEqual([[off, { entity_id: switchId }]]);
    expect(calls("on", "off", true)).toEqual([
      [on, { entity_id: switchId }],
      [on, { entity_id: lampId }],
    ]);
  });

  it("toggles by what is shown", () => {
    const hass = pair("on", "off");
    const sent = recordCalls(hass);
    pairToggle(hass, stateOf(hass))!.run();
    expect(sent.map(({ service }) => service)).toEqual(["turn_on", "turn_on"]);
    expect(pairToggle(hass, hass.states[lampId])).toBeUndefined();
  });
});

describe("a value for a lamp that is not there yet", () => {
  /** Home Assistant and the lamp, whose states the test gives. */
  class Lamp {
    readonly sent: unknown[] = [];

    constructor(public hass: HomeAssistant) {
      this.use(hass);
    }

    private use(hass: HomeAssistant): void {
      const callService = async (_domain: string, service: string, data?: object) => {
        this.sent.push([service, data]);
      };
      this.hass = { ...hass, callService };
      receiveStates(this.hass, LIGHT_PAIRS);
    }

    change(id: string, state: string, attributes: Record<string, unknown> = {}): void {
      const next = withState(this.hass, id, state, attributes);
      if (id === switchId) next.states[id]!.last_changed = secondsAgo(0);
      this.use(next);
    }

    choose(data: Parameters<typeof adjustLight>[2]): void {
      adjustLight(this.hass, stateOf(this.hass), data);
    }

    get shown(): ShownState {
      return stateOf(this.hass);
    }

    /** What the lamp itself was told. */
    get told(): unknown[] {
      const calls = this.sent as [string, Record<string, unknown>][];
      const told = calls.map(([, data]) => data).filter(({ entity_id }) => entity_id === lampId);
      return told.map((data) =>
        Object.fromEntries(Object.entries(data).filter(([name]) => name !== "entity_id")),
      );
    }
  }

  it("turns the switch on and follows as soon as the lamp is there", () => {
    const lamp = new Lamp(pair("off", "unavailable"));
    lamp.choose({ brightness_pct: 40 });
    expect(lamp.sent).toEqual([["turn_on", { entity_id: switchId }]]);
    expect(brightnessPercent(lamp.shown)).toBe(40);
    lamp.change(switchId, "on");
    expect(brightnessPercent(lamp.shown)).toBe(40);
    vi.advanceTimersByTime(20_000);
    expect(lamp.told).toEqual([]);
    lamp.change(lampId, "on", { brightness: 255 });
    expect(lamp.told).toEqual([{ brightness_pct: 40 }]);
    expect(brightnessPercent(lamp.shown)).toBe(40);
    lamp.change(lampId, "on", { brightness: 102 });
    expect(lamp.shown.chosen).toEqual({});
    expect(lamp.told).toHaveLength(1);
  });

  it("goes at once to a lamp that answers", () => {
    const lamp = new Lamp(pair("on", "on"));
    lamp.choose({ brightness_pct: 40 });
    expect(lamp.sent).toEqual([["turn_on", { entity_id: lampId, brightness_pct: 40 }]]);
  });

  it("is the last one of each setting, and a colour replaces a colour temperature", () => {
    const lamp = new Lamp(pair("off", "unavailable"));
    lamp.choose({ brightness_pct: 40 });
    lamp.choose({ color_temp_kelvin: 3000 });
    lamp.choose({ brightness_pct: 60 });
    lamp.choose({ hs_color: [240, 100] });
    expect(lamp.shown.chosen).toEqual({ brightness_pct: 60, hs_color: [240, 100] });
    expect(lamp.shown.attributes).toMatchObject({ color_mode: "hs", hs_color: [240, 100] });
    lamp.change(switchId, "on");
    lamp.change(lampId, "on");
    expect(lamp.told).toEqual([{ brightness_pct: 60, hs_color: [240, 100] }]);
  });

  it("waits for 60 seconds at most, and then the elements draw again", () => {
    const lamp = new Lamp(pair("off", "unavailable"));
    lamp.choose({ brightness_pct: 40 });
    lamp.change(switchId, "on");
    const draw = vi.fn();
    const stop = onLampValues(draw);
    vi.advanceTimersByTime(59_000);
    draw.mockClear();
    expect(lamp.shown.chosen).toEqual({ brightness_pct: 40 });
    vi.advanceTimersByTime(1100);
    expect(draw).toHaveBeenCalled();
    expect(lamp.shown.chosen).toEqual({});
    expect(lamp.shown.lamp?.is).toBe("away");
    lamp.change(lampId, "on");
    expect(lamp.told).toEqual([]);
    stop();
  });

  it("is dropped when the light is switched off, here or elsewhere", () => {
    const lamp = new Lamp(pair("off", "unavailable"));
    lamp.choose({ brightness_pct: 40 });
    switchPair(lamp.hass, lamp.shown, false);
    expect(lamp.shown.chosen).toEqual({});
    lamp.choose({ brightness_pct: 50 });
    lamp.change(switchId, "on");
    lamp.change(switchId, "off");
    expect(lamp.shown.chosen).toEqual({});
    lamp.choose({ brightness_pct: 60 });
    switchAllOff(lamp.hass, home, [switchId]);
    lamp.change(switchId, "on");
    lamp.change(lampId, "on");
    expect(lamp.told).toEqual([]);
  });

  it("is sent once more when the lamp was only just going away", () => {
    // The switch is off, but Home Assistant has not noticed yet that the lamp is gone.
    const lamp = new Lamp(pair("off", "on", { ago: 1 }));
    const value = { brightness_pct: 40 };
    lamp.choose(value);
    expect(lamp.told).toEqual([value]);
    lamp.change(switchId, "on");
    lamp.change(lampId, "unavailable");
    expect(lamp.shown.chosen).toEqual(value);
    lamp.change(lampId, "on", { brightness: 255 });
    expect(lamp.told).toEqual([value, value]);
    lamp.change(lampId, "unavailable");
    lamp.change(lampId, "on");
    expect(lamp.told).toHaveLength(2);
  });

  it("does not come back over what was chosen elsewhere since", () => {
    const lamp = new Lamp(pair("on", "on"));
    lamp.choose({ brightness_pct: 40 });
    lamp.change(lampId, "on", { brightness: 102 });
    lamp.change(lampId, "on", { brightness: 255 });
    lamp.change(lampId, "unavailable");
    lamp.change(lampId, "on", { brightness: 255 });
    expect(lamp.told).toHaveLength(1);
  });

  it("gives way to what the lamp reports when that never fits", () => {
    const lamp = new Lamp(pair("on", "on", { attributes: { brightness: 255 } }));
    lamp.choose({ brightness_pct: 40 });
    expect(brightnessPercent(lamp.shown)).toBe(40);
    vi.advanceTimersByTime(5100);
    expect(brightnessPercent(lamp.shown)).toBe(100);
  });
});

it("a list has a pair once, at the place of the first of its ids", () => {
  const items = ["light.a", { entity: lampId, name: "Reading" }, switchId, "light.a"];
  expect(withoutDoubles(home, items)).toEqual(["light.a", items[1], "light.a"]);
});

describe("lights that may be a lamp and its switch", () => {
  const found = (
    entities: FixtureEntity[],
    config: Partial<FullHouseConfig> = {},
  ): ReturnType<typeof discoveryOf>["pairable"] => {
    const hass = fixtureHass({ hall: "Hall", study: "Study" }, entities);
    const full = { type: "", ...config };
    return discoveryOf(hass, full, buildHome(hass, full)).pairable;
  };
  const modes = (...supported_color_modes: string[]) => ({ attributes: { supported_color_modes } });
  const shelf = (area: string, mode: string): FixtureEntity => ({
    id: "light.shelf",
    area,
    device: "shelf",
    ...modes(mode),
  });
  const expected = [{ roomId: "hall", switchId, lampId }];

  it("are the only switch and the only lamp of a room", () => {
    expect(found(lampWithSwitch("hall"))).toEqual(expected);
    expect(found([...lampWithSwitch("hall"), shelf("study", "onoff")])).toEqual(expected);
  });

  it.each<[string, FixtureEntity[], Partial<FullHouseConfig>?]>([
    ["with another switch", [...lampWithSwitch("hall"), shelf("hall", "onoff")]],
    ["with another lamp", [...lampWithSwitch("hall"), shelf("hall", "brightness")]],
    ["on the same device", lampWithSwitch("hall", { lamp: { device: "wall_switch" } })],
    ["without a device", lampWithSwitch("hall", { lamp: { device: undefined } })],
    ["in two rooms", lampWithSwitch("hall", { lamp: { area: "study" } })],
    ["without an area", lampWithSwitch()],
    ["that are connected", lampWithSwitch("hall"), { light_pairs: LIGHT_PAIRS }],
    ["that stay apart", lampWithSwitch("hall"), { light_pairs: { [switchId]: false } }],
    [
      "of which one is a group",
      lampWithSwitch("hall", { lamp: { attributes: { entity_id: ["light.x"] } } }),
    ],
    ["of which one is hidden", lampWithSwitch("hall"), { hide: [lampId] }],
  ])("are none %s", (_title, entities, config) => {
    expect(found(entities, config)).toEqual([]);
  });

  it("leave out groups, screens and what is connected already", () => {
    const group = {
      id: "light.all",
      area: "hall",
      platform: "group",
      device: "all",
      ...modes("brightness"),
    };
    const screen = [
      { id: "light.tablet", area: "hall", device: "tablet", ...modes("brightness") },
      { id: "media_player.tablet", area: "hall", device: "tablet" },
    ];
    expect(found([...lampWithSwitch("hall"), group, ...screen, ...browser("b")])).toEqual(expected);
    const settled = { light_pairs: { "light.shelf": false as const } };
    expect(found([...lampWithSwitch("hall"), shelf("hall", "onoff")], settled)).toEqual(expected);
  });
});
