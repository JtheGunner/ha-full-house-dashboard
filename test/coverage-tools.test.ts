import { describe, expect, it } from "vitest";
import { devicesOf } from "../scripts/coverage/devices";
import { blocksOf, readPython } from "../scripts/coverage/python-repr";

const entry = (id: string, name: string | undefined, more = ""): string => `
# name: test_all[lamp-${id}-entry]
  EntityRegistryEntrySnapshot({
    'capabilities': None,
    'device_id': <ANY>,
    'entity_category': None,
    'entity_id': '${id}',
    'has_entity_name': True,
    'original_device_class': None,
    'original_name': ${name ? `'${name}'` : "None"},
    'platform': 'invented',
    'supported_features': 0,
    'translation_key': None,
    ${more}
  })
# ---
# name: test_all[lamp-${id}-state]
  StateSnapshot({
    'attributes': ReadOnlyDict({
      'friendly_name': 'Arc lamp${name ? ` ${name}` : ""}',
    }),
    'entity_id': '${id}',
    'state': 'on',
  })
# ---`;

describe("the reader of snapshots", () => {
  it.each([
    ["dict({'a': 1, 'b': list([True, None]),})", { a: 1, b: [true, null] }],
    ["dict({'kind': <Platform.SENSOR: 'sensor'>})", { kind: "sensor" }],
    ["dict({'id': <ANY>, 'bits': <Feature: 5>})", { id: "<ANY>", bits: 5 }],
    [`dict({'text': "it's" ' here\\n', 'f': -1.5e-3})`, { text: "it's here\n", f: -0.0015 }],
    ["dict({'day': datetime.date(2026, 1, 2), 'set': set({'x',})})", expect.objectContaining({})],
    ["dict({'pair': tuple(1, 2,)})", expect.anything()],
    ["dict({'pair': tuple(list([1]),), 'none': dict({})})", { pair: [1], none: {} }],
    ["tuple(26.8, 34.9,)", [26.8, 34.9]],
  ])("reads %s", (text, value) => {
    expect(readPython(text).value).toEqual(value);
  });

  it("finds the blocks of a file", () => {
    const file = `# serializer version: 1\n# name: a\n  1\n# ---\n# name: b[x]\n  2\n# ---\n`;
    expect(blocksOf(file).map(({ name }) => name)).toEqual(["a", "b[x]"]);
  });
});

describe("the devices of snapshots", () => {
  it("puts entities with the same start of their names together", () => {
    const text = [
      entry("light.arc_lamp", undefined),
      entry("sensor.arc_lamp_power", "Power"),
      entry("switch.fan_heater_boost", "Boost"),
    ].join("\n");
    const { devices, statistics } = devicesOf("invented", [{ path: "a", text }], new Set());
    expect(statistics).toEqual({ blocks: 6, unread: 0, entities: 3 });
    expect(devices.map(({ entities }) => entities.map(({ id }) => id))).toEqual([
      ["light.arc_lamp", "sensor.arc_lamp_power"],
      ["switch.fan_heater_boost"],
    ]);
    expect(devices[0]).toMatchObject({ name: "Arc lamp", model: "lamp", isService: false });
  });
});
