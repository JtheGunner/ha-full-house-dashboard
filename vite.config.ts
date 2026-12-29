import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

/** HACS installs the built file alone, so the licences of what is inside have to be in it. */
const notices = readFileSync(new URL("./THIRD-PARTY-NOTICES.md", import.meta.url), "utf8");

export default defineConfig({
  build: {
    target: "es2022",
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: () => "ha-full-house-dashboard.js",
    },
    outDir: "dist",
    emptyOutDir: true,
    minify: "oxc",
    rolldownOptions: {
      output: {
        postBanner: `/*!\n${notices}*/`,
        // HACS installs one file, so what is imported later has to be in it, too.
        codeSplitting: false,
      },
    },
  },
});
