import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/**
 * Makes the workflow with which everything after `watch` is tried on GitHub, without a key and without a
 * pull request. It is made from the real one, so that both have the same steps: every difference stands
 * here, and a test fails when the file was not made again. What is to be tried lies beside this file.
 */
const placeOf = (path: string): string => fileURLToPath(new URL(path, import.meta.url));
export const SOURCE = placeOf("../../../.github/workflows/night-watch.yaml");
export const TRIAL = placeOf("../../../.github/workflows/night-watch-trial.yaml");

/** No key of anybody. It only has to look like one to `key-proxy.ts` and `key-scan.ts`. */
export const KEY = "made-up-key-of-the-trial-0123456789";
export const API_PORT = 8788;
const API = `http://127.0.0.1:${API_PORT}`;
const PROGRAMS = "scripts/nightwatch/trial";
const ROOTS = "/usr/lib/night-watch";

const HEAD = `# Made by ${PROGRAMS}/workflow.ts from night-watch.yaml: change that one and run
#   node ${PROGRAMS}/workflow.ts
# Tries everything after \`watch\`, with a made-up finding, a made-up key and a stand-in for the API. It names no
# secret and no environment and may write nothing, so it can neither spend anything nor open a pull request.
name: Trial of the night watch

on:
  push:
    branches: [trial/night-watch]
  workflow_dispatch:

`;

function partOf(source: string, pattern: RegExp): string {
  const found = pattern.exec(source)?.[1];
  if (!found) throw new Error(`The night watch has changed: there is no ${pattern.source}`);
  return found;
}
const upload = (source: string): string => partOf(source, /uses: (actions\/upload-artifact@.*)/);
const download = (source: string): string =>
  partOf(source, /uses: (actions\/download-artifact@.*)/);
/** How a night hands over its record, which is read from the log again at the end of the trial. */
const recordIn = (source: string): string =>
  partOf(source, /^( {6}- name: Hand over the record\n[^]*?)(?= {6}- name: Show the night\n)/m);
/** Checkout, Node and packages, as the real jobs have them. */
const setupIn = (source: string): string =>
  partOf(source, /^ {2}conclude:\n[^]*?^ {4}steps:\n([^]*? {6}- run: npm ci .*\n)/m);

const watchJob = (
  source: string,
): string => `  # Stands for \`watch\`: a break that is none, between the two builds of a real night.
  watch:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
    outputs:
      broken: \${{ steps.watch.outputs.broken }}
      seal: \${{ steps.watch.outputs.seal }}
    steps:
${setupIn(source)}      - id: watch
        run: node ${PROGRAMS}/finding.ts "$FOLDER"
        env:
          GH_TOKEN: \${{ github.token }}
      - uses: ${upload(source)}
        with:
          name: watch
          path: |
            \${{ env.FOLDER }}/watch/finding.json
            \${{ env.FOLDER }}/watch/pictures/**/*.png
          if-no-files-found: error
          retention-days: 7
${recordIn(source)}
`;

const BEFORE_CLAUDE = `      # Before Claude works, its user tries what it must not be able to do outside of the sandbox.
      - name: Put the trial of the limits before Claude
        run: |
          folder=scripts/nightwatch/claude-code/node_modules/@anthropic-ai/claude-code-linux-x64
          mv "$folder/claude" "$folder/claude-itself"
          install --mode=755 ${PROGRAMS}/claude.sh "$folder/claude"
`;

const STAND_IN = `      - name: Start the stand-in for the API
        run: |
          mkdir --parents "$FOLDER/trial"
          ${ROOTS}/node ${ROOTS}/${PROGRAMS}/api.ts > "$FOLDER/trial/api.log" 2>&1 &
          curl --silent --show-error --fail --retry 20 --retry-connrefused --retry-delay 1 ${API}/
`;

const afterTake = (source: string): string => `      - name: Take what was tried
        if: always() && steps.take.outcome != 'skipped'
        run: |
          # shellcheck disable=SC2024
          sudo cat /home/night-watch-claude/limits.txt > "$FOLDER/trial/limits.log"
          left=$(sudo cat /home/night-watch-claude/left-behind.txt)
          if sudo test -e /home/night-watch-claude/from-inside.txt; then
            echo "POSSIBLE: write to the home folder from inside" >> "$FOLDER/trial/limits.log"
          fi
          if [ -e "/proc/$left" ]; then result=POSSIBLE; else result=refused; fi
          echo "$result: go on after the end" >> "$FOLDER/trial/limits.log"
          if grep '^| stopped: ' "$FOLDER/trial/api.log"; then
            echo "::error::A tool of Claude has failed, so the trial has stopped. The line above says why."
            exit 1
          fi
      - if: always()
        uses: ${upload(source)}
        with:
          name: trial-limits
          path: \${{ env.FOLDER }}/trial/*.log
          retention-days: 7
`;

