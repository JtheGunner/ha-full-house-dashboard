import { describe, expect, it } from "vitest";
import type { FixtureEntity } from "../../../test/fixture";
import { itemsOf, topicHass } from "../../../test/topics";
import type { Rated } from "../discovery/rating";
import type { HomeAssistant } from "../types";
import { machineOf, needsUser, type MachineView } from "./machine";

const NOW = new Date("2026-12-29T18:20:00Z"); // 19:20 in Zurich
const hoursAgo = (hours: number): string =>
  new Date(NOW.getTime() - hours * 3_600_000).toISOString();

const OPTIONS = ["off", "running", "paused", "delay_wait", "finished", "error", "clean", "service"];

const washer = (state: string, rest?: Partial<FixtureEntity>): FixtureEntity => ({
  id: "sensor.washer",
  device: "washer",
  key: "state",
  state,
  attributes: { device_class: "enum", options: OPTIONS },
  ...rest,
});
const part = (
  key: string,
  state: string,
  attributes: Record<string, unknown> = {},
): FixtureEntity => ({
  id: `sensor.washer_${key}`,
  device: "washer",
  key,
  state,
  attributes,
});
const duration = (state: string, unit = "min"): FixtureEntity =>
  part("remaining_time", state, { device_class: "duration", unit_of_measurement: unit });
const end = (state: string): FixtureEntity =>
  part("finish_time", state, { device_class: "timestamp" });
const progress = (state: string): FixtureEntity =>
  part("progress", state, { unit_of_measurement: "%" });
const program = part("program", "easy_care");
const phase = (state: string): FixtureEntity => part("program_phase", state);

function found(entities: FixtureEntity[], language?: string): [HomeAssistant, Rated] {
  const hass = topicHass(entities, {}, language);
  const item = itemsOf(hass, { show: ["sensor.washer"] }).find(
    ({ ability }) => ability === "program",
  );
  return [hass, item!];
}
const view = (entities: FixtureEntity[], language?: string): MachineView =>
  machineOf(...found(entities, language), NOW);
const needs = (entities: FixtureEntity[]): boolean => needsUser(...found(entities), NOW);

describe("a machine without fixed words", () => {
  const runs = (state: string): FixtureEntity => ({
    id: "binary_sensor.washer",
    device: "washer",
    key: "running",
    state,
    attributes: { device_class: "running" },
  });
  const stateOf = (entities: FixtureEntity[]): MachineView["state"] => {
    const hass = topicHass(entities);
    return machineOf(
      hass,
      itemsOf(hass).find(({ ability }) => ability === "program")!,
      NOW,
    ).state;
  };

  it.each([
    ["on", "running"],
    ["off", "off"],
    ["unavailable", "unreachable"],
  ])("runs as its sensor says: %s", (state, expected) =>
    expect(stateOf([runs(state), duration("42")])).toBe(expected),
  );

  it("trusts a word it knows, and else the sensor that says whether it runs", () => {
    const told = (word: string): FixtureEntity[] => [
      { ...part("state", word), id: "sensor.washer" },
      duration("42"),
      runs("on"),
    ];
    expect(stateOf(told("paused"))).toBe("paused");
    expect(stateOf(told("Gentle tumble"))).toBe("running");
  });
});

describe("a machine that tells only its time", () => {
  const door: FixtureEntity = {
    id: "binary_sensor.washer_door",
    device: "washer",
    attributes: { device_class: "door" },
  };
  const viewOf = (time: FixtureEntity): MachineView => {
    const hass = topicHass([time, door]);
    return machineOf(
      hass,
      itemsOf(hass).find(({ ability }) => ability === "program")!,
      NOW,
    );
  };

  it.each<[FixtureEntity, MachineView["state"], string]>([
    [duration("42"), "running", "42 min"],
    [duration("0"), "off", "Off"],
    [duration("unknown"), "off", "Off"],
    [duration("unavailable"), "unreachable", "Not reachable"],
    [end("2026-12-29T19:02:00+00:00"), "running", "42 min"],
    [end("2026-12-29T18:02:00+00:00"), "off", "Off"],
  ])("says of %o that it is %s", (time, state, figure) =>
    expect(viewOf(time)).toMatchObject({ state, figure }),
  );
});

