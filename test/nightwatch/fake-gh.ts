import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Puts a `gh` into a folder that answers as GitHub does for a run with these results of parts. */
export function fakeGitHub(folder: string, texts: Map<string, string>): void {
  const answers = join(folder, "answers");
  mkdirSync(answers, { recursive: true });
  const left = [...texts].map(([part, text], id) => {
    writeFileSync(join(folder, "result.json"), text);
    const zip = join(answers, `artifacts-${id}-zip`);
    execFileSync("zip", ["-q", `${zip}.zip`, "result.json"], { cwd: folder });
    const archive = readFileSync(`${zip}.zip`);
    writeFileSync(zip, archive);
    const hash = createHash("sha256").update(archive).digest("hex");
    writeFileSync(
      join(answers, `jobs-${id}-logs`),
      `2027-02-05T03:00:00.1Z night-watch-result ${hash}\n`,
    );
    return { id, part, hash };
  });
  const jobs = left.map(({ id, part }) => ({
    ...{ id, name: `test (${part})`, conclusion: "success" },
    steps: [{ name: "Hand over the result", conclusion: "success" }],
  }));
  const artifacts = left.map(({ id, part, hash }) => ({
    ...{ id, name: `result-${part}`, expired: false, digest: `sha256:${hash}` },
    workflow_run: { id: 9 },
  }));
  writeFileSync(join(answers, "runs-9-jobs"), JSON.stringify({ jobs }));
  writeFileSync(join(answers, "runs-9-artifacts"), JSON.stringify({ artifacts }));
  const script = `#!/bin/sh
name=$(echo "$2" | sed -e 's#^repos/a/b/actions/##' -e 's#[?].*##' -e 's#/#-#g')
exec cat "${answers}/$name"
`;
  writeFileSync(join(folder, "gh"), script, { mode: 0o755 });
}
