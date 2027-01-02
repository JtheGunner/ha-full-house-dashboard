/**
 * Compares what the dashboard shows with what two independent judges expect.
 * node scripts/coverage/score.ts <devices.json> <report.json> <answers folder> [<details.json>]
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TestDevice } from "./devices.ts";
import type { DeviceReport } from "./place.ts";

interface Answer {
  id: string;
  place: string;
  also: string[];
  kind: string;
  first: string[];
  popup: string[];
  wrong: string[];
}

/** What is asked or offered only, or is no more than the battery, is not shown yet. */
const SHOWN = /^(?!battery$|candidate$|field:[^:]+:(open|left_out)$)/;

/** The word of the judges for a place of the dashboard. */
function wordFor(place: string): string {
  const [kind, name = ""] = place.split(":");
  if (kind === "danger") return "security";
  if (kind === "field") return name === "development" ? "projects" : name;
  return kind!;
}

/** Places that stand for each other: a page of its own is no better than the room, and back. */
const SAME: Record<string, string[]> = {
  energy: ["room"],
  environment: ["room", "weather"],
  media: ["room"],
  household: ["room"],
  security: ["room"],
  weather: ["room", "environment"],
};
/** Two words of the judges for the same page. */
const ALIKE: Record<string, string[]> = {
  people: ["activity", "health"],
  activity: ["people"],
  health: ["people"],
};

export interface Finding {
  id: string;
  kind: string;
  error: "missing" | "elsewhere" | "needless" | "";
  expected: string[];
  found: string[];
  /** Whether one of the named places is meant, without taking the room for a page of its own. */
  isStrictlyRight: boolean;
  /** Whether a value that both judges put first is shown without opening anything. */
  isMainShown: boolean;
  isOfHome: boolean;
  missingValues: string[];
  wrongValues: string[];
}

export function judged(device: TestDevice, report: DeviceReport, a: Answer, b: Answer): Finding {
  const shown = Object.entries(report.places).filter(([, places]) =>
    places.some((place) => SHOWN.test(place)),
  );
  const found = [
    ...new Set(shown.flatMap(([, places]) => places.filter((p) => SHOWN.test(p)).map(wordFor))),
  ];
  const expected = [...new Set([a.place, b.place, ...a.also, ...b.also])];
  const accepted = new Set(
    expected.flatMap((place) => [place, ...(SAME[place] ?? []), ...(ALIKE[place] ?? [])]),
  );
  const named = new Set(expected.flatMap((place) => [place, ...(ALIKE[place] ?? [])]));
  const isNone = a.place === "none" && b.place === "none";
  // One judge alone cannot excuse that nothing is shown.
  const mayBeNone = [a, b].every(({ place, also }) => [place, ...also].includes("none"));
  const both = (key: "first" | "wrong"): string[] => a[key].filter((id) => b[key].includes(id));
  const ids = new Set(device.entities.filter(({ disabled }) => !disabled).map(({ id }) => id));
  const visible = new Set(shown.map(([id]) => id));
  let error: Finding["error"] = "";
  if (found.length === 0) error = mayBeNone ? "" : "missing";
  else if (isNone) error = accepted.size > 1 ? "" : "needless";
  else if (!found.some((place) => accepted.has(place))) error = "elsewhere";
  const inPopups = new Set(Object.values(report.popups).flatMap(({ lists }) => lists));
  return {
    id: device.id,
    kind: a.kind,
    error,
    expected,
    found,
    isStrictlyRight:
      error === "" && (found.length === 0 || found.some((place) => named.has(place))),
    isMainShown: both("first").length === 0 || both("first").some((id) => visible.has(id)),
    isOfHome: !isNone,
    // What leads to a popup that lists it is one tap away.
    missingValues: both("first").filter(
      (id) => ids.has(id) && !visible.has(id) && !inPopups.has(id),
    ),
    wrongValues: both("wrong").filter((id) => visible.has(id)),
  };
}

const read = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

function answersIn(folder: string, judge: string): Map<string, Answer> {
  const lines = readdirSync(folder)
    .filter((name) => name.startsWith(`${judge}-`))
    .flatMap((name) => readFileSync(join(folder, name), "utf8").split("\n"));
  return new Map(
    lines
      .filter((line) => line.trim())
      .map((line) => JSON.parse(line) as Answer)
      .map((answer) => [answer.id, answer]),
  );
}

if (import.meta.main) {
  const [devicesPath, reportPath, folder, details] = process.argv.slice(2);
  if (!devicesPath || !reportPath || !folder) throw new Error("Three paths are needed");
  const reports = new Map(read<DeviceReport[]>(reportPath).map((report) => [report.id, report]));
  const [first, second] = [answersIn(folder, "a"), answersIn(folder, "b")];
  const findings: Finding[] = [];
  let firsts = 0;
  for (const device of read<TestDevice[]>(devicesPath)) {
    const [a, b] = [first.get(device.id), second.get(device.id)];
    const report = reports.get(device.id);
    if (!a || !b || !report) continue;
    firsts += a.first.filter((id) => b.first.includes(id)).length;
    findings.push(judged(device, report, a, b));
  }
  const count = (error: string): number => findings.filter((f) => f.error === error).length;
  const share = (part: number, whole: number): number => Math.round((1000 * part) / whole) / 10;
  const ofHome = findings.filter(({ isOfHome }) => isOfHome);
  const shareOf = (fits: (finding: Finding) => boolean): number =>
    share(ofHome.filter(fits).length, ofHome.length);
  const missingValues = findings.flatMap((finding) => finding.missingValues).length;
  console.log({
    judged: findings.length,
    missing: count("missing"),
    elsewhere: count("elsewhere"),
    needless: count("needless"),
    rightPercent: share(count(""), findings.length),
    ofHome: ofHome.length,
    ofHomeRightPercent: shareOf(({ error }) => error === ""),
    ofHomeStrictPercent: shareOf(({ isStrictlyRight }) => isStrictlyRight),
    ofHomeRightWithMainValuePercent: shareOf((f) => f.error === "" && f.isMainShown),
    values: firsts,
    valuesReachedPercent: share(firsts - missingValues, firsts),
    wrongValues: findings.flatMap((finding) => finding.wrongValues).length,
  });
  if (details) writeFileSync(details, JSON.stringify(findings));
}
