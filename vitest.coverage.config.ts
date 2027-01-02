import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

/** COVERAGE_SRC measures another version of the dashboard, such as the one before a change. */
const source = process.env.COVERAGE_SRC ?? "src";

export default defineConfig({
  resolve: { alias: { "@src": resolve(source) } },
  test: { environment: "happy-dom", include: ["scripts/coverage/*.coverage.ts"] },
});
