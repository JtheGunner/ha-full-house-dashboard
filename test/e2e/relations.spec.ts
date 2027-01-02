import type { Page } from "@playwright/test";
import { t } from "../../src/core/i18n";
import { en } from "../../src/core/locales/en";
import { deviceOf } from "./support/devices";
import { expect, test } from "./support/fixtures";
import { inventHistory, type Row } from "./support/history";

/** A switch in the wall of the invented home, and the lamp that gets its power from it. */
const SWITCH = "light.entrance_ceiling";
const LAMP = "light.entrance_lamp";
const PLUG = "sensor.washer_plug_power";
const MINUTE = 60;
const HOUR = 60 * MINUTE;
const WEEK = 7 * 24 * HOUR;

/** From every beginning on, the values after so many seconds. */
const again = (every: number, program: [after: number, value: string][]): Row[] => {
  const start = Date.now() / 1000 - WEEK;
  return Array.from({ length: Math.floor(WEEK / every) }, (_, turn) =>
    program.map(([after, s]): Row => ({ s, lu: start + turn * every + after })),
  ).flat();
};

const PAST = {
  [SWITCH]: again(12 * HOUR, [
    [HOUR, "on"],
    [4 * HOUR, "off"],
  ]),
  [LAMP]: again(12 * HOUR, [
    [HOUR + 0.5, "on"],
    [4 * HOUR + 10 * MINUTE, "unavailable"],
  ]),
  [PLUG]: again(40 * HOUR, [
    [0, "1"],
    [5 * HOUR, "70"],
    [5 * HOUR + 10 * MINUTE, "2000"],
    [5 * HOUR + 30 * MINUTE, "70"],
    [5 * HOUR + 70 * MINUTE, "2000"],
    [5 * HOUR + 90 * MINUTE, "20"],
    [5 * HOUR + 110 * MINUTE, "1"],
  ]),
};

/** What the browser has found out and keeps. */
const foundIn = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const kept = JSON.parse(localStorage.getItem("full-house-relations") ?? "{}") as {
      relations?: { relation: string; a: string; b: string; shown: boolean }[];
    };
    return (kept.relations ?? [])
      .filter(({ shown }) => shown)
      .map(({ relation, a, b }) => `${relation} ${a} ${b}`);
  });

test("the past tells which switch feeds a lamp, and a question comes of it", async ({
  page,
  dashboard,
  homeAssistant,
}) => {
  // It begins some time after the home view and asks for one day after the other.
  test.setTimeout(120_000);
  const turn = (service: "turn_on" | "turn_off"): Promise<unknown> =>
    homeAssistant.call("call_service", {
      domain: "light",
      service,
      target: { entity_id: SWITCH },
    });
  // The lamp has no power meanwhile.
  await turn("turn_off");
  await inventHistory(page, PAST);
  await page.goto(`${dashboard}/home`);
  await expect
    .poll(() => foundIn(page), { timeout: 90_000 })
    .toEqual(expect.arrayContaining([`feeds ${SWITCH} ${LAMP}`, `machine ${PLUG} dishwasher`]));

  // While both are on, only the past knows that they belong together.
  await turn("turn_on");
  try {
    await page.goto(`${dashboard}/topic-found`);
    const name = `${en.connect}: ${t({}, "found_pair", { room: "Eingang" })}`;
    const connect = page.locator("fh-found-card").getByRole("button", { name, exact: true });
    await expect(connect).toBeVisible();
    await page.evaluate(() => localStorage.removeItem("full-house-relations"));
    await page.reload();
    await expect(page.locator("fh-found-card li.item").first()).toBeVisible();
    await expect(connect).toHaveCount(0);
  } finally {
    await turn("turn_off");
  }
});

test("a sensor whose room is open is asked about, and goes where the answer says", async ({
  page,
  dashboard,
  homeAssistant,
  press,
}) => {
  const SENSOR = "binary_sensor.entrance_motion";
  /** One entity in each of the rooms that are likely. */
  const LIKELY = [SWITCH, "light.kitchen_ceiling", "binary_sensor.living_radar_moving_target"];
  const device_id = await deviceOf(homeAssistant, SENSOR);
  const areaOf = async (): Promise<string | null> => {
    const devices = await homeAssistant.call<{ id: string; area_id: string | null }[]>(
      "config/device_registry/list",
    );
    return devices.find(({ id }) => id === device_id)!.area_id;
  };
  const setArea = (area_id: string | null): Promise<unknown> =>
    homeAssistant.call("config/device_registry/update", { device_id, area_id });
  const before = await areaOf();
  await setArea(null);
  try {
    await page.addInitScript(
      ([a, candidates]) => {
        const unclear = { relation: "same_room", a, b: candidates[0], confidence: 0.5 };
        const relations = [{ ...unclear, shown: false, candidates }];
        const kept = { relations, entities: [], calculatedAt: Date.now() - 1000, algorithm: 6 };
        localStorage.setItem("full-house-relations", JSON.stringify(kept));
      },
      [SENSOR, LIKELY] as const,
    );
    await page.goto(`${dashboard}/topic-found`);
    const line = page.locator("fh-found-card li.item", { hasText: en.found_room_asked });
    await expect(line).toBeVisible();
    const answers = line.locator(".choices").first().getByRole("button");
    await expect(answers).toHaveText(["Eingang", "Küche", "Wohnzimmer", en.other_room, en.no_room]);
    await answers.nth(3).scrollIntoViewIfNeeded();
    await press(answers.nth(3));
    const others = line.getByRole("group").getByRole("button");
    await expect(others.first()).toBeVisible();
    await expect(others.filter({ hasText: /^\s*(Eingang|Küche|Wohnzimmer)\s*$/ })).toHaveCount(0);
    // However many rooms there are, nothing is wider than the page.
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);

    expect(await areaOf()).toBeNull();
    await press(answers.nth(0));
    await expect.poll(areaOf).toBe(before);
    await expect(page.locator("fh-found-card")).toContainText(
      t({}, "found_room_stored", { room: "Eingang" }),
    );
  } finally {
    await setArea(before);
  }
});
