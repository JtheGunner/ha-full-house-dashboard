import { describe, expect, it } from "vitest";
import type { FullHouseConfig, TopicsConfig } from "./config";
import { bringBack, leaveOutThing, makeSwitchable, showThing } from "./topics-edit";

const type = "custom:full-house";
const ID = "sensor.filter";
const config = (topics?: TopicsConfig): FullHouseConfig => ({
  type,
  title: "Kept",
  ...(topics && { topics }),
});

describe("showing something", () => {
  it("no longer leaves it out", () => {
    expect(showThing(config({ leave_out: [ID, "todo.work"] }), ID)).toEqual(
      config({ leave_out: ["todo.work"], show: [ID] }),
    );
  });

  it("says how to read a level, and changes that", () => {
    const used = showThing(config(), ID, "used");
    expect(used).toEqual(config({ show: [ID], used: [ID] }));
    expect(showThing(used, ID, "left")).toEqual(config({ show: [ID] }));
    expect(showThing(used, ID)).toEqual(used);
  });
});

describe("leaving something out", () => {
  it("no longer shows it", () => {
    expect(leaveOutThing(config({ show: [ID], hide: ["security"] }), ID)).toEqual(
      config({ hide: ["security"], leave_out: [ID] }),
    );
  });

  it("can be taken back without another trace", () => {
    expect(bringBack(leaveOutThing(config(), ID), ID)).toEqual(config());
  });
});

it("gives a socket its switch and takes it again", () => {
  const given = makeSwitchable(config(), "switch.coffee", true);
  expect(given).toEqual(config({ switchable: ["switch.coffee"] }));
  expect(makeSwitchable(given, "switch.coffee", false)).toEqual(config());
});

it("knows both spellings, and keeps the one that is there", () => {
  const written = config({ show: [{ entity: ID }] });
  expect(showThing(written, ID)).toEqual(written);
  expect(leaveOutThing(written, ID)).toEqual(config({ leave_out: [ID] }));
});

it("changes nothing the second time, not even the order, and never its input", () => {
  const before = Object.freeze(config(Object.freeze({ show: Object.freeze(["a.b"]) as string[] })));
  for (const change of [
    (now: FullHouseConfig) => showThing(now, ID, "used"),
    (now: FullHouseConfig) => leaveOutThing(now, ID),
    (now: FullHouseConfig) => makeSwitchable(now, ID, true),
  ]) {
    const once = change(before);
    expect(JSON.stringify(change(once))).toBe(JSON.stringify(once));
  }
  expect(before).toEqual(config({ show: ["a.b"] }));
});
