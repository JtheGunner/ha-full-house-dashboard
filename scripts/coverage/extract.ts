import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { devicesOf, type Statistics, type TestDevice } from "./devices.ts";

/**
 * Turns the snapshots of Home Assistant's tests into devices:
 * `node scripts/coverage/extract.ts <source of Home Assistant> <devices.json>`.
 * The data belongs to Home Assistant (Apache 2.0) and stays out of this repository.
 */
const [source, target] = process.argv.slice(2);
if (!source || !target) throw new Error("Usage: extract.ts <home-assistant-core> <devices.json>");

const tests = join(source, "tests/components");
const snapshotsIn = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true, recursive: true })
    .filter((file) => file.isFile() && file.name.endsWith(".ambr"))
    .map((file) => join(file.parentPath, file.name))
    .sort();

const manifests = new Map<string, { integration_type?: string }>();
const all: TestDevice[] = [];
const sum: Statistics = { blocks: 0, unread: 0, entities: 0 };
for (const integration of readdirSync(tests).sort()) {
  const folder = join(tests, integration, "snapshots");
  if (!existsSync(folder)) continue;
  const manifest = join(source, "homeassistant/components", integration, "manifest.json");
  if (existsSync(manifest))
    manifests.set(integration, JSON.parse(readFileSync(manifest, "utf8")) as object);
  const isService = manifests.get(integration)?.integration_type === "service";
  const files = snapshotsIn(folder).map((path) => ({ path, text: readFileSync(path, "utf8") }));
  const { devices, statistics } = devicesOf(
    integration,
    files,
    new Set(isService ? [integration] : []),
  );
  all.push(...devices);
  for (const name of Object.keys(sum) as (keyof Statistics)[]) sum[name] += statistics[name];
}
mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(all));
console.log(
  JSON.stringify({
    ...sum,
    devices: all.length,
    integrations: new Set(all.map(({ integration }) => integration)).size,
  }),
);
