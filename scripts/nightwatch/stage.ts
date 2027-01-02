import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ATTEMPT_LIMITS } from "./budget.ts";
import { run } from "./command.ts";
import { cleanTexts, readFinding } from "./finding.ts";
import { requireSeal, sealOf } from "./handover.ts";
import {
  load,
  save,
  type Assembled,
  type Checked,
  type Finding,
  type Project,
  type Proposal,
} from "./stages.ts";
import type { Build, NightRecord, RecordedNight, Repair } from "./types.ts";
import { gitIn, supportedVersions } from "./worktrees.ts";

/**
 * Each stage as a job of its own, as in .github/workflows/night-watch.yaml. What a stage needs is loaded only
 * there.
 */
const REPOSITORY = fileURLToPath(new URL("../../", import.meta.url));
const WATCH = fileURLToPath(new URL("./watch.ts", import.meta.url));
const BRANCH = "fix/night-watch";
/** In one line on the page of the run. The log names all. */
const OTHERS_SHOWN = 10;

const project = async (): Promise<Project> => {
  const { DASHBOARD } = await import("./watch.ts");
  return { subject: DASHBOARD, repository: REPOSITORY, base: "HEAD" };
};
const git = gitIn(run, REPOSITORY);

/** Shows a text of others. GitHub would take a line that starts with two colons for an order. */
function say(text: string): void {
  for (const line of text.split(/\r\n|[\n\r\v\f\u0085\u2028\u2029]/))
    console.log(`| ${line.replaceAll("##[", "# #[")}`);
}

/** For the jobs after this one. */
function tell(name: string, value: string): void {
  if (!/^[\w-]*$/.test(value)) throw new Error(`${name} is not a simple value`);
  console.log(`${name}: ${value}`);
  const { GITHUB_OUTPUT: file } = process.env;
  if (file) appendFileSync(file, `${name}=${value}\n`);
}

/** Stands on the page of the run, in one plain line, whatever the text holds. */
const announce = (kind: "error" | "warning" | "notice", text: string): void =>
  console.log(`::${kind}::${text.replace(/[^\x20-\x7e]+|%/g, " ")}`);

/**
 * What each job leaves has a folder of its own, so that none can replace what another one left, and each
 * is read from nowhere else.
 */
const foldersIn = (root: string) => ({
  watch: join(root, "watch"),
  proposal: join(root, "proposal"),
  assembled: join(root, "assembled"),
  result: join(root, "result"),
  checked: join(root, "checked"),
  costs: join(root, "costs"),
  /** What the user that Claude works as may write to. Nothing in it is trusted, see `take.ts`. */
  claude: {
    root: join(root, "claude"),
    proposal: join(root, "claude/proposal"),
    costs: join(root, "claude/costs"),
    work: join(root, "claude/work"),
  },
  logs: [join(root, "propose.log"), join(root, "proxy.log")],
  /** These stay in the job. */
  past: join(root, "past"),
  sources: join(root, "sources"),
  work: join(root, "work"),
});
const needed = (name: string): string => {
  const { [name]: value } = process.env;
  if (!value) throw new Error(`${name} is missing`);
  return value;
};

/** What an earlier job left. It has to be what that job told GitHub, see `handover.ts`. */
function received(root: string, name: "watch" | "proposal" | "assembled" | "checked"): string {
  const { [name]: folder } = foldersIn(root);
  requireSeal(folder, needed(`${name.toUpperCase()}_SEAL`));
  return folder;
}
const findingIn = (root: string): Finding =>
  readFinding(
    readFileSync(join(received(root, "watch"), "finding.json"), "utf8"),
    join(foldersIn(root).watch, "pictures"),
  );

