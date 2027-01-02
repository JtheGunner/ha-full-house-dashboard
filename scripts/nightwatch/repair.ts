import { join, resolve } from "node:path";
import { BudgetReached } from "./budget.ts";
import { check, type CheckOptions } from "./check.ts";
import { propose, type ProposeOptions } from "./propose.ts";
import { publish } from "./publish.ts";
import { BASE, save, type Checked, type Proposal } from "./stages.ts";
import type { Cause, Repair, Verdict } from "./types.ts";

export interface RepairTarget
  extends Omit<ProposeOptions, "limits" | "earlier">, Omit<CheckOptions, "folder"> {
  branch: string;
  /** Branches, tags or commits on which the same repair is checked as well, such as the last release. */
  alsoOn?: string[];
  attempts?: number;
  /** For each attempt, without the checks. */
  limits?: { seconds: number; dollars: number };
}

const ATTEMPTS = 3;
const LIMITS = { seconds: 40 * 60, dollars: 5 };

const needsPerson = ({ objections }: Checked): boolean =>
  objections.length > 0 && objections.every(({ isForPerson }) => isForPerson);

const reasonOf = (checked: Checked): string =>
  [
    ...(needsPerson(checked) ? ["A person has to decide"] : []),
    ...checked.objections.map(({ text }) => text),
  ].join("\n");

/**
 * Lets Claude repair what is broken and checks the result, up to three times: all stages one after the
 * other on one computer. Returns a commit on a branch of the repository; nothing is pushed.
 */
export async function repair(
  verdict: Verdict,
  cause: Cause,
  target: RepairTarget,
): Promise<Repair> {
  const { branch, base = BASE, alsoOn = [], attempts = ATTEMPTS, limits = LIMITS } = target;
  const { repository, run } = target;
  const folder = resolve(target.folder);
  const finding = { verdict, cause };
  const result: Repair = {
    ...{ branch, commit: "", checkedWith: [], rejected: "Nothing was tried" },
    ...{ seconds: 0, dollars: 0, attempts: 0 },
  };
  let earlier: ProposeOptions["earlier"];
  let proposal: Proposal | undefined;
  let description: Proposal["description"];

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const place = join(folder, `attempt-${attempt}`);
    try {
      proposal = await propose(finding, { ...target, base, folder: place, limits, earlier });
    } catch (error) {
      if (!(error instanceof BudgetReached)) throw error;
      if (!result.commit) result.rejected = `${error.message} Before that: ${result.rejected}`;
      break;
    }
    save(place, "proposal", proposal);
    result.attempts = attempt;
    result.seconds += proposal.seconds;
    result.dollars += proposal.dollars;
    description = proposal.description ?? description;

    const checked = await check(
      finding,
      { ...proposal, description },
      {
        ...target,
        base: proposal.base,
        folder: place,
      },
    );
    save(place, "checked", checked);
    earlier = { patch: proposal.patch, reasons: checked.objections.map(({ text }) => text) };
    const isFine = !checked.objections.length;
    // What the branch holds stays, with all that was said about it: a later attempt that is turned down
    // is another change.
    if (result.commit && !isFine && !needsPerson(checked)) continue;
    Object.assign(result, {
      ...{
        description,
        flags: checked.flags,
        files: checked.files,
        needsPerson: needsPerson(checked),
      },
      ...{ checkedWith: checked.checkedWith, details: checked.details },
    });
    // What a person is to look at is kept under the name of the branch, everything else is not.
    if (isFine || result.needsPerson)
      result.commit = await publish(checked, {
        ...{ repository, branch, run, folder: place },
        ...{ sha256: checked.sha256, allowed: target.allowed },
      });
    if (isFine) {
      delete result.rejected;
      break;
    }
    result.rejected = [
      reasonOf(checked),
      ...(proposal.problem ? [`The work ended early: ${proposal.problem}`] : []),
    ].join("\n");
  }

  if (!result.rejected && proposal)
    for (const [index, ref] of alsoOn.entries()) {
      const place = join(folder, `also-${index + 1}`);
      const checked = await check(finding, proposal, { ...target, base: ref, folder: place });
      save(place, "checked", checked);
      const ownBranch = `${branch}-on-${ref.replace(/[^\w.-]+/g, "-")}`;
      const commit = checked.objections.length
        ? undefined
        : await publish(checked, {
            ...{ repository, branch: ownBranch, run, folder: place },
            ...{ sha256: checked.sha256, allowed: target.allowed },
          });
      (result.alsoOn ??= []).push({
        ref,
        checkedWith: checked.checkedWith,
        ...(commit ? { branch: ownBranch, commit } : { rejected: reasonOf(checked) }),
      });
    }
  return result;
}
