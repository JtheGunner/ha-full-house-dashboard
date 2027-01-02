// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MOST_VERSIONS, partsOf, SHARES } from "../../scripts/nightwatch/conclude";
import { ATTEMPT_LIMITS } from "../../scripts/nightwatch/budget";
import { INSTALL_MINUTES } from "../../scripts/nightwatch/builds";
import { searchSeconds, WATCH_MINUTES } from "../../scripts/nightwatch/cause";
import { EXPECTED_BY_HOUR } from "../../scripts/nightwatch/nights";

const text = readFileSync(
  join(import.meta.dirname, "../../.github/workflows/night-watch.yaml"),
  "utf8",
)
  // What it says about itself does not count.
  .replace(/^ *#.*\n/gm, "");
const JOBS = ["watch", "reported", "known", "propose", "assemble", "test", "conclude", "publish"];
const [head = "", body = ""] = text.split("\njobs:\n");
const parts = body.split(/^ {2}([a-z]+):\n/m).slice(1);
const jobs = Object.fromEntries(
  parts.flatMap((name, index) => (index % 2 ? [] : [[name, parts[index + 1]!]])),
);

describe("the jobs of the night watch on GitHub", () => {
  it("are one for each stage, started once a day or by hand, without rights of their own", () => {
    expect(Object.keys(jobs)).toEqual(JOBS);
    expect(/\non:\n((?: .*\n)+)/.exec(head)?.[1]).toMatch(
      /^ {2}schedule:\n {4}- cron: .*\n {2}workflow_dispatch:\n( {4}.*\n)+$/,
    );
    expect(head).toContain("\npermissions: {}\n");
  });

  it("start when the build of the night has to be there, on the main branch alone", () => {
    const [, minute, hour] = /cron: "(\d+) (\d+) \* \* \*"/.exec(head)!.map(Number);
    expect(minute).toBeGreaterThan(0);
    expect(hour).toBeGreaterThanOrEqual(EXPECTED_BY_HOUR);
    // A run by schedule may not know the name of the main branch: then it would be left out each night.
    expect(jobs.watch).toMatch(/^ {4}if: github\.ref == 'refs\/heads\/main'$/m);
    expect(text).not.toContain("github.event.");
  });

  it("read the nights before while nothing of others has run, and leave this one in any case", () => {
    const own = jobs.watch!.split(/^ {6}- /m);
    const at = (part: string): number => own.findIndex((step) => step.includes(part));
    const watching = at("stage.ts watch");
    expect(at("stage.ts past")).toBeGreaterThan(0);
    expect(at("stage.ts past")).toBeLessThan(watching);
    for (const part of ["name: watch\n", "name: night\n", "stage.ts summary"]) {
      expect(at(part)).toBeGreaterThan(watching);
      expect(own[at(part)]).toMatch(/if: always\(\)/);
    }
    // The job has to outlive the step, or nothing of all that would run.
    const [, limit] = /timeout-minutes: (\d+)/.exec(own[watching]!) ?? [];
    expect(Number(limit)).toBeLessThanOrEqual(WATCH_MINUTES - 15);
    expect(searchSeconds(0) / 60).toBeLessThan(Number(limit));
    expect(330 + searchSeconds(330 * 60) / 60).toBeLessThan(Number(limit));
  });

  it("bring a break to its repair though it could not be reported, and then say so", () => {
    const steps = jobs.watch!.split(/^ {6}- /m);
    for (const id of ["record", "named", "shown"]) {
      const step = steps.find((text) => text.includes(`id: ${id}\n`));
      expect(step).toContain("continue-on-error: true");
      expect(jobs.watch).toContain(`steps.${id}.outcome == 'success'`);
    }
    // Without the finding there is nothing to repair, so that one may end the job.
    expect(jobs.watch!.match(/continue-on-error/g)).toHaveLength(3);
    expect(jobs.reported).toContain("needs.watch.outputs.reported != 'true'");
    expect(jobs.reported).toContain("exit 1");
    expect(jobs.known).not.toContain("reported");
  });

  it("ask for no repair when one of the same break waits, and nobody else may read that", () => {
    expect(Object.keys(jobs).filter((name) => /pull-requests: read/.test(jobs[name]!))).toEqual([
      "known",
    ]);
    expect(jobs.known).toMatch(/^ {4}if: needs\.watch\.outputs\.broken == 'true'$/m);
    expect(jobs.propose).toMatch(/^ {4}needs: \[watch, known\]$/m);
    expect(jobs.propose).toMatch(/^ {4}if: needs\.known\.outputs\.repaired == 'no'$/m);
  });

  it("use the actions of others by commit only", () => {
    const used = [...text.matchAll(/uses: (\S+)/g)].map(([, action]) => action);
    expect(used.length).toBeGreaterThan(0);
    for (const action of used) expect(action).toMatch(/@[0-9a-f]{40}$/);
  });

  it("give the key to one, and the right to write to another", () => {
    const withText = (wanted: RegExp): string[] =>
      Object.keys(jobs).filter((name) => wanted.test(jobs[name]!));
    expect(withText(/secrets\./)).toEqual(["propose"]);
    expect(withText(/environment: night-watch$/m)).toEqual(["propose"]);
    expect(withText(/: write$/m)).toEqual(["publish"]);
    expect(withText(/persist-credentials: true/)).toEqual([]);
  });

  const jobsWith = (wanted: RegExp): string[] =>
    Object.keys(jobs).filter((name) => wanted.test(jobs[name]!));

  it("install and start Home Assistant only where there is neither a key nor a patch to make", () => {
    expect(jobsWith(/setup-uv|stage\.ts install|playwright install/)).toEqual(["watch", "test"]);
    expect(jobsWith(/stage\.ts (watch|part)/)).toEqual(["watch", "test"]);
    expect(jobsWith(/stage\.ts (propose|sources|costs)/)).toEqual(["propose"]);
  });

  it("make and name the patch where no code of others runs", () => {
    expect(jobsWith(/stage\.ts assemble/)).toEqual(["assemble"]);
    expect(jobsWith(/stage\.ts conclude/)).toEqual(["conclude"]);
    expect(jobs.publish).toContain("CHECKED_SHA256: ${{ needs.assemble.outputs.sha256 }}");
    // A job that runs code of others can leave a result, and nothing else.
    expect(jobs.test).not.toContain("outputs:");
    expect(jobs.test!.match(/upload-artifact/g)).toHaveLength(1);
    expect(jobs.test).toContain("name: result-${{ matrix.part }}");
    expect(jobs.publish).not.toMatch(/needs\.test|name: result|npm (run|test)|npx/);
  });

  it("read nothing that an earlier job did not name to GitHub itself", () => {
    const seals = {
      watch: "watch",
      propose: "proposal",
      assemble: "assembled",
      conclude: "checked",
    };
    for (const [from, name] of Object.entries(seals)) {
      const variable = `${name.toUpperCase()}_SEAL: \${{ needs.${from}.outputs.seal }}`;
      for (const job of JOBS.filter((one) => one !== from))
        if (jobs[job]!.includes(`name: ${name}\n`)) expect(jobs[job], job).toContain(variable);
      expect(jobs[from]).toMatch(/seal: \$\{\{ steps\.[a-z]+\.outputs\.seal \}\}/);
    }
  });

  it("run every part of the checks at the same time, and a missing one counts", () => {
    const [, list] = /part:\n((?: {10,}- .*\n)+)/.exec(jobs.test!) ?? [];
    const named = list!.trim().split(/\s*- /).filter(Boolean);
    expect(named.map((name) => name.trim())).toEqual(partsOf(MOST_VERSIONS, SHARES));
    expect(jobs.test).toContain("fail-fast: false");
    expect(jobs.conclude).toMatch(/!cancelled\(\) && needs\.assemble\.outputs\.usable == 'true'/);
  });

  it("run nothing of a repair where there is a token", () => {
    const step = jobs.test!.split(/^ {6}- /m).find((one) => one.includes("stage.ts part"));
    expect(step).toBeDefined();
    expect(step).not.toMatch(/token|secrets/i);
  });

  it("use programs of a certain version alone, and no cache that another run filled", () => {
    const stepsWith = (action: string): string[] =>
      text.split(/^ {6}- /m).filter((step) => step.includes(`uses: ${action}@`));
    for (const step of stepsWith("actions/setup-node")) {
      expect(step).toMatch(/node-version: \d+\.\d+\.\d+\n/);
      expect(step).toContain("package-manager-cache: false");
    }
    expect(stepsWith("astral-sh/setup-uv")).toHaveLength(2);
    for (const step of stepsWith("astral-sh/setup-uv")) {
      expect(step).toMatch(/version: "\d+\.\d+\.\d+"\n/);
      expect(step).toMatch(/checksum: "[0-9a-f]{64}"\n/);
      expect(step).toContain("enable-cache: false");
    }
    expect(text).not.toMatch(/npm install|lts\/\*|@latest/);
    expect(text).toContain("npm ci --ignore-scripts --prefix scripts/nightwatch/claude-code");
  });

  it.each([
    ["propose", "costs", "night-watch-costs", "night-watch-costs"],
    ["watch", "record", "night", "night-watch-record"],
    ["test", "result", "result-${{ matrix.part }}", "night-watch-result"],
  ])("say in the log of %s what they left as the %s", (job, id, name, word) => {
    const steps = jobs[job]!.split(/^ {6}- /m);
    const at = steps.findIndex((step) => step.startsWith(`name: Hand over the ${id}\n`));
    expect(steps[at]).toContain(`name: ${name}\n`);
    expect(steps[at + 1]).toContain(`echo "${word} $DIGEST"`);
    expect(steps[at + 1]).toContain(`DIGEST: \${{ steps.${id}.outputs.artifact-digest }}`);
  });

  it("read the results by way of GitHub, which knows the job that made each", () => {
    expect(jobs.conclude).toContain("actions: read");
    expect(jobs.conclude).not.toMatch(/name: result|path: .*results/);
  });

  it("put no value of GitHub into a command, where it would be run", () => {
    const commands = text.match(/^ +(- )?run: (\|\n( {10}.*\n)+|.*\n)/gm)!;
    expect(commands.length).toBeGreaterThan(10);
    for (const command of commands) expect(command).not.toContain("${{");
  });

  const steps = jobs.propose!.split(/^ {6}- /m);
  const stepWith = (part: string): string => steps.find((step) => step.includes(part)) ?? "";

  it("end when they are stopped, also those that run after one that failed", () => {
    for (const name of ["conclude", "publish"])
      expect(jobs[name]).toMatch(/^ {4}if: \$\{\{ !cancelled\(\) && /m);
  });

  it("look for the key before anything else, and say what is missing", () => {
    expect(steps[1]).toMatch(/^name: Look whether there is a key\n/);
    expect(steps[1]).toMatch(/-z "\$ANTHROPIC_API_KEY"/);
    expect(steps[1]).toContain("::error::");
    expect(steps[1]).toContain("exit 1");
  });

  it("let Claude work as a user of its own, which has no rights beside that", () => {
    const work = stepWith("stage.ts propose");
    for (const part of [
      "systemd-run --unit=night-watch-claude --uid=night-watch-claude",
      ...["--pipe", "--wait", "--property=KillMode=control-group"],
      "--property=NoNewPrivileges=yes",
    ])
      expect(work).toContain(part);
    // Everybody may look up what a unit gets as an argument or a variable.
    expect(work).not.toMatch(
      /--setenv=NIGHT_WATCH_PROXY_WORD|systemd-run[^]*\$NIGHT_WATCH_PROXY_WORD/,
    );
    expect(text).not.toMatch(/sudoers|usermod|--groups|-aG/);
    // A system user gets no numbers of other users, under which its programs could run as well.
    const setup = stepWith("useradd --system --create-home");
    expect(setup).toContain('chmod 700 "$HOME"');
    expect(setup).toMatch(/find \/ -xdev [^]*-perm -0002 .*chmod o-w/);
  });

  it("try a command of Claude as it runs later, before there is a key", () => {
    const check = stepWith("stage.ts sandbox");
    const limits = (step: string): string[] =>
      step.match(/--(property|uid|gid|working-directory|setenv)=\S+/g)!;
    const later = limits(stepWith("stage.ts propose"));
    expect(limits(check).filter((one) => !later.includes(one))).toEqual([]);
    expect(later.filter((one) => !limits(check).includes(one))).toEqual([
      expect.stringContaining("NIGHT_WATCH_PROXY="),
      expect.stringContaining("WATCH_SEAL="),
    ]);
    const at = (part: string): number => steps.findIndex((step) => step.includes(part));
    expect(at("useradd --system --create-home")).toBeLessThan(at("stage.ts sandbox"));
    expect(at("stage.ts sandbox")).toBeLessThan(at("Start the proxy that has the key"));
  });

  it("all run on one system, which does not change by itself", () => {
    expect(new Set(text.match(/runs-on: .*/g))).toEqual(new Set(["runs-on: ubuntu-24.04"]));
  });

  it("run only programs of root once Claude has worked", () => {
    const at = steps.findIndex((step) => step.includes("stage.ts propose"));
    const own = steps.findIndex((step) => step.includes("git archive"));
    expect(own).toBeGreaterThan(0);
    expect(own).toBeLessThan(at);
    expect(steps[own]).toContain("/usr/lib/night-watch");
    const later = steps.slice(at + 1).filter((step) => /stage\.ts|node /.test(step));
    expect(later).toHaveLength(2);
    for (const step of later) {
      expect(step).toContain(
        "/usr/lib/night-watch/node /usr/lib/night-watch/scripts/nightwatch/stage.ts",
      );
      expect(step).not.toMatch(/(?<!night-watch\/)\bnode scripts/);
    }
    // Nothing that Claude started may still run then.
    expect(later[0]).toMatch(
      /chage --expiredate 0 [^]*systemctl kill .*--signal=KILL [^]*systemctl stop [^]*cgroup[^]*pgrep [^]*exit 1[^]*stage\.ts take/,
    );
    expect(later[1]).toContain("steps.take.outcome == 'success'");
  });

  it("have time for the longest watch, and for a search of its cause with what is left", () => {
    expect(jobs.watch).toMatch(new RegExp(`^ {4}timeout-minutes: ${WATCH_MINUTES}$`, "m"));
    // GitHub ends every job after six hours.
    expect(WATCH_MINUTES).toBeLessThan(360);
    const minutes = (elapsed: number): number => searchSeconds(elapsed * 60) / 60;
    expect(minutes(75)).toBe(60);
    // Setup, both builds, three rounds, and three passes of the tests of 90 minutes each. Nothing may be
    // left for the search then, but the job has to come to its end.
    expect(10 + 2 * INSTALL_MINUTES + 3 * 16 + 3 * 90).toBeLessThan(WATCH_MINUTES);
    expect(minutes(400)).toBe(0);
    for (const elapsed of [0, 200, 300, 330])
      expect(elapsed + minutes(elapsed)).toBeLessThanOrEqual(WATCH_MINUTES - 15);
  });

  it("give the proxy the limit that an attempt has everywhere else", () => {
    const [, dollars] = /key-proxy\.ts (\S+) > /.exec(stepWith("key-proxy.ts")) ?? [];
    expect(Number(dollars)).toBe(ATTEMPT_LIMITS.dollars);
  });

  it("end red when Claude was never answered, after the costs and before the proposal", () => {
    const at = (part: string): number => steps.findIndex((step) => step.includes(part));
    const end = at("steps.take.outputs.answered == 'no'");
    expect(steps[end]).toContain("always() &&");
    expect(steps[end]).toContain("exit 1");
    expect(end).toBeGreaterThan(at("name: Name the costs"));
    expect(end).toBeLessThan(at("name: proposal\n"));
  });

  it("show texts with the font of a phone, whatever the home folder is", () => {
    for (const name of ["watch", "test"]) {
      expect(jobs[name]).toContain("fonts-roboto");
      expect(jobs[name]).toContain("sudo cp test/e2e/fonts.conf /etc/fonts/local.conf");
    }
  });

  it("give the tests that decide about a merge nothing from a cache of packages", () => {
    for (const name of ["ci", "browser-tests"]) {
      const file = join(import.meta.dirname, `../../.github/workflows/${name}.yaml`);
      expect(readFileSync(file, "utf8")).not.toMatch(/^ +cache: /m);
    }
  });

  it("keep the key from the step in which Claude works", () => {
    const withKey = steps.filter((step) => step.includes("secrets."));
    expect(withKey.map((step) => step.split("\n")[0])).toEqual([
      "name: Look whether there is a key",
      "name: Start the proxy that has the key",
      "name: Look for the key in what leaves",
    ]);
    const at = (part: string): number => steps.findIndex((step) => step.includes(part));
    expect(at("stage.ts propose")).toBeLessThan(at("stage.ts scan"));
    expect(at("stage.ts scan")).toBeLessThan(at("upload-artifact"));
  });

  it("hand over named files, each job from a folder of its own", () => {
    expect(text).not.toContain("merge-multiple");
    expect(text).not.toContain("pattern:");
    const paths = [...text.matchAll(/^ +(?:path: )?(\$\{\{ env\.FOLDER \}\}.*)$/gm)];
    expect(paths.length).toBeGreaterThan(8);
    for (const [, path] of paths)
      expect(path).toMatch(
        /FOLDER \}\}\/(night\.json|(watch|proposal|assembled|results?|checked|costs)(\/.+\.(json|jsonl|patch|png))?)$/,
      );
  });
});