/** The builds that a part needs, on this computer: a job before had them on another one. */
async function installedFor(
  part: string,
  { verdict, cause }: Finding,
  { versions }: Assembled,
): Promise<Finding> {
  const { installBuild } = await import("./builds.ts");
  const { parsePart } = await import("./conclude.ts");
  const parsed = parsePart(part);
  const { comparison } = verdict;
  const id = parsed.kind === "checks" ? undefined : versions[parsed.version - 1];
  const here = async (build: Build): Promise<Build> => {
    const isNeeded = id === comparison.after.id || id === build.id;
    return id && isNeeded ? installBuild(build.id) : build;
  };
  const before = await here(comparison.before);
  const after = await here(comparison.after);
  if (id && ![before.id, after.id].includes(id)) await installBuild(id);
  return { cause, verdict: { ...verdict, comparison: { ...comparison, before, after } } };
}

const STAGES: Record<string, (root: string) => Promise<void>> = {
  /** Reads what earlier runs recorded, before any Home Assistant runs here. */
  async past(root) {
    const { earlierNights } = await import("./past.ts");
    const { past } = foldersIn(root);
    const found = earlierNights({
      repository: needed("GITHUB_REPOSITORY"),
      runId: Number(needed("GITHUB_RUN_ID")),
    });
    mkdirSync(past, { recursive: true });
    writeFileSync(join(past, "past.json"), JSON.stringify(found, null, 2));
    say(`${found.nights.length} nights before this one are known`);
    for (const note of found.notes) say(note);
  },

  /** Runs the night, see `night.ts`. Only a break that was seen leaves a finding. */
  async watch(root) {
    const { ownTools, runNight } = await import("./night.ts");
    const { searchSeconds } = await import("./cause.ts");
    const { watch, work, past } = foldersIn(root);
    const { nights: earlier, notes } = JSON.parse(
      readFileSync(join(past, "past.json"), "utf8"),
    ) as { nights: RecordedNight[]; notes: string[] };
    const tools = await ownTools(work, () => searchSeconds(process.uptime()));
    const { record } = await runNight(root, tools, { earlier, notes });
    const isBroken = existsSync(join(watch, "finding.json"));
    say(record.explanation ?? "There is no verdict");
    for (const gap of record.gaps ?? []) say(gap);
    if (record.doubts.length)
      announce("warning", "Something may be broken. A person has to look: see the summary.");
    if (record.isAlarm && !isBroken)
      announce("warning", "Something is broken, but it cannot be repaired here: see the summary.");
    tell("broken", String(isBroken));
    tell("seal", sealOf(watch));
    // Nobody may take a night that failed for a good one. A break goes on to its repair.
    if (!record.counts && !isBroken) process.exitCode = 2;
  },

  /** Shows the night on the page of the run, whatever became of it. */
  async summary(root) {
    const { describeNight, RECORD } = await import("./report.ts");
    const file = join(root, RECORD);
    const record = existsSync(file)
      ? (JSON.parse(readFileSync(file, "utf8")) as NightRecord)
      : undefined;
    const text = describeNight(record);
    const { GITHUB_STEP_SUMMARY: page } = process.env;
    if (page) appendFileSync(page, text);
    else console.log(text);
  },

  /** Fetches the source of both builds for Claude to read. Nothing of it is installed or started. */
  async sources(root) {
    const { fetchSource } = await import("./builds.ts");
    const { comparison } = findingIn(root).verdict;
    for (const { id } of [comparison.before, comparison.after])
      await fetchSource(id, join(foldersIn(root).sources, id));
  },

  /** Whether a repair of this break waits for the owner already. Another one would cost the same again. */
  async known(root) {
    const { markOf, marksOf, MOST_MARKS } = await import("./budget.ts");
    const { openRepairs } = await import("./open-repair.ts");
    const finding = findingIn(root);
    const marks = marksOf(finding);
    const all = openRepairs({ repository: needed("GITHUB_REPOSITORY") });
    const waiting = all.filter((repair) => repair.marks.some((mark) => marks.includes(mark)));
    if (waiting.length) {
      const addresses = waiting.map(({ url }) => url).join(" ");
      announce("notice", `A repair of this break waits for you, so none is made: ${addresses}`);
      // One shared mark is enough to wait, but the same night can break more than that.
      const known = new Set(waiting.flatMap((repair) => repair.marks));
      const others = finding.verdict.reasons.filter((reason) => !known.has(markOf(reason)));
      // One mark says since when. With all the others used, the list may have been cut.
      const isCut = waiting.some((repair) => repair.marks.length > MOST_MARKS);
      const how = isCut ? "Not known whether it is meant there" : "Not named there";
      for (const { where } of others) say(`${how}: ${where}`);
      const shown = others.slice(0, OTHERS_SHOWN).map(({ where }) => where);
      if (others.length)
        announce(
          "warning",
          (isCut
            ? `The waiting repair names only the first ${MOST_MARKS} things that are broken. It is not known ` +
              `whether it repairs these ${others.length} as well. The next night shows it once that one is merged: `
            : `${others.length} more things are broken that the waiting repair does not name. They are ` +
              "repaired only after it is merged or closed: ") +
            `${shown.join("; ")}${others.length > shown.length ? "; and more, see the log" : ""}`,
        );
    }
    tell("repaired", waiting.length ? "yes" : "no");
  },

  /** Fetches what was spent until now. Ends the job when that is not certain, or not enough is left. */
  async costs(root) {
    const { BudgetReached, marksOf, requireEnough } = await import("./budget.ts");
    const { COSTS, costsSoFar } = await import("./costs.ts");
    const { costs: folder } = foldersIn(root);
    const marks = marksOf(findingIn(root));
    const file = join(folder, COSTS.file);
    try {
      const record = costsSoFar({
        repository: needed("GITHUB_REPOSITORY"),
        runId: Number(needed("GITHUB_RUN_ID")),
        runNumber: Number(needed("GITHUB_RUN_NUMBER")),
        attempt: Number(needed("GITHUB_RUN_ATTEMPT")),
        isFirst: process.env.FIRST_RUN === "true",
      });
      mkdirSync(folder, { recursive: true });
      writeFileSync(file, record);
      requireEnough({ file }, { most: ATTEMPT_LIMITS.dollars, marks });
    } catch (error) {
      if (!(error instanceof BudgetReached)) throw error;
      announce("error", `${error.message} Nothing was spent in this run.`);
      process.exitCode = 1;
    }
  },

  /** As the user of Claude, before the key is there: whether its commands can run at all on this system. */
  async sandbox(root) {
    const { whySandboxFails } = await import("./sandbox-check.ts");
    const why = await whySandboxFails(foldersIn(root).claude.root);
    if (!why) {
      console.log("Claude can run commands in its sandbox.");
      return;
    }
    say(why);
    announce(
      "error",
      `Claude cannot run commands here, so it was asked nothing and nothing was spent: ${why}`,
    );
    process.exitCode = 1;
  },

  async propose(root) {
    const { propose } = await import("./propose.ts");
    const { COSTS } = await import("./costs.ts");
    const { claude, costs, sources } = foldersIn(root);
    for (const name of ["NIGHT_WATCH_PROXY", "NIGHT_WATCH_PROXY_WORD"]) needed(name);
    if (!existsSync(join(costs, COSTS.file))) throw new Error("What was spent is not known");
    mkdirSync(claude.costs, { recursive: true });
    const file = join(claude.costs, COSTS.file);
    writeFileSync(file, readFileSync(join(costs, COSTS.file)));
    const finding = findingIn(root);
    const { before, after } = finding.verdict.comparison;
    const proposal = await propose(finding, {
      ...(await project()),
      ...{ folder: claude.work, limits: ATTEMPT_LIMITS, budget: { file } },
      sources: [before, after].map((build) => ({
        ...{ build, folder: join(sources, build.id, "core/homeassistant") },
      })),
    });
    save(claude.proposal, "proposal", proposal);
  },

  /** After everything that Claude started has ended: takes what it left from its user. */
  async take(root) {
    const { takeFrom, whyUnanswered } = await import("./take.ts");
    const { marksOf, whatOf } = await import("./budget.ts");
    const { closeProxy } = await import("./claude.ts");
    const { claude, proposal, costs } = foldersIn(root);
    const finding = findingIn(root);
    const closing = await closeProxy(needed("NIGHT_WATCH_PROXY"), needed("NIGHT_WATCH_PROXY_WORD"));
    takeFrom({
      ...{ from: claude.proposal, to: { proposal, costs } },
      spent: closing.dollars,
      what: whatOf(finding),
      marks: marksOf(finding),
    });
    // The step does not fail for it: the costs have to be handed over first. The last one does.
    const why = whyUnanswered(closing);
    if (why) announce("error", why);
    tell("answered", why ? "no" : "yes");
  },

  /** With the key, after everything that Claude started has ended: nothing that holds it may leave. */
  async scan(root) {
    const { hasKey } = await import("./key-scan.ts");
    const key = needed("ANTHROPIC_API_KEY");
    const { proposal, costs, logs } = foldersIn(root);
    const filesIn = (folder: string): string[] =>
      existsSync(folder) ? readdirSync(folder).map((name) => join(folder, name)) : [];
    const files = [
      ...filesIn(proposal),
      ...filesIn(costs),
      ...logs.filter((log) => existsSync(log)),
    ];
    for (const file of files) {
      const content = readFileSync(file);
      if (hasKey(content, key)) throw new Error("The key is in what would be handed on");
    }
    // Packed by git, so that nothing can be found in it. No repair needs one. The costs leave without it:
    // otherwise the next run would not know them.
    const isPacked = files.some(
      (file) =>
        file.endsWith(".patch") && /^GIT binary patch$/m.test(readFileSync(file).toString("utf8")),
    );
    if (isPacked) {
      rmSync(proposal, { recursive: true });
      say("The proposal holds a file that cannot be looked through, and is not handed on");
    }
    for (const log of logs) if (existsSync(log)) say(readFileSync(log, "utf8"));
    console.log(`${files.length} files looked through`);
    if (existsSync(proposal)) tell("seal", sealOf(proposal));
  },

  /** Makes the patch that is checked. Runs neither the repair nor Home Assistant. */
  async assemble(root) {
    const { assemble } = await import("./assemble.ts");
    const { MOST_VERSIONS } = await import("./conclude.ts");
    const { assembled: to, work } = foldersIn(root);
    const proposal = load<Proposal>(received(root, "proposal"), "proposal");
    const assembled = await assemble(findingIn(root), proposal, {
      ...(await project()),
      folder: join(work, "assemble"),
    });
    const { objections, versions, sha256 } = assembled;
    if (versions.length > MOST_VERSIONS) throw new Error("There is no job for so many versions");
    save(to, "assembled", assembled);
    for (const { text } of objections) say(text);
    tell("usable", String(objections.every(({ isForPerson }) => isForPerson)));
    tell("sha256", sha256);
    tell("seal", sealOf(to));
  },

  /** Downloads what one part of the checks needs, which then has no token any more. */
  async install(root) {
    const assembled = load<Assembled>(received(root, "assembled"), "assembled");
    await installedFor(needed("PART"), findingIn(root), assembled);
  },

  /** One part of the checks. It runs the repair and Home Assistant, and leaves a result alone. */
  async part(root) {
    const { checkPart } = await import("./check-part.ts");
    const { SHARES } = await import("./conclude.ts");
    const { confinedCompare } = await import("./confined-compare.ts");
    const { installBuild } = await import("./builds.ts");
    const { judge } = await import("./judge.ts");
    const { result: to, work } = foldersIn(root);
    const part = needed("PART");
    const assembled = load<Assembled>(received(root, "assembled"), "assembled");
    const finding = await installedFor(part, findingIn(root), assembled);
    const result = await checkPart(finding, assembled, part, {
      ...(await project()),
      ...{ folder: join(work, "part"), install: installBuild, shares: SHARES },
      ...{ compare: confinedCompare(WATCH), judge },
    });
    mkdirSync(to, { recursive: true });
    writeFileSync(join(to, "result.json"), `${JSON.stringify(cleanTexts(result), null, 2)}\n`);
    for (const { text } of result.objections) say(text);
    say(`${part}: ${result.result ?? (result.objections.length ? "broken" : "fine")}`);
  },

  /** Puts the results together. Runs nothing of others. */
  async conclude(root) {
    const { conclude, MOST_VERSIONS, partsOf, SHARES } = await import("./conclude.ts");
    const { collectResults } = await import("./results.ts");
    const { checked: to } = foldersIn(root);
    const assembled = load<Assembled>(received(root, "assembled"), "assembled");
    const collected = collectResults({
      repository: needed("GITHUB_REPOSITORY"),
      runId: Number(needed("GITHUB_RUN_ID")),
      attempt: Number(needed("GITHUB_RUN_ATTEMPT")),
      parts: partsOf(MOST_VERSIONS, SHARES),
    });
    const { results, problems } = collected;
    const checked = conclude(assembled, results, { shares: SHARES, problems });
    save(to, "checked", checked);
    for (const { text } of checked.objections) say(text);
    tell("usable", String(checked.objections.every(({ isForPerson }) => isForPerson)));
    tell("seal", sealOf(to));
  },

  /** Opens a pull request as a draft, which waits for the owner. */
  async publish(root) {
    const { publish } = await import("./publish.ts");
    const { evidenceOf } = await import("./evidence.ts");
    const { storePictures } = await import("./pictures.ts");
    const { describePullRequest, openPullRequest } = await import("./pullRequest.ts");
    const { work, watch } = foldersIn(root);
    const { verdict, cause } = findingIn(root);
    const proposal = load<Proposal>(received(root, "proposal"), "proposal");
    const checked = load<Checked>(received(root, "checked"), "checked");
    const sha256 = needed("CHECKED_SHA256");
    const head = (await git("rev-parse", "HEAD")).trim();
    if (checked.base !== head) throw new Error("It was checked on another commit");
    const branch = `${BRANCH}-${sha256.slice(0, 10)}`;
    const folder = join(work, "publish");
    const commit = await publish(checked, { repository: REPOSITORY, branch, folder, sha256 });
    const needsPerson = checked.objections.length > 0;
    const repair: Repair = {
      ...{ branch, commit, needsPerson },
      ...{ checkedWith: checked.checkedWith, details: checked.details, flags: checked.flags },
      files: checked.files,
      ...{ seconds: proposal.seconds, dollars: proposal.dollars },
      ...(proposal.description && { description: proposal.description }),
      ...(needsPerson && { rejected: checked.objections.map(({ text }) => text).join("\n") }),
    };
    const index = { GIT_INDEX_FILE: join(folder, "pictures.index") };
    const gitWithIndex = gitIn(
      (command, options) => run(command, { ...options, environment: { ...process.env, ...index } }),
      REPOSITORY,
    );
    const pictures = await storePictures(gitWithIndex, verdict, join(watch, "pictures"));
    if (pictures) await git("push", "origin", `${pictures.commit}:refs/heads/${branch}-pictures`);
    const pictureUrl = (path: string): string | undefined => {
      const name = pictures?.names.get(path);
      const place = `${needed("GITHUB_REPOSITORY")}/${pictures?.commit}`;
      return name && `https://raw.githubusercontent.com/${place}/${name}`;
    };
    const evidence = evidenceOf(verdict, checked, await supportedVersions(git, "HEAD"));
    const text = describePullRequest(verdict, cause, repair, { evidence, pictureUrl });
    say(await openPullRequest(REPOSITORY, branch, text));
    say("It waits for the owner");
  },
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [name = "", folder = ""] = process.argv.slice(2);
  const stage = Object.hasOwn(STAGES, name) ? STAGES[name] : undefined;
  if (!stage || !folder)
    throw new Error(`Usage: stage.ts <${Object.keys(STAGES).join("|")}> <folder>`);
  if (!existsSync(folder)) mkdirSync(folder, { recursive: true });
  try {
    await stage(resolve(folder));
  } catch (error) {
    // May quote what others wrote, too.
    say((error as Error).stack ?? String(error));
    process.exitCode = 1;
  }
  // A search whose time was up has left a Home Assistant running, which ends with this process.
  process.exit();
}
