import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { expect, it } from "vitest";
import "@src/index";
import type { TestDevice } from "./devices.ts";
import { reportOf, type DeviceReport } from "./place.ts";

/** Measures all devices of COVERAGE_DEVICES and writes what the dashboard does with each. */
const { COVERAGE_DEVICES, COVERAGE_REPORT, COVERAGE_ONLY } = process.env;
const SHARDS = 8;

const all = JSON.parse(readFileSync(COVERAGE_DEVICES!, "utf8")) as TestDevice[];
const only = COVERAGE_ONLY?.split(",");
const devices = only ? all.filter(({ integration }) => only.includes(integration)) : all;

const shard = Number(process.env.COVERAGE_SHARD ?? NaN);
const mine = Number.isNaN(shard) ? devices : devices.filter((_, i) => i % SHARDS === shard);
const target = Number.isNaN(shard) ? COVERAGE_REPORT! : `${COVERAGE_REPORT!}.${shard}`;

it("measures every device", { timeout: 120_000 }, async () => {
  const reports: DeviceReport[] = [];
  for (const device of mine) reports.push(await reportOf(device));
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, JSON.stringify(reports));
  expect(reports).toHaveLength(mine.length);
});
