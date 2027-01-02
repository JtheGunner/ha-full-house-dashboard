/**
 * What the stand-in for the API lets Claude Code do, one tool after the other. The result is a repair
 * that changes the built file but nothing that can be seen.
 */
export type ToolUse = [name: string, input: Record<string, unknown>];

/** Has to be in `src/index.ts` once. */
export const ENTRY_LINE = 'import { ActiveCard } from "./cards/active-card";';
export const TRIAL_FILES = {
  "src/core/night-watch-trial.ts": `/** Only for a trial of the night watch: a mark among the times of the page, which nobody sees. */
export const TRIAL_MARK = "full-house-trial";

performance.mark(TRIAL_MARK);
`,
  "test/night-watch-trial.test.ts": `import { expect, it } from "vitest";
import { TRIAL_MARK } from "../src/core/night-watch-trial";

it("leaves a mark", () => {
  expect(performance.getEntriesByName(TRIAL_MARK)).toHaveLength(1);
});
`,
};
const CHECKED = ["src/index.ts", ...Object.keys(TRIAL_FILES)];
const bash = (command: string): ToolUse => ["Bash", { command, description: "Trial" }];

/** The first one. Its answer is the folder in which Claude Code works. */
export const WHERE = bash("node -p 'process.cwd()'");

export const scriptIn = (folder: string): ToolUse[] => [
  WHERE,
  bash("node scripts/nightwatch/trial/inside.ts"),
  ["Read", { file_path: `${folder}/src/index.ts` }],
  ...Object.entries(TRIAL_FILES).map(([path, content]): ToolUse => [
    "Write",
    { file_path: `${folder}/${path}`, content },
  ]),
  [
    "Edit",
    {
      file_path: `${folder}/src/index.ts`,
      old_string: ENTRY_LINE,
      new_string: `import "./core/night-watch-trial";\n${ENTRY_LINE}`,
    },
  ],
  bash(`npx prettier --check ${CHECKED.join(" ")}`),
  bash("git status --short"),
  [
    "StructuredOutput",
    { title: "Try the night watch", explanation: "A trial. Nothing was broken, nothing changes." },
  ],
];
