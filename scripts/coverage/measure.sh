#!/usr/bin/env bash
# Measures every device with one version of the dashboard, in eight processes:
# scripts/coverage/measure.sh <devices.json> <report.json> [<src folder>]
set -euo pipefail
cd "$(dirname "$0")/../.."
devices="$1" report="$2"
export COVERAGE_DEVICES="$devices" COVERAGE_REPORT="$report"
if [[ -n "${3:-}" ]]; then export COVERAGE_SRC="$3"; fi
pids=()
for shard in 0 1 2 3 4 5 6 7; do
  COVERAGE_SHARD=$shard npx vitest run --config vitest.coverage.config.ts > "$report.$shard.log" 2>&1 &
  pids+=($!)
done
for index in "${!pids[@]}"; do
  wait "${pids[$index]}" || { tail -40 "$report.$index.log" >&2; exit 1; }
done
node -e '
const fs = require("fs");
const [report] = process.argv.slice(1);
const all = [0, 1, 2, 3, 4, 5, 6, 7].flatMap((shard) => {
  const file = `${report}.${shard}`;
  const part = JSON.parse(fs.readFileSync(file));
  fs.unlinkSync(file);
  fs.unlinkSync(`${file}.log`);
  return part;
});
fs.writeFileSync(report, JSON.stringify(all));' "$report"
