import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { outputOf, run as runCommand, type Run } from "./command.ts";
import { confine, confinedRun, type Confine } from "./sandbox.ts";
import type { Build, Comparison, Subject } from "./types.ts";

type Compare = (
  subject: Subject,
  before: Build,
  after: Build,
  folder: string,
  repaired?: Subject,
) => Promise<Comparison>;

interface Order {
  module: string;
  parameters: Parameters<Compare>;
}

const SELF = fileURLToPath(import.meta.url);
const REPOSITORY = resolve(dirname(SELF), "../..");

/**
 * The `compare` of a module, such as `watch.ts`, run as a program of its own in the sandbox: together
 * with the browser, Home Assistant and the repaired file that they show.
 */
export function confinedCompare(
  module: string,
  { run = runCommand, confineWith = confine }: { run?: Run; confineWith?: Confine } = {},
): Compare {
  return async (subject, before, after, folder, repaired) => {
    const output = resolve(folder);
    mkdirSync(output, { recursive: true });
    const files = { order: join(output, "order.json"), answer: join(output, "comparison.json") };
    const parameters: Order["parameters"] = [subject, before, after, output, repaired];
    writeFileSync(files.order, JSON.stringify({ module: resolve(module), parameters }));
    const limits = {
      writable: [output],
      readable: [
        ...[
          join(REPOSITORY, "scripts"),
          join(REPOSITORY, "node_modules"),
          join(REPOSITORY, "test"),
        ],
        ...[join(REPOSITORY, "dev"), join(REPOSITORY, "package.json"), dirname(resolve(module))],
        ...[before.environment, after.environment, dirname(subject.bundle)],
        ...(repaired ? [dirname(repaired.bundle)] : []),
      ],
      home: join(output, "home"),
    };
    await outputOf(
      confinedRun(run, limits, confineWith),
      [process.execPath, SELF, files.order, files.answer],
      { folder: output },
    );
    return JSON.parse(readFileSync(files.answer, "utf8")) as Comparison;
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [order = "", answer = ""] = process.argv.slice(2);
  const { module, parameters } = JSON.parse(readFileSync(order, "utf8")) as Order;
  const { compare } = (await import(pathToFileURL(module).href)) as { compare: Compare };
  writeFileSync(answer, JSON.stringify(await compare(...parameters)));
}