const BEFORE_PUBLISH = `      # Its token may not write anyway. What is pushed goes to a folder, and \`gh\` only writes down what it is told.
      - name: Put stand-ins for the repository and for gh in place
        run: |
          mkdir --parents "$FOLDER/trial/bin"
          git clone --quiet --bare . "$FOLDER/trial/repository.git"
          git remote set-url origin "$FOLDER/trial/repository.git"
          install --mode=755 ${PROGRAMS}/gh.sh "$FOLDER/trial/bin/gh"
          echo "$FOLDER/trial/bin" >> "$GITHUB_PATH"
`;

const afterPublish = (source: string): string => `      - name: Look at what was pushed
        run: git -C "$FOLDER/trial/repository.git" for-each-ref --format='%(refname:short)' refs/heads/fix | tee "$FOLDER/trial/branches.txt"
      - uses: ${upload(source)}
        with:
          name: trial-pull-request
          path: |
            \${{ env.FOLDER }}/trial/pull-request.json
            \${{ env.FOLDER }}/trial/branches.txt
          if-no-files-found: error
          retention-days: 7

  # Says whether all of it went as it should, and shows the pull request that would have been opened.
  outcome:
    needs: [watch, known, propose, assemble, test, conclude, publish]
    if: always()
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
      # To read the records of this trial from the logs, as the next night would.
      actions: read
    steps:
${setupIn(source)}      - uses: ${download(source)}
        with:
          path: \${{ env.FOLDER }}/found
      - run: node ${PROGRAMS}/outcome.ts "$FOLDER/found"
        env:
          NEEDS: \${{ toJSON(needs) }}
          GH_TOKEN: \${{ github.token }}
`;

/** Changes one thing. It has to be there as often as expected: otherwise the real one has changed. */
function change(text: string, from: string, to: string, times = 1): string {
  const found = text.split(from).length - 1;
  if (found !== times) throw new Error(`Found ${found} times instead of ${times}: ${from}`);
  return text.replaceAll(from, () => to);
}
const addBefore = (text: string, step: string, added: string): string =>
  change(text, step, `${added}${step}`);

export function trialOf(source: string): string {
  let start = partOf(source, /(^permissions: \{\}\n[^]*?^jobs:\n)/m);
  // A trial that waits would take the place of a night that waits.
  start = change(start, "group: night-watch\n", "group: night-watch-trial\n");
  // With the comment above it.
  let jobs = partOf(source, /(^ {2}# Asks whether a repair [^]*$)/m);
  jobs = change(jobs, "    environment: night-watch\n", "");
  jobs = change(jobs, "${{ secrets.ANTHROPIC_API_KEY }}", KEY, 3);
  // Real runs may go on at the same time, so nothing is asked about what they have spent.
  jobs = change(jobs, "          FIRST_RUN: ${{ inputs.first-run }}\n", "");
  jobs = change(
    jobs,
    'node scripts/nightwatch/stage.ts costs "$FOLDER"\n',
    'mkdir --parents "$FOLDER/costs" && touch "$FOLDER/costs/runs.jsonl"\n',
  );
  jobs = change(jobs, "key-proxy.ts 5 >", `key-proxy.ts 5 ${API} >`);
  jobs = change(jobs, "contents: write\n      pull-requests: write\n", "contents: read\n");
  jobs = addBefore(jobs, "      - name: Give Claude a user of its own\n", BEFORE_CLAUDE);
  jobs = addBefore(jobs, "      - name: Make up the word that the proxy asks for\n", STAND_IN);
  jobs = addBefore(
    jobs,
    "      # Also shows the logs of Claude and of the proxy.",
    afterTake(source),
  );
  jobs = addBefore(jobs, "      - run: |\n          git config user.name ", BEFORE_PUBLISH);
  return `${HEAD}${start}${watchJob(source)}${jobs}${afterPublish(source)}`;
}

if (import.meta.main) writeFileSync(TRIAL, trialOf(readFileSync(SOURCE, "utf8")));
