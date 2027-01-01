/**
 * Runs the search for relations on a recording, to measure it on real homes:
 *   npx rolldown scripts/relations.ts -p node -f esm -o relations.mjs
 *   node relations.mjs recording.json
 */
import { readFileSync } from "node:fs";
import { findRelations } from "../src/core/relations/find";
import type { Recording } from "../src/core/relations/types";

const [file] = process.argv.slice(2);
if (!file) throw new Error("usage: relations.mjs <recording.json>");
const recording = JSON.parse(readFileSync(file, "utf8")) as Recording;
process.stdout.write(JSON.stringify(findRelations(recording)));