describe("the remaining time of a machine", () => {
  it.each([
    ["42", "min", "42 min"],
    ["80", "min", "1:20 h"],
    ["59.6", "min", "1:00 h"],
    ["0.7", "h", "42 min"],
    ["2520", "s", "42 min"],
    ["0.2", "min", "1 min"],
  ])("%s %s is %s", (state, unit, figure) => {
    expect(view([washer("running"), duration(state, unit)]).figure).toBe(figure);
  });

  it("is the same from a point in time", () => {
    expect(view([washer("running"), end("2026-12-29T19:02:00+00:00")])).toEqual(
      view([washer("running"), duration("42")]),
    );
  });

  it("goes down between two reports, but not while it is paused or waits", () => {
    const reported = (state: string, minutesAgo: number, startedAgo: number): MachineView =>
      view([
        washer(state, { changed: hoursAgo(startedAgo / 60) }),
        { ...duration("42"), changed: hoursAgo(minutesAgo / 60) },
      ]);
    expect(reported("running", 5, 60)).toMatchObject({ figure: "37 min", doneAt: "19:57" });
    // The time may have been there before the machine was started.
    expect(reported("running", 600, 2).figure).toBe("40 min");
    expect(reported("running", 60, 60).figure).toBe("Running");
    expect(reported("paused", 5, 5).figure).toBe("42 min");
    expect(reported("delay_wait", 60, 60).figure).toBe("42 min");
  });

  it("counts from the last change of the machine, also between two words for running", () => {
    const at = (minutesAgo: number): string => hoursAgo(minutesAgo / 60);
    const washing = (changed: string): FixtureEntity => ({
      ...washer("cycle_washing", { changed }),
      attributes: {
        device_class: "enum",
        options: [...OPTIONS, "cycle_washing", "cycle_spinning"],
      },
    });
    const time = { ...duration("42"), changed: at(10) };
    expect(view([washing(at(60)), time]).figure).toBe("32 min");
    // Longer than before until the machine reports its time again.
    expect(view([{ ...washing(at(2)), state: "cycle_spinning" }, time]).figure).toBe("40 min");
  });

  it("takes the point in time while the duration is unknown", () => {
    const entities = [washer("running"), duration("unknown"), end("2026-12-29T19:02:00Z")];
    expect(view(entities).figure).toBe("42 min");
  });

  it.each([
    ["an end in the past", end("2026-12-29T18:00:00Z")],
    ["no time left", duration("0")],
    ["an unknown time", duration("unknown")],
    ["an unavailable time", end("unavailable")],
    ["an empty time", duration("")],
    ["a unit nobody knows", duration("42", "moons")],
  ])("gives way to the phase with %s", (_, time) => {
    expect(view([washer("running"), time, phase("rinse")]).figure).toBe("Rinsing");
    expect(view([washer("running"), time]).figure).toBe("Running");
  });

  it("does not take a word for no phase as one", () => {
    for (const state of ["none", "not_running", "finish", "unknown"])
      expect(view([washer("running"), duration("0"), phase(state)]).figure).toBe("Running");
  });
});

