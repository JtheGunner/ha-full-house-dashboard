import { readFileSync } from "node:fs";
import type { TestDevice } from "./devices.ts";
import type { DeviceReport } from "./place.ts";

/** Numbers of one report: `node scripts/coverage/summary.ts <devices.json> <report.json>`. */
const read = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

const domainOf = (id: string): string => id.split(".")[0]!;
/** Kinds that one operates, so that a popup without controls lacks something. */
const OPERATED = new Set(
  "light climate cover media_player vacuum lawn_mower fan humidifier lock alarm_control_panel water_heater valve siren switch button number select text time date datetime remote scene".split(
    " ",
  ),
);

/** What one sees without opening the popup of something else. */
export const isPlaced = (places: string[] | undefined): boolean =>
  places?.some((place) => !/^(battery|candidate|field:.*:(open|left_out))$/.test(place)) ?? false;

export function summaryOf(devices: TestDevice[], reports: DeviceReport[]): object {
  const byId = new Map(reports.map((report) => [report.id, report]));
  const invisible = new Map<string, number>();
  const sum = { devices: 0, services: 0, withoutPlace: 0, main: 0, mainPlaced: 0, errors: 0 };
  const popups = { all: 0, withoutControls: 0, operatedWithoutControls: 0, calls: 0 };
  const lacking = new Map<string, number>();
  const blind = new Map<string, number>();
  for (const device of devices) {
    const report = byId.get(device.id)!;
    if (report.error) sum.errors++;
    if (device.isService) {
      sum.services++;
      continue;
    }
    const main = device.entities.filter(({ category, disabled }) => !category && !disabled);
    sum.devices++;
    sum.main += main.length;
    const placed = main.filter(({ id }) => isPlaced(report.places[id]));
    sum.mainPlaced += placed.length;
    if (!device.entities.some(({ id }) => isPlaced(report.places[id]))) {
      sum.withoutPlace++;
      for (const domain of new Set(main.map(({ id }) => domainOf(id))))
        blind.set(domain, (blind.get(domain) ?? 0) + 1);
    }
    for (const { id } of main)
      if (!report.places[id]) invisible.set(domainOf(id), (invisible.get(domainOf(id)) ?? 0) + 1);
    for (const [id, popup] of Object.entries(report.popups)) {
      popups.all++;
      popups.calls += popup.calls.length;
      if (popup.error) sum.errors++;
      if (popup.controls.length > 0 || popup.hasSwitch) continue;
      popups.withoutControls++;
      if (!OPERATED.has(domainOf(id))) continue;
      popups.operatedWithoutControls++;
      lacking.set(domainOf(id), (lacking.get(domainOf(id)) ?? 0) + 1);
    }
  }
  const sorted = (map: Map<string, number>): object =>
    Object.fromEntries([...map].sort((a, b) => b[1] - a[1]));
  return {
    ...sum,
    withoutPlacePercent: +((100 * sum.withoutPlace) / sum.devices).toFixed(1),
    popups: { ...popups, lacking: sorted(lacking) },
    mainWithoutPlace: sorted(invisible),
    domainsOfInvisibleDevices: sorted(blind),
  };
}

if (process.argv[1]?.endsWith("summary.ts")) {
  const [devices, report] = process.argv.slice(2);
  const numbers = summaryOf(read<TestDevice[]>(devices!), read<DeviceReport[]>(report!));
  console.log(JSON.stringify(numbers, null, 1));
}
