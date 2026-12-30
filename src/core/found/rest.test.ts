import { describe, expect, it } from "vitest";
import { fixtureHass } from "../../../test/fixture";
import { page, pageOf } from "../../../test/found";
import { largeHome } from "../../../test/homes/large-home";
import type { HomeAssistant } from "../types";
import { restOf } from "./rest";

describe("the rest", () => {
  const restText = (hass: HomeAssistant): string => restOf(hass, pageOf(hass).discovery)!.title;

  it("is only counted, with the number of integrations", () => {
    expect(restText(largeHome())).toBe("1502 further values of 3 integrations and 56 without one");
    expect(restText(fixtureHass({}, [{ id: "sensor.a", platform: "hue" }]))).toBe(
      "1 further value of 1 integration",
    );
    expect(restText(fixtureHass({}, [{ id: "sensor.a" }]))).toBe("1 further value");
    expect(restOf(fixtureHass({}, []), page([]).discovery)).toBeUndefined();
  });

  it("names the integrations as Home Assistant does, if it does", () => {
    const hass = fixtureHass({}, [
      { id: "sensor.a", platform: "hue" },
      { id: "sensor.b", platform: "own" },
      { id: "sensor.c" },
    ]);
    hass.localize = (key) => (key === "component.hue.title" ? "Philips Hue" : "");
    expect(restOf(hass, pageOf(hass).discovery)!.sources).toEqual([
      { name: "Philips Hue", count: 1 },
      { name: "own", count: 1 },
      { name: "Without an integration", count: 1 },
    ]);
  });
});
