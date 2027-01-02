import { describe, expect, it } from "vitest";
import { APPLIANCES, UNKNOWN_WORDS } from "../../../test/homes/appliances";
import { levelMeaning, machineState, namesWork, programState, timeMeaning } from "./words";

describe("programState", () => {
  it.each([
    ["running", "running"],
    ["run", "running"],
    ["in_use", "running"],
    ["running_maincycle", "running"],
    ["pause", "paused"],
    ["actionrequired", "paused"],
    ["rinse_hold", "paused"],
    ["delayedstart", "waiting"],
    ["waiting_to_start", "waiting"],
    ["finish", "finished"],
    ["program_ended", "finished"],
    ["clean", "finished"],
    ["failure", "stopped"],
    ["force_stopped", "stopped"],
    ["idle", "off"],
    ["ready", "off"],
    ["Delayed start", "waiting"],
    ["pre-heating", "running"],
    ["cooking_end", "finished"],
    ["wash_cycle_complete", "finished"],
    ["print_idle", "off"],
  ])("%s means %s", (word, meaning) => expect(programState(word)).toBe(meaning));

  it("does not guess", () => expect(programState("superheating")).toBeUndefined());

  it.each([
    ["tumbling", "running"],
    ["self_clean_dehydrating", "running"],
    ["charging", undefined],
    ["cable_missing", undefined],
    ["paused", "paused"],
  ])("means %s of a machine as %s", (word, meaning) => expect(machineState(word)).toBe(meaning));

  it("tells a work from a device that is only on", () =>
    expect(
      ["washing", "tumbling", "running", "heating", "charging", "off"].filter(namesWork),
    ).toEqual(["washing", "tumbling"]));

  it("takes the resting state of a machine for off, so that it does not call for the user", () =>
    expect(programState("stop")).toBe("off"));

  it.each(APPLIANCES)("knows the words of $maker, $key", ({ options }) => {
    const unknown = options.filter((word) => programState(word) === undefined);
    expect(unknown.filter((word) => !UNKNOWN_WORDS.includes(word))).toEqual([]);
  });

  it("lists as unknown only what is unknown and in use", () => {
    const used = new Set(APPLIANCES.flatMap(({ options }) => options));
    expect(UNKNOWN_WORDS.filter((word) => programState(word) || !used.has(word))).toEqual([]);
  });
});

describe("timeMeaning", () => {
  it.each([
    ["remaining_time", "remaining"],
    ["time_remaining", "remaining"],
    ["finish", "end"],
    ["program_finish_time", "end"],
    ["completion_time", "end"],
    ["end_time", "end"],
    ["uptime", undefined],
    ["last_cycle_start", undefined],
    ["last_backup_end", undefined],
    ["total_duration", undefined],
  ])("the key %s is about %s", (key, meaning) => expect(timeMeaning(key)).toBe(meaning));

  it.each(APPLIANCES)("knows the time of $maker, $key", ({ time }) =>
    expect(timeMeaning(time.key)).toBeDefined(),
  );
});

describe("levelMeaning", () => {
  it.each([
    ["filter_left", "%", "left"],
    ["main_brush_time_left", "h", "left"],
    ["marker", "%", "left"],
    ["filter_life", "%", "left"],
    ["filter_life", "h", "unclear"], // Roborock counts up here
    ["filter_hours_used", "h", "used"],
    ["filter", "%", "unclear"],
    ["mop_left", "%", "left"],
    ["roller", "%", "unclear"],
    ["mop_drying_remaining_time", "min", undefined], // The station is busy, nothing wears out
    ["battery", "%", undefined],
    ["black_level", "%", "left"],
    ["salt_level", "%", "left"],
    ["food_level", "%", "left"],
    ["waste_box", "%", "used"],
    ["hot_water_tank_level", "%", undefined],
    ["rain_tank", "%", undefined],
    ["drum_remaining_pages", "p", undefined],
  ])("the key %s in %s says %s", (key, unit, meaning) =>
    expect(levelMeaning(key, unit)).toBe(meaning),
  );
});
