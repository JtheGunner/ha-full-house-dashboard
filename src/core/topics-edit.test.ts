import { describe, expect, it } from "vitest";
import type { FullHouseConfig, TopicsConfig } from "./config";
import {
  assignHelper,
  bringBack,
  chooseField,
  choosePresence,
  chooseSource,
  leaveOutThing,
  makeSwitchable,
  nameStart,
  nameTopic,
  showThing,
} from "./topics-edit";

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

describe("the source of a person", () => {
  const [ada, ben, helper] = ["person.ada", "person.ben", "binary_sensor.home"];

  it("is chosen and taken back without another trace", () => {
    const chosen = choosePresence(config(), ada, helper);
    expect(chosen).toEqual(config({ presence: { [ada]: helper } }));
    expect(choosePresence(chosen, ada)).toEqual({ type, title: "Kept" });
    const both = choosePresence(chosen, ben, ben);
    expect(choosePresence(both, ada)).toEqual(config({ presence: { [ben]: ben } }));
  });

  it("is a helper for one person at most", () => {
    const forAda = assignHelper(config({ leave_out: [helper] }), helper, ada);
    expect(forAda).toEqual(config({ presence: { [ada]: helper } }));
    expect(assignHelper(forAda, helper, ben)).toEqual(config({ presence: { [ben]: helper } }));
    expect(assignHelper(forAda, helper)).toEqual(config({ leave_out: [helper] }));
  });
});

describe("a choice for what was found", () => {
  it("is stored for a field and taken back without a trace", () => {
    const chosen = chooseField(config(), "health", "leave_out");
    expect(chosen).toEqual(config({ fields: { health: "leave_out" } }));
    expect(chooseField(chosen, "health")).toEqual(config());
    expect(chooseField(chosen, "health", "show")).toEqual(config({ fields: { health: "show" } }));
  });

  it("is stored for a source beside others", () => {
    const both = chooseSource(config({ sources: { a: "energy" } }), "b", "leave_out");
    expect(both).toEqual(config({ sources: { a: "energy", b: "leave_out" } }));
    expect(chooseSource(both, "a")).toEqual(config({ sources: { b: "leave_out" } }));
  });

  it("takes any text for the name of a source", () => {
    const before = config();
    expect(chooseSource(before, "constructor")).toBe(before);
    const chosen = chooseSource(before, "constructor", "media");
    expect(Object.entries(chosen.topics!.sources!)).toEqual([["constructor", "media"]]);
  });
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
    (now: FullHouseConfig) => choosePresence(now, "person.ada", ID),
    (now: FullHouseConfig) => assignHelper(now, ID, "person.ada"),
    (now: FullHouseConfig) => chooseField(now, "energy", "show"),
    (now: FullHouseConfig) => chooseSource(now, "github", "leave_out"),
    (now: FullHouseConfig) => assignHelper(now, ID),
  ]) {
    const once = change(before);
    expect(JSON.stringify(change(once))).toBe(JSON.stringify(once));
  }
  expect(before).toEqual(config({ show: ["a.b"] }));
});

describe("naming a page", () => {
  it("stores the name as typed, and removes it when it is blank", () => {
    const one = nameTopic(config(), "household", "Chores ");
    expect(one).toEqual(config({ names: { household: "Chores " } }));
    const two = nameTopic(one, "development", "Work");
    expect(two).toEqual(config({ names: { household: "Chores ", development: "Work" } }));
    expect(nameTopic(two, "household", "")).toEqual(config({ names: { development: "Work" } }));
    expect(nameTopic(one, "household", "  ")).toEqual(config());
  });

  it("keeps the other choices of the topics", () => {
    const named = nameTopic(config({ hide: ["security"] }), "today", "Agenda");
    expect(nameTopic(named, "today", "")).toEqual(config({ hide: ["security"] }));
  });

  it("names Start in the bar, and keeps the rest of the bar", () => {
    const ordered: FullHouseConfig = { ...config(), bar: { order: ["topic-today"] } };
    const named = nameStart(ordered, "Base ");
    expect(named).toEqual({ ...config(), bar: { order: ["topic-today"], home: "Base " } });
    expect(nameStart(named, " ")).toEqual(ordered);
    expect(nameStart(nameStart(config(), "Base"), "")).toEqual(config());
  });
});