describe("a machine", () => {
  it("says its program and when it is done, in the time zone of Home Assistant", () => {
    const entities = [washer("running"), duration("42"), program, progress("62")];
    expect(view(entities)).toEqual({
      entity: "sensor.washer",
      name: "sensor.washer",
      icon: "mdi:progress-clock",
      state: "running",
      figure: "42 min",
      isTime: true,
      detail: "Easy care",
      progress: 62,
      program: "Easy care",
      doneAt: "20:02",
    });
  });

  it("follows the language when the user has not chosen how to write times", () => {
    const [hass, item] = found([washer("running"), duration("42")]);
    const doneAt = (locale: HomeAssistant["locale"]): string =>
      machineOf({ ...hass, locale }, item, NOW).doneAt!.replace(/\s/g, " ");
    expect(doneAt({ language: "de" })).toBe("20:02");
    expect(doneAt({ language: "en" })).toBe("8:02 PM");
    expect(doneAt({ language: "en-GB", time_format: "12" })).toMatch(/^0?8:02 pm$/i);
  });

  it("has the name of its device, not of the sensor", () => {
    const attributes = { friendly_name: "Washer State", device_class: "enum", options: OPTIONS };
    expect(view([washer("off", { deviceName: "Washer", attributes })]).name).toBe("Washer");
  });

  it("works with its state alone", () => {
    expect(view([washer("running")])).toMatchObject({ figure: "Running", detail: "" });
    expect(view([washer("running")]).progress).toBeUndefined();
  });

  it("says that it is paused, and not when it is done", () => {
    expect(view([washer("paused"), duration("42"), program])).toMatchObject({
      state: "paused",
      figure: "42 min",
      detail: "Paused · Easy care",
      doneAt: undefined,
    });
  });

  it("says that it starts later", () => {
    expect(view([washer("delay_wait"), duration("42"), program])).toMatchObject({
      state: "waiting",
      figure: "42 min",
      detail: "Starts later · Easy care",
    });
    // The end is known only from a point in time: a duration does not say when it starts.
    const both = view([washer("delay_wait"), duration("42"), end("2026-12-29T21:00:00Z")]);
    expect(both).toMatchObject({ figure: "42 min", detail: "Starts later", doneAt: "22:00" });
    expect(view([washer("delay_wait"), end("2026-12-29T19:02:00Z")]).doneAt).toBe("20:02");
  });

  it("does not claim to run, nor say the same twice, without a time", () => {
    expect(view([washer("paused"), program])).toMatchObject({
      figure: "Paused",
      detail: "Easy care",
    });
    expect(view([washer("delay_wait"), phase("rinse")])).toMatchObject({
      figure: "Starts later",
      detail: "",
    });
    expect(view([washer("paused"), phase("rinse")])).toMatchObject({
      figure: "Rinsing",
      detail: "Paused",
    });
  });

  it.each([
    ["finished", "finished", "Finished", "Easy care"],
    ["clean", "finished", "Finished", "Easy care"],
    ["error", "stopped", "Stopped", "Easy care"],
    ["off", "off", "Off", ""],
    ["service", "off", "Off", ""],
    ["unavailable", "unreachable", "Not reachable", ""],
    ["unknown", "unreachable", "Not reachable", ""],
  ])("in the state %s is %s", (word, state, figure, detail) => {
    const entities = [washer(word), duration("42"), program, progress("62")];
    expect(view(entities)).toMatchObject({ state, figure, detail });
    expect(view(entities).progress).toBeUndefined();
  });

  it("knows no progress from an unknown value, and none beyond the end", () => {
    for (const state of ["unknown", "unavailable", ""])
      expect(view([washer("running"), progress(state)]).progress).toBeUndefined();
    expect(view([washer("running"), progress("104")]).progress).toBe(100);
  });

  it("says the phase also beside a time", () => {
    const entities = [washer("running"), duration("42"), phase("rinse")];
    expect(view(entities)).toMatchObject({ figure: "42 min", phase: "Rinsing" });
    expect(view([washer("delay_wait"), phase("rinse")]).phase).toBeUndefined();
  });

  it("does not show an unknown program", () => {
    for (const state of ["unknown", "unavailable", "no_program", "off"])
      expect(view([washer("running"), { ...program, state }]).detail).toBe("");
  });
});

describe("needsUser", () => {
  it.each([
    ["finished", 11, true],
    ["finished", 13, false],
    ["error", 11, true],
    ["error", 13, false],
    ["clean", 100, true],
    ["running", 1, false],
    ["paused", 1, false],
    ["off", 1, false],
    ["unavailable", 1, false],
  ])("%s for %i hours: %s", (state, hours, expected) => {
    expect(needs([washer(state, { changed: hoursAgo(hours) })])).toBe(expected);
  });

  it("reminds when the time of the change is missing", () => {
    expect(needs([washer("finished")])).toBe(true);
  });
});
