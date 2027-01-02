import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { find, findAll, mount, textOf, withState } from "../../test/mount";
import { bathroom, hoursAgo, NOW, RUNNING, WASHER, washer, type Says } from "../../test/washer";
import type { FullHousePopup } from "../popup/popup";
import type { HomeAssistant } from "../core/types";
import type { ApplianceCard } from "./appliance-card";

const card = (hass: HomeAssistant, dashboard?: object): Promise<ApplianceCard> =>
  mount<ApplianceCard>("fh-appliance-card", {
    hass,
    config: { type: "", entity: WASHER, dashboard },
  });
const says = async (what: Says): Promise<ApplianceCard> => card(bathroom(...washer(what)));
const bars = (element: Element): HTMLElement[] => findAll(element, '[role="progressbar"]');
/** The lines below the figure, also those that only keep their place. */
const labels = (element: Element): string[] => findAll(element, ".label").map(textOf);
const isOn = (element: Element): boolean => find(element, ".surface").classList.contains("on");

beforeEach(() => void vi.useFakeTimers({ now: NOW }));
afterEach(() => {
  vi.useRealTimers();
  document.querySelector("fh-popup")?.remove();
  document.body.replaceChildren();
});

describe("fh-appliance-card", () => {
  it("needs an entity", () => {
    const element = document.createElement("fh-appliance-card") as ApplianceCard;
    expect(() => element.setConfig({ type: "" } as never)).toThrow(/entity/);
  });

  it("shows name, time, program and progress", async () => {
    const element = await says(RUNNING);
    expect(textOf(find(element, ".name"))).toBe("Washing machine");
    expect(textOf(find(element, ".figure"))).toBe("42 min");
    expect(labels(element)).toEqual(["Easy care", "done at 20:02"]);
    const [bar] = bars(element);
    expect(bar!.getAttribute("aria-valuenow")).toBe("62");
    expect(bar!.getAttribute("aria-label")).toBe("Washing machine");
    expect(isOn(element)).toBe(true);
  });

  it("has no bar without a known progress, and keeps its place where there will be one", async () => {
    expect(bars(await says({ state: "running", time: "42" }))).toHaveLength(0);
    const unknown = await says({ ...RUNNING, progress: "unknown" });
    expect(bars(unknown)).toHaveLength(0);
    expect(findAll(unknown, ".progress")).toHaveLength(1);
  });

  it("is as wide as any device, in a section and in a list", async () => {
    const element = await says(RUNNING);
    expect(element.getGridOptions()).toEqual({ columns: 6, rows: "auto", min_columns: 6 });
    expect(getComputedStyle(element).gridColumn).not.toContain("-1");
  });

  it("keeps the place of every line, whatever the machine says", async () => {
    for (const state of ["off", "running", "paused", "delay_wait", "finished", "unavailable"])
      expect(labels(await says({ ...RUNNING, state })), state).toHaveLength(2);
    expect(labels(await says({ ...RUNNING, state: "off" }))).toEqual(["", ""]);
  });

  it("says in front of the program that it does not run right now", async () => {
    expect(labels(await says({ ...RUNNING, state: "paused" }))).toEqual(["Paused · Easy care", ""]);
  });

  it("writes words smaller than a time, because they are longer", async () => {
    const isWord = async (what: Says): Promise<boolean> =>
      find(await says(what), ".figure").classList.contains("word");
    expect(await isWord(RUNNING)).toBe(false);
    expect(await isWord({ ...RUNNING, time: undefined })).toBe(true);
    expect(await isWord({ ...RUNNING, state: "off" })).toBe(true);
    expect(await isWord({ ...RUNNING, state: "unavailable" })).toBe(true);
  });

  it("looks right for a machine that only has a state", async () => {
    const element = await card(bathroom(...washer({ state: "running" })), {
      type: "x",
      topics: { show: [WASHER] },
    });
    expect(textOf(find(element, ".figure"))).toBe("Running");
    expect(findAll(element, ".progress")).toHaveLength(0);
  });

  it("opens the popup of the sensor for its state", async () => {
    find(await says(RUNNING), "button").click();
    const popup = document.querySelector<FullHousePopup>("fh-popup")!;
    expect(popup.stack).toEqual([{ entityId: WASHER }]);
  });

  it("counts down without a new state, and stops when it is gone", async () => {
    const element = await card(
      bathroom(
        ...washer({ state: "running" }),
        // The end as a point in time; the test of the popup has a duration.
        {
          id: "sensor.washer_end",
          device: "washer",
          key: "finish_time",
          state: "2026-12-29T19:02:00Z",
          attributes: { device_class: "timestamp" },
        },
      ),
    );
    expect(textOf(find(element, ".figure"))).toBe("42 min");
    vi.advanceTimersByTime(60_000);
    await element.updateComplete;
    expect(textOf(find(element, ".figure"))).toBe("41 min");
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stands out while it runs or needs the user, and steps back otherwise", async () => {
    expect(isOn(await says({ ...RUNNING, state: "paused" }))).toBe(true);
    expect(isOn(await says({ ...RUNNING, state: "finished", changed: hoursAgo(1) }))).toBe(true);
    expect(isOn(await says({ ...RUNNING, state: "finished", changed: hoursAgo(13) }))).toBe(false);
    expect(isOn(await says({ ...RUNNING, state: "off" }))).toBe(false);
    const gone = await says({ ...RUNNING, state: "unavailable" });
    expect(find(gone, ".surface").classList.contains("missing")).toBe(true);
    expect(textOf(find(gone, ".figure"))).toBe("Not reachable");
  });

  it("warns when the machine has stopped", async () => {
    const color = async (state: string): Promise<string> =>
      find(await says({ ...RUNNING, state }), ".surface").style.getPropertyValue("--fh-icon-on");
    expect(await color("interrupted")).toBe("#be4a32");
    expect(await color("running")).not.toBe("#be4a32");
  });

  it("shows nothing for a machine that the user left out, or that is gone", async () => {
    const hass = bathroom(...washer(RUNNING));
    const leftOut = await card(hass, { type: "x", topics: { leave_out: [WASHER] } });
    expect(findAll(leftOut, ".surface")).toHaveLength(0);
    expect(findAll(await card(bathroom()), ".surface")).toHaveLength(0);
  });

  it("draws again only when something about the machine changes", async () => {
    const hass = bathroom(...washer(RUNNING));
    const element = await card(hass);
    const render = vi.spyOn(element as unknown as { render(): unknown }, "render");
    element.hass = withState(hass, "light.bath", "on");
    await element.updateComplete;
    expect(render).not.toHaveBeenCalled();
    element.hass = withState(hass, "sensor.washer_cycle_progress", "63");
    await element.updateComplete;
    expect(bars(element)[0]!.getAttribute("aria-valuenow")).toBe("63");
  });
});
