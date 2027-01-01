import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "lit";
import { fixtureHass } from "../../../test/fixture";
import { find, findAll, mount, recordCalls, textOf, withState } from "../../../test/mount";
import { bathroom, NOW, RUNNING, WASHER, washer, type Says } from "../../../test/washer";
import type { FullHouseConfig } from "../../core/config";
import type { HomeAssistant } from "../../core/types";
import type { ApplianceControls } from "./appliance-controls";
import { controlsFor } from "./index";

const controls = (hass: HomeAssistant, dashboard?: FullHouseConfig): Promise<ApplianceControls> =>
  mount<ApplianceControls>("fh-appliance-controls", { hass, entity: WASHER, dashboard });
const says = (what: Says): Promise<ApplianceControls> => controls(bathroom(...washer(what)));
const labels = (element: Element): string[] => findAll(element, "button").map(textOf);
const rows = (element: Element): string[][] =>
  findAll(element, ".row .caption").map((row) => [...row.children].map(textOf));
const update = async (element: ApplianceControls, hass: HomeAssistant): Promise<void> => {
  element.hass = hass;
  await element.updateComplete;
};

const BUTTONS = { pause: "unknown", resume: "unavailable", unload: "unavailable" };

beforeEach(() => void vi.useFakeTimers({ now: NOW }));
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe("fh-appliance-controls", () => {
  it("shows time, bar, program, phase and end", async () => {
    const element = await says(RUNNING);
    expect(textOf(find(element, ".figure"))).toBe("42 min");
    expect(find(element, '[role="progressbar"]').getAttribute("aria-valuenow")).toBe("62");
    expect(rows(element)).toEqual([
      ["Program", "Easy care"],
      ["Phase", "Rinsing"],
      ["Done at", "20:02"],
    ]);
  });

  it("does not say the phase twice when it never knows a time", async () => {
    const element = await says({ ...RUNNING, time: undefined, program: undefined });
    expect(textOf(find(element, ".figure"))).toBe("Rinsing");
    expect(rows(element)).toEqual([]);
  });

  it("looks right for a machine that only has a state", async () => {
    const dashboard = { type: "x", topics: { show: [WASHER] } };
    const element = await controls(bathroom(...washer({ state: "running" })), dashboard);
    expect(textOf(find(element, ".panel"))).toBe("Running");
    expect(find(element, ".panel").children).toHaveLength(1);
  });

  it("pauses while it runs", async () => {
    const hass = bathroom(...washer({ ...RUNNING, ...BUTTONS, resume: "unknown" }));
    const calls = recordCalls(hass);
    const element = await controls(hass);
    expect(labels(element)).toEqual(["Pause"]);
    find(element, "button").click();
    expect(calls).toEqual([
      { domain: "button", service: "press", data: { entity_id: "button.washer_pause_cycle" } },
    ]);
  });

  it("resumes while it is paused", async () => {
    const paused = { ...RUNNING, ...BUTTONS, state: "paused", resume: "unknown" };
    const hass = bathroom(...washer(paused));
    const calls = recordCalls(hass);
    const element = await controls(hass);
    expect(labels(element)).toEqual(["Resume"]);
    find(element, "button").click();
    expect(calls).toEqual([
      { domain: "button", service: "press", data: { entity_id: "button.washer_resume_cycle" } },
    ]);
  });

  it("offers Unloaded only while the machine does", async () => {
    const hass = bathroom(...washer({ ...RUNNING, ...BUTTONS, state: "clean", unload: "unknown" }));
    const calls = recordCalls(hass);
    const element = await controls(hass);
    expect(labels(element)).toEqual(["Unloaded"]);
    find(element, "button").click();
    expect(calls).toEqual([
      { domain: "button", service: "press", data: { entity_id: "button.washer_mark_unloaded" } },
    ]);
    expect(labels(await says({ ...RUNNING, ...BUTTONS, state: "finished" }))).toEqual([]);
  });

  it("leaves out a button that is not available, and its place when the machine has none", async () => {
    const element = await says({ ...RUNNING, ...BUTTONS, pause: "unavailable" });
    expect(labels(element)).toEqual([]);
    expect(findAll(element, ".actions")).toHaveLength(1);
    expect(findAll(await says(RUNNING), ".actions")).toHaveLength(0);
  });

  it("names the maintenance that is due", async () => {
    const element = await says({ ...RUNNING, due: ["Clean the drum", "Descale"] });
    expect(textOf(find(element, ".maintenance"))).toBe("Maintenance due Clean the drum · Descale");
    expect(findAll(await says({ ...RUNNING, due: [] }), ".maintenance")).toHaveLength(0);
  });

  it("says that maintenance is due when the tasks have no names", async () => {
    const hass = bathroom(...washer({ ...RUNNING, due: ["Descale"] }));
    const nameless = withState(hass, "binary_sensor.washer_maintenance_due", "on", {
      due_tasks: [null, { id: "x" }, 3],
    });
    expect(textOf(find(await controls(nameless), ".maintenance"))).toBe("Maintenance due");
  });

  it.each(["paused", "delay_wait", "off", "finished", "unavailable"])(
    "keeps the place of its buttons when it was opened while %s",
    async (state) => {
      const hass = bathroom(...washer({ ...RUNNING, ...BUTTONS, state, resume: "unknown" }));
      const element = await controls(hass);
      const parts = (): string[] =>
        [...find(element, ".panel").children].map(({ className, firstElementChild }) =>
          className === "row" ? textOf(firstElementChild!.firstElementChild!) : className,
        );
      const before = parts().map((name) => name.replace(" unknown", ""));
      expect(before).toEqual(["time", "progress", "Program", "Phase", "Done at", "actions"]);
      if (state === "paused") find(element, "button").click();
      await update(element, withState(hass, WASHER, "running"));
      expect(parts()).toEqual(before);
    },
  );

  it("has no end while it is paused, and no bar when it is finished", async () => {
    const element = await says({ ...RUNNING, state: "paused" });
    expect(rows(element)[2]).toEqual(["Done at", "–"]);
    const finished = await says({ ...RUNNING, state: "finished" });
    expect(findAll(finished, '[role="progressbar"]')).toHaveLength(0);
  });

  it("counts down without a new state, and stops when it is closed", async () => {
    const element = await says({ ...RUNNING, changed: NOW.toISOString() });
    expect(textOf(find(element, ".figure"))).toBe("42 min");
    vi.advanceTimersByTime(60_000);
    await element.updateComplete;
    expect(textOf(find(element, ".figure"))).toBe("41 min");
    element.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("says that the machine cannot be reached", async () => {
    const element = await says({ ...RUNNING, state: "unavailable" });
    expect(element.hidden).toBe(false);
    expect(textOf(find(element, ".time"))).toBe("Not reachable");
  });

  it("shows nothing for what is no machine", async () => {
    const dashboard = { type: "x", topics: { leave_out: [WASHER] } };
    const element = await controls(bathroom(...washer(RUNNING)), dashboard);
    expect(element.hidden).toBe(true);
  });
});

describe("the controls of a sensor that says whether something runs", () => {
  const shows = (id: string, ...others: string[]): boolean => {
    const entities = [id, ...others].map((entity) => ({
      id: entity,
      device: "device",
      key: entity.split(".")[1]!,
      attributes: { device_class: entity.startsWith("sensor.") ? "duration" : "running" },
    }));
    const box = document.createElement("div");
    render(controlsFor(fixtureHass({}, entities), id, { type: "x" }), box);
    return box.querySelector("fh-appliance-controls") !== null;
  };

  it("are those of a machine only where it is one", () => {
    expect(shows("binary_sensor.running", "sensor.remaining_time")).toBe(true);
    expect(shows("binary_sensor.running")).toBe(false);
  });
});
