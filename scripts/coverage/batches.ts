import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TestDevice, TestEntity } from "./devices.ts";

/**
 * Files for the judges, without anything of the dashboard:
 * `node scripts/coverage/batches.ts <devices.json> <folder> <count>`.
 */
const [source, folder, count] = process.argv.slice(2);
const devices = JSON.parse(readFileSync(source!, "utf8")) as TestDevice[];
const MAX_MAIN = 45;
const MAX_OTHER = 12;

/** The same kind of entity many times, such as the ports of a switch, is told by its first ones. */
const lineOf = ({ id, name, attributes, state, category }: TestEntity): string => {
  const { device_class, unit_of_measurement, options } = attributes;
  const facts = [
    device_class && `class ${String(device_class)}`,
    unit_of_measurement && `in ${String(unit_of_measurement)}`,
    Array.isArray(options) && `options ${options.slice(0, 8).join("/")}`,
    category,
  ].filter(Boolean);
  return `- ${id} "${name ?? ""}" = ${state.slice(0, 30)}${facts.length ? ` (${facts.join(", ")})` : ""}`;
};

function textOf(device: TestDevice): string {
  const usable = device.entities.filter(({ disabled }) => !disabled);
  const main = usable.filter(({ category }) => !category);
  const other = usable.filter(({ category }) => category);
  const more = (all: number, shown: number): string[] =>
    all > shown ? [`- … and ${all - shown} more of that sort`] : [];
  return [
    `## ${device.id}`,
    `integration ${device.integration}; device "${device.name}"${device.model ? `; test ${device.model}` : ""}${device.isService ? "; a service" : ""}`,
    ...main.slice(0, MAX_MAIN).map(lineOf),
    ...more(main.length, MAX_MAIN),
    ...other.slice(0, MAX_OTHER).map(lineOf),
    ...more(other.length, MAX_OTHER),
  ].join("\n");
}

mkdirSync(folder!, { recursive: true });
const texts = devices.map(textOf);
const size = texts.reduce((sum, text) => sum + text.length, 0) / Number(count);
let [batch, length, index] = [[] as string[], 0, 0];
const flush = (): void => {
  if (batch.length === 0) return;
  writeFileSync(join(folder!, `batch-${String(index++).padStart(2, "0")}.md`), batch.join("\n\n"));
  [batch, length] = [[], 0];
};
for (const text of texts) {
  batch.push(text);
  length += text.length;
  if (length >= size) flush();
}
flush();
console.log(`${devices.length} devices in ${index} files`);
