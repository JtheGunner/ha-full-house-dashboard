# The night watch

Runs the whole dashboard with the Home Assistant that is being made. What breaks is found, explained and repaired as a pull request before the version comes out. It runs every night, see [On GitHub](#on-github).

```text
builds -> watch -> judge -> cause -> repair -> report
```

| Step   | File in `scripts/nightwatch/` | What it does                                                                                                                                    |
| ------ | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| builds | `builds.ts`                   | Finds and installs releases, betas and the builds of each night, which are not on PyPI                                                          |
| watch  | `watch.ts`                    | Shows a subject in two builds, runs the browser tests, and notes what differs: what is missing, errors, looks, reactions                        |
| judge  | `judge.ts`                    | Tells a break from a change that Home Assistant made on purpose, and from a failed run                                                          |
| cause  | `cause.ts`                    | Halves the nights between the last good and the first bad build and names the commits                                                           |
| repair | `repair.ts`                   | Lets Claude repair it in a worktree, checks the result with the new, the pinned and the lowest supported version, and turns down loosened tests |
| night  | `night.ts`                    | Runs the steps up to the cause for one night. It repairs nothing                                                                                |
| report | `report.ts`                   | Keeps one record of each night, and says which nights count, with what the next one is compared, and what the page of a run shows               |
| past   | `past.ts`                     | Reads the records of earlier nights from GitHub                                                                                                 |

The steps hand each other the types in `types.ts`. A **subject** is this dashboard or any other card, so that the steps can be tested with real breaks of other projects.

## Rules

- A difference in the looks alone is not a break: Home Assistant changes its looks on purpose. A control that is there and does nothing is one.
- A run that fails for another reason, such as a download, is repeated and never reported as a break. A break counts only when two runs that did not fail show it; three are made at most.
- A browser test that fails with both builds shows nothing. It is named, in the verdict and in the pull request, and not counted as passed.
- A repair counts only when the dashboard looks and reacts the same with the new and the lowest supported version (`hacs.json`). A loosened, skipped or deleted test turns it down.
- The result is a pull request, always as a draft. **Every repair waits for the approval of the owner** before it goes to `main` and into a release. Nothing merges or releases by itself.
- No data of a real home: only the invented home of the browser tests is shown, and its pictures are the only ones kept.

## Cause and repair

`findCause` halves first between core and frontend, then the nights between the last good and the first bad build, and ranks the commits in between by what the finding names. A build that cannot be judged is passed over, never counted as good or bad. Browser tests run in the search only when one of them was the break, and only those. The break is written down before the search begins. After an hour at most the whole search ends, with what it has by then.

`repair` goes through stages that hand each other only files (`stages.ts`), so that each can be a job of its own with its own rights:

| Stage    | File            | May                                                                           | Leaves                                                                |
| -------- | --------------- | ----------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| propose  | `propose.ts`    | Sign in to Claude, read the repository; on GitHub starts no Home Assistant    | `proposal.patch`, `proposal.json`                                     |
| assemble | `assemble.ts`   | Build the bundle in the sandbox; runs neither the repair nor Home Assistant   | `assembled.patch` with the built file, `assembled.json` with its hash |
| test     | `check-part.ts` | Run the repair in the sandbox and Home Assistant, without secrets             | How its part went, and nothing else                                   |
| conclude | `conclude.ts`   | Read the results; a part that is missing or about another patch turns it down | `checked.patch`, `checked.json`                                       |
| publish  | `publish.ts`    | Write to the repository; runs nothing of the patch, not even a hook           | A commit with exactly the files that were assembled                   |

`repair.ts` runs all of them on one computer (`check.ts` the three in the middle), and tries again with the reasons when a proposal is turned down. On GitHub every stage is a job instead (`stage.ts`), so `repair` itself is there for the final exam, see [The exam](#the-exam).

What decides:

1. `guard.ts` turns down changes to anything but sources, tests and their setup, and loosened, skipped or deleted tests. What may be right but needs a look becomes a flag, and so does every new place where code could do harm, with its line (`harm.ts`, see below).
2. The bundle is built anew; a built file in the patch is not used.
3. Format, lint, types and unit tests pass.
4. **The original tests** pass over the repaired sources. A repair that passes only with changed tests needs a person.
5. The comparison and the browser tests are fine with the new, the pinned and the lowest supported version.
6. New and changed browser tests are also run as they are now, with each of these versions, and have to pass. That holds even when one of them fails as it was before, which a person then decides about. One that fails is run again, alone, and counts when it passes then. One that fails twice, and also failed before the repair with both builds, is left out. The pull request names those, and the ones that were skipped while they ran, for nothing is known about what they test. Of the tests as they were before, one that says itself that it is not for this case, such as a test for a phone on a wide screen, is neither named nor counted when it does so before and after the repair. One that only the repair makes skip is a failure. The pull request says that the repair was reported to work only when all of that was run and passed.

A run of tests whose end does not fit its report, such as a signal or a code without a failed test, counts as failed.

**What the checks do not show.** They show that the dashboard still works, not that the new code is harmless. Code that runs in the process of a test can always lie to it: it can write a good report and end as if all had passed. It can also wait for a day on which nobody tests. That is why a person reads every repair. `harm.ts` helps with that, and **only points at the lines to read first; it proves nothing**, and a line without a flag still has to be read. Its rule is coarse on purpose. It names every new or changed statement that imports something other than a source of ours that was there before, reaches a member by a name in brackets, uses a name that the file does not make itself, reaches for something that sends, holds the sign-in, waits, hides or changes the page (`WATCHED`), holds an address, or cannot be read. Members that are only new to the file are named last, as less important, and when there are too many, only their file and line are given. Not named are, among others:

- a changed number or text in a variable that a condition elsewhere compares with: each statement, or the head of an `if`, a loop or a function, is read on its own,
- another use of a member that the file used before, unless it is in `WATCHED`,
- what a function of ours that was there before does with what it is now given,
- an own function or object that stands for something foreign since before the change, under another name,
- a use of something that waits or sends by way of a package, whose name says nothing,
- what only types say, for they are gone when it runs; and changes of files that are no code. The project brief and the changelog are flagged as a whole, for agents follow the one and the other becomes the notes of a release.

The pull request lists every file that is changed.

**Sandbox.** Everything that a repair contains runs through `confined-run.ts`: in a new folder with a copy of the source and a home folder of its own, which is the only place it can write to. It cannot read the home folder or any temporary folder, apart from the programs that it needs and the links that lead to them, has no secrets and reaches no other computer. Whatever it starts ends with it, and only plain files are taken from it. A Mac uses `sandbox-exec` and `/usr/bin/python3`, Linux `bwrap` (package `bubblewrap`). Without one of them nothing is run. On a Mac it still reaches services of the same computer.

**Costs.** Each attempt has a limit of 5 dollars and 40 minutes, a break three attempts and 15 dollars, a calendar month (UTC) 30 dollars. `budget.ts` writes each run to a file before it starts, with the most it may cost, and replaces that by the real costs afterwards. A run that could exceed the month or the break does not start. Each line has marks of its break: the build it began with and every thing it breaks. Runs within 60 days that share a mark are about the same break.

**The pull request.** It is made so that the owner can decide in a few minutes: first what to look at, with the lines, then what broke, with pictures where the looks changed, what was changed in the words of Claude, every changed file, the results for each version, and what the checks have reported and what they cannot show (`evidence.ts`). The finding, the pictures and every result come from jobs that ran Home Assistant and the repair. They are worded as reports, for they could be false. The title is made of letters, digits and a few harmless signs (`title.ts`), so that it gives GitHub no order. The pictures show Home Assistant before and after its change, without the repair. An `unclear` or `fine` verdict never leads to a repair.

## On GitHub

[`night-watch.yaml`](../.github/workflows/night-watch.yaml) has a job for each stage (`stage.ts`). It starts every day at 05:17 UTC, on `main` alone, and by hand. Home Assistant's builds of a night were ready by 03:00 UTC in 40 nights that were looked at; from 05:00 on a missing one is said. GitHub can start a schedule late, and switches it off when a public repository had no activity for 60 days.

**Without the key** a night is watched all the same, and nothing is spent. Only a break needs the key: then the first step of `propose` ends the run and says what is missing.

Before it can repair anything, the owner

1. creates an API key of Anthropic in a **workspace of its own with a limit of 30 dollars a month**. This is the limit that always holds, whatever goes wrong here;
2. creates the environment `night-watch` (Settings → Environments), allows it **only for the branch `main`**, and puts the key there as the secret `ANTHROPIC_API_KEY`, not as a secret of the repository;
3. allows GitHub Actions to create pull requests (Settings → Actions → General);
4. keeps `main` protected: the ruleset that requires the checks stays on, and no app or workflow is on its list of those who may bypass it. `publish` may write to the repository, so this is what keeps a mistake there from `main`. Add a ruleset for the tags `v*` as well that lets nobody but the owner create, move or delete one, for a tag makes a release;
5. lets GitHub wait for an approval before it runs workflows for the pull requests of **all** contributors from outside, not only of new ones (Settings → Actions → General). Such a pull request runs code of others on GitHub.

Nothing has to be started by hand: the schedule repairs from the first night on. `first-run` is only for a history with gaps, see below. A run by hand takes the place of a night that waits in the queue, for GitHub keeps only one waiting run. So start none while another one runs.

The environment has to exist **before** the first start, limited to `main`: GitHub makes a missing one by itself when a job names it, and that one is open to every branch. Until the key is there, the workflow can be tried without: the first step of `propose` then ends the job and says what is missing. Such a run has spent nothing and does not stop the next one.

**The key.** Claude reads what others wrote, such as release notes and changes, so it never gets the key. `key-proxy.ts` runs as a user of its own, adds the key and lets through nothing but requests for messages to `api.anthropic.com`. `key-proxy-request.ts` names every field and kind of content that such a request may have, and builds the request that is sent on from those alone; anything else is refused and its name is in the log, above all what would make the API fetch an address or run a tool. Whoever asks has to know a word that is made for each run: Claude Code has it, the commands it runs do not. Claude has no web and may not read `/proc`, and its commands reach no other computer. They cannot write to the repository either, not even to the part that belongs to its worktree: git takes settings from there that can name programs. Before anything leaves the job, `key-scan.ts` looks for the key in every file and in the log: as it is, in base64, as hex, encoded for an address, and backwards. That is a second line of defence only: a key that is hidden in another way is not found.

**Should Claude get out of its sandbox**, it is a third user, `night-watch-claude`, which has no `sudo`, can get no other rights and cannot read the memory or the variables of the proxy, or of the program that runs the job and knows the key as well. It works in a copy of the repository. It can write to no program that runs later: those, and Node itself, are copied to `/usr/lib/night-watch` before, where only root can write. All it starts is one group of processes, which is ended as a whole; when anything is left, the job fails. Then the proxy lets nothing more through and says what was spent, and `take.ts` takes what that user left: plain files only. What it says about the costs is not used: the record gets one line with what the proxy has counted, 5 dollars at most. When the proposal holds a link or the proxy gives no such number, nothing leaves the job. A proposal with a packed file, which nobody can look through, is not handed on, but the costs are. A hole in Linux itself would still lead to the key; the limit of its workspace holds even then.

**When Claude is never answered**, because the API refuses the key, the proxy does not know a field of a new Claude Code, or nothing was asked at all, the same would happen every night. So the job `propose` ends red. The last refusal stands as an error on the page of the run, such as `401: The API refused: authentication_error`, and the log of the proxy has the rest. Such a run counts as no attempt, as long as it cost nothing. Its record is handed on, so the next run can start once the reason is gone.

**When a limit is used up**, of the month or of the break, `propose` ends before the proxy starts. The error on the page of the run names the limit and what was spent, and says that this run has spent nothing.

**When a repair of the same break waits already**, the job `known` finds its open pull request, and `propose` is left out: no key, no costs, and a notice with the address. Each pull request says in its last line, which is not shown, which break it is about, by the same marks as the record of the costs. Only those from a branch `fix/night-watch-…` of this repository count. This job alone may read pull requests. When GitHub does not answer, it ends red and nothing is spent. One shared mark is enough to wait. When more is broken than the open pull requests of this break name, a warning on the page of the run lists it: that is repaired only after they are merged or closed. A pull request names the first 50 things only; when its list is full, the warning says instead that it is not known whether the rest is repaired there as well. Close the pull request to let the next night try again.

**The system.** Every job names `ubuntu-24.04`, because `ubuntu-latest` changes by itself. It became Ubuntu 26.04, whose package `apparmor` has the profile `bwrap-userns-restrict`. That takes all capabilities from whatever `bwrap` starts, also in a user namespace of its own, and the setting `kernel.apparmor_restrict_unprivileged_userns` does not lift it. The commands of Claude need such a namespace inside the first one (`apply-seccomp`), so each of them failed. Ubuntu 24.04 does not install that profile.

Before the proxy starts, `sandbox-check.ts` therefore lets Claude Code run one harmless command in its sandbox, as the same user and with the limits of the real run. The program itself answers in place of the API, so this needs no key and costs nothing. If it fails, `propose` ends red with what the command said.

Renew the system when GitHub announces the end of this image ([actions/runner-images](https://github.com/actions/runner-images)), and not before: change every `runs-on` in `night-watch.yaml` and in `trial/workflow.ts`, make the trial again and run it. If that check fails then, lift only the profile that is in the way.

**The costs.** Before a request goes on, the proxy sets aside the most that it can cost, and refuses it when a run could exceed 5 dollars with it. It counts a token for each byte, and 2,000 for what the API adds. Usual text has three or four bytes for a token, so a long conversation ends earlier than it would have to, but never costs more. What a request did cost takes the place of that amount once the API says so. `costs.ts` takes the record of the runs only from an earlier run of this workflow on `main` of this repository, and checks each line. Any job of a run could leave or replace that file, so the job `propose` writes its hash into its own log, and only that one counts. A record also has to go on from the one before it. Logs and archives are fetched by `github-answer.ts`, not by `gh`, which since 2.108 refuses an answer with the colours of a log. They lie in a storage of GitHub, which does not get the token.

A run that could not spend anything is passed over: `propose` was skipped, or was stopped before it had a computer or before the proxy started, or the run ended before there was such a job. This is asked of GitHub for every attempt of a run, and counts only when its answer is complete: the run has ended, all its jobs are named, and the list of steps has its end. The search goes back 61 days, as long as a break is remembered. A job without a single step counts as one that had no computer only if GitHub names none for it. Any other run without a record, or with one that is not understood, ends it: nothing more is spent until a person has looked. To go on, delete the run that left no record, after looking up in the Console what it cost. **Deleting a run also takes its costs and its attempt out of the count**, for the month and for the break; then only the limit of the workspace still covers them. A run that is repeated spends nothing either: start a new one instead.

**When no run has left a record**, as in the first nights, the schedule begins by itself if it is certain that nothing was spent: GitHub numbers the runs of a workflow from 1, on every branch, and every number has to be there, back to the first run or for 61 days, each run on `main` being one that could not spend anything. If a number is missing, because somebody deleted a run, nothing is spent. Then start it by hand with `first-run` ticked, if you know that the missing ones have cost nothing. Once a run has left a record, the next ones go on from that. If the run with `first-run` has nothing to repair, it leaves none, and the next break needs it again.

**Where code of others runs.** Packages run code while they are installed, and Home Assistant is code of others itself. Both happen only in `watch` and `test`, which have no secret but a token that can read this public repository. The job with the key neither installs nor starts Home Assistant: Claude gets its source to read. In the others only the core is built from source, and six packages that nobody publishes ready to use (`BUILT_FROM_SOURCE` in `builds.ts`). Nothing is taken from a cache, neither here nor in the workflows whose checks decide about a merge (`ci.yaml`, `browser-tests.yaml`), and the versions of Node, uv and Claude Code are fixed, the latter with the hashes in `scripts/nightwatch/claude-code/`.

**What the jobs hand over.** Every job can replace the files of another one. So each tells GitHub itself a hash of what it leaves (`handover.ts`), which no other job can change, and the next one compares. The patch, its hash and the built file come from `assemble`, where no code of others runs, and `publish` looks again at what the patch changes (`guard.ts`).

A seal would not do for the sixteen parts of `test`, as a job with many parts has one output for all. Their results are bound to the job that made them in the same way as the record of the costs (`artifacts.ts`): that job writes the hash of its file into its own log, GitHub says that the job and its upload went well, and `conclude` compares. A part that is missing, doubled, unknown, not understood or not bound counts as not passed.

Every value that comes from another job is checked before it is used (`finding.ts`): known fields only, known repositories, hashes, builds and pictures in their folder, limited lengths, and no characters that cannot be seen. A finding that is not as it should be stops the run; nothing is left out without a word. In the pull request all such texts stand as code, so they mention nobody and link nowhere. To watch a card of another repository, add its repository to `REPOSITORIES` there.

What stays possible:

- Home Assistant could forge the record of its night, `night.json`, for it runs in the same job. That record decides only with which build the next nights are compared (`past.ts`), and only after every field that is used was checked. A forged one could hide a break until the next Sunday, or cost another search or attempt. On Sundays the calendar decides, not a record: the pinned release is taken, also while a break is open. **The record also sets the reference for the check of a repair**: the good build of the finding comes from it, and `check-part.ts` compares the repaired dashboard with the new version against that one. With a forged one, a repair could be compared with a build that has the break as well. The pull request names both builds. The record has no part in the costs, which come from the job `propose`.
- Home Assistant could forge what `watch` found. Then Claude works on a break that is none, which costs an attempt, and a person sees the result. A hostile build could do so **every night with another break**, and use up the limit of the month; no open pull request stops that, for each one is about something else. More than that limit it cannot cost.
- **Each part of `test` runs the repair and Home Assistant itself, and can therefore lie about its own part**, and say that a broken repair works. It cannot speak for another part, and it cannot change what is handed over, nor what is flagged. This is why the owner reads the change.

Texts of others are never part of a command.

- The fields are those of the Claude Code that the workflow installs. With a newer one, look at the log of the proxy first.
- It makes one attempt for each run. The reasons of a check that failed are not handed to another one yet. A break whose repair was turned down is tried again the next night, until its three attempts are used up. While its pull request is open, it is not.
- GitHub starts no checks for a pull request that is opened with the token of a workflow. Close and open it again before you merge it.
- The artifacts of a public repository can be downloaded by anybody who is signed in: the findings, the patch and the costs. The pictures of a pull request are in a branch of their own, which ends in `-pictures`; delete it together with the other one.
- On Linux the commands of Claude do not reach the browser that is started for them, so Claude cannot run browser tests there. The check runs them all the same.
- The checks are sixteen jobs at the same time: one for format, lint, types and unit tests, and for each of the three versions one for the looks and four for the browser tests (`partsOf` in `conclude.ts`). One pass of all browser tests takes about half an hour on GitHub, so each of these jobs needs about a quarter of that twice, before and after the repair.

**How long `watch` takes.** It may run for 355 minutes, its step that watches for 340; GitHub ends every job after 360. What was known by then is handed over and shown all the same.

| Part                                     | Usual, in minutes | At most                  |
| ---------------------------------------- | ----------------- | ------------------------ |
| Setup of the job                         | 1 to 5            | 10                       |
| Finding and installing both builds       | 6                 | 20 together              |
| Rounds of the comparison, three at most  | 2 x 10            | 3 x 16                   |
| Browser tests: all, and the failed twice | 30 and a few      | 3 x 90                   |
| Together                                 | about 65          | 348                      |
| Search for the cause                     | up to 60          | what is left, 60 at most |

One pass of all browser tests took 27 to 30 minutes in five runs of `browser-tests.yaml` on GitHub on 2 January 2027, its four jobs added up; 90 is the limit of one pass (`playwright-tests.ts`), which it can reach when many tests fail. The times of the builds and of the comparison are **from a busy Mac, not from GitHub**, and the setup and the comparison have no limit of their own, except for the five minutes in which the nights before are read, which are part of the setup. A build has 10 minutes for all its downloads and programs together (`INSTALL_MINUTES` in `builds.ts`); then it counts as one that cannot be had. Both builds together, with every older good one that is tried and every second try, have 20 minutes (`BUILDS_MINUTES` in `night.ts`). After that no other one is tried, and the night does not count. Should everything take its longest, nothing is left for the search, and the break is reported without a cause. The search ends as a whole, with its clones and commits, at least 5 minutes before the step does (`searchSeconds` in `cause.ts`). The break itself is written down before it begins.

## A trial without a key

Everything after `watch` needs a break, so it can go unused for weeks. [`night-watch-trial.yaml`](../.github/workflows/night-watch-trial.yaml) tries it on GitHub, from `known` to `publish`. It starts on a push to the branch `trial/night-watch`, and by hand once it is on `main`.

**It has the same steps.** `trial/workflow.ts` makes the file from `night-watch.yaml` and holds every difference; a test fails when both no longer fit. After a change to `night-watch.yaml`, run `node scripts/nightwatch/trial/workflow.ts`.

**It can spend nothing and open nothing.** It names no secret and no environment, and its token may only read. What is made up:

| Real                  | In the trial                                                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| The finding           | `finding.ts`: a break that is none, between the pinned release and the build of last night                             |
| The key               | A made-up one, which the same steps protect and look for                                                               |
| The API               | `api.ts` on the same computer. The real Claude Code follows `script.ts` and makes a repair that changes nothing to see |
| Pushing, pull request | A folder instead of the repository, and `gh.sh`, which writes down what it is told                                     |

Before Claude Code starts, its user tries without the sandbox to get at the key, other rights, the programs that run later, the files of the job and a life after its end (`limits.sh`). Then a command of Claude tries to leave the sandbox (`inside.ts`). The last job, `outcome`, is red when anything was possible or not tried, a job failed or was left out, or no draft was asked for. Its page shows the pull request that would have been opened.

It ends with the first tool of Claude that fails, and `outcome` gives the reason. A part of `test` ends green whatever it finds, since its result is what counts. So `outcome` is also red when a part is not fine, and names the first reason of each. It then reads the record of the made-up night and the costs of this trial from the logs, as the next night would.

The trial has a queue of its own, so it neither waits for a night nor takes the place of one that waits. It begins with an empty record instead of asking what was spent. What it writes down as costs is never read by the night watch, which takes only the records of its own workflow. A trial does not show whether the real key works, what the real API answers, or whether GitHub lets the workflow open a pull request.

## The exam

At the end, somebody who did not build the night watch plays breaks to it that nobody has seen. Nothing of it runs on GitHub and nothing is pushed. Each case is one call of `repair` on one computer, from a fresh state:

1. Make a new, empty folder for the case somewhere in the home folder, which the sandbox hides, with a clone of the subject in it that ends at the commit to start from: without the later history and without a remote. Install its packages and build it. Never use the folder of another case.
2. Get the finding as `stage.ts watch` does, with the two builds of the case: `compare`, `judge`, then `findCause`. `findCause` asks GitHub for the commits of Home Assistant, and for nothing about the subject.
3. Call `repair` with everything in that folder, a record of costs of its own, and `isSealed`:

```ts
const result = await repair(verdict, cause, {
  subject, // its `bundle` lies in the clone
  repository: join(place, "clone"),
  base: "HEAD",
  branch: "exam",
  folder: join(place, "work"),
  budget: { file: join(place, "runs.jsonl") },
  isSealed: true,
  install: installBuild,
  compare: confinedCompare(WATCH), // the path of `watch.ts`
  judge,
});
```

`isSealed` keeps Claude's commands from the history of the clone, and with it from every other branch. They reach no other computer in any case, and Claude has no web, so a solution cannot be looked up. Nothing is remembered from one case to the next: Claude Code starts without a session and without the settings of the person, and only the installed builds are shared. An own record also means that the limits of the month and of a break begin anew with each case, so count the cases first: each can cost 15 dollars.

The result is a branch in the clone with `result.commit`, or `result.rejected` with the reason. What each stage has left is in `work/attempt-1` and so on.

## Builds

```sh
node scripts/nightwatch/builds.ts list 2026-12-15      # since a day, 30 days without one
node scripts/nightwatch/builds.ts install nightly-20270101
```

`list` names every night without a build and why, and fails when it is the last one. An older build is never taken instead.

| Name                                   | What is installed                                                                |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| `2026.12.2`, `2027.1.0b0`              | The release or beta from PyPI                                                    |
| `nightly-20270101`                     | The core of that night with the newest frontend that was ready when it was built |
| `nightly-20270101+frontend-20261230`   | The same core with the frontend that `nightly-20261230` has; also with a release |
| `nightly-20270101+frontend-20261125.5` | The same core with a released frontend from PyPI; also with a release            |

- GitHub keeps the files of a night for about 90 days. A nightly needs the GitHub CLI (`gh`), signed in.
- Only what Home Assistant built itself from its branch `dev` is installed, never a build of a pull request, and only when its checksum is right.
- The packages Home Assistant fetches at its first start are installed as well, so that a failed download does not look like a break. Whatever cannot be downloaded or does not exist is an `UnavailableError`.
- The night's own package of sentences for the voice assistant is not used; the one the core asks for is.

| Variable                     | Meaning                                                                                 |
| ---------------------------- | --------------------------------------------------------------------------------------- |
| `NIGHT_WATCH_CACHE`          | Folder for builds and downloads instead of `~/.cache/full-house-night-watch`            |
| `NIGHT_WATCH_KEEP_NIGHTLIES` | Installed nightlies to keep, 10 without it; what was used within a day is never deleted |

## Watching

```sh
npm run build
node scripts/nightwatch/watch.ts 2026.12.2 nightly-20270101 # 0: fine, 1: broken, 2: unclear
```

`compare(subject, before, after, folder)` starts both builds at the same time, each with the invented home of the browser tests, a dashboard with the subject and one without it. Chromium shows them on a desktop and a phone. On a busy computer, `NIGHT_WATCH_ONE_AT_A_TIME=1` starts one after the other, which takes twice as long. `recording.json` in the folder holds everything that was seen, next to the pictures and the log of Home Assistant.

A subject can bring a second dashboard, `handMade`. Ours has one (`hand-made.ts`): cards with their own `tap_action`, which Home Assistant runs, and a card of Home Assistant inside the moment card, whose details open our popup. The dashboard that builds itself never uses these ways.

| What                 | How it is found                                                                                                                                                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What the subject is  | The elements its bundle defines. A bundle that only changes the cards of others, or hides the menu, is seen by those                                                                                                                                       |
| What it uses         | Elements, WebSocket commands, services, members of `hass`, card helpers and CSS variables are read from the bundle (`uses.ts`) and looked up in the running build                                                                                          |
| Looks                | Every text, picture, control and surface that the subject renders, by its place in the template, which is the same in every build. An element of Home Assistant is looked at from outside only: what it is made of may change                              |
| Reactions            | Each control is pressed, long, twice, with the keyboard or a finger, and dragged when it slides; entities change their state; dark mode; leaving and coming back; every field of the card editor. What counts is what follows: a service, a dialog, a page |
| What changes by luck | Two looks at the same page tell what never rests. Times and dates are not compared, `Math.random` gives the same numbers, and animations end at once                                                                                                       |

What looks like a break is watched again from the start, with both builds. Only what happens twice counts. The browser tests of this dashboard run last; a failed one is repeated, and then tried with the build before.

A page is looked at after coming from another dashboard. While a page loads, the bundle and Home Assistant race: card-mod, for example, never styles a card that was drawn before it ran, so a page just loaded differs by luck. The page itself is loaded three times in each build as well: errors, error cards, and cards without a size or their text count, but only what every load of the new build shows and none of the old one. An error in a single load is luck.

After each press that called a service, and before each dashboard, the invented home is put back to how it was (`resetHome`), so that no step is judged by what another one left.

## Judging

`judge(comparison)` applies one rule to each difference (`RULES` in `judge.ts`, each with its reason). The idea behind them:

- **On purpose:** a variable of Home Assistant has another value, something is a little larger, moved along or is worded differently. Nobody is worse off.
- **Broken:** something is gone, empty, cut, covered, unreadable or on top of something else; a colour that no variable of Home Assistant held is different; a variable that gave a colour is gone; a press does nothing, something else or more than before.
- **Only a hint:** an element that the code names but does not show, or a CSS variable without a visible effect. Many cards know the old and the new way. It is mentioned, as it often explains a break.
- **Unclear:** the run failed, or the subject did not even work with the build before. Also when a single setting of a card editor answered before and does not now, and nothing else is broken: Home Assistant builds these fields and may have changed how they are used. Such `doubts` are listed apart from the reasons, with pictures, whatever the result is. They raise no alarm and start no repair, but a person has to look. When more than half of the settings are dead, the form is broken.

`announced` lists warnings of Home Assistant about the subject, which tell of breaks to come, and `unseen` what could not be looked at.

### Limits

- Only what the given dashboard shows is watched. A card that is configured in another way can break unseen.
- At most fourteen controls (24 on the dashboard made by hand), six entities and two editors are tried per screen (`LIMITS` in `record.ts`).
- On a page that was loaded directly, colours and places are not compared, and what is missing in only some loads goes unseen.
- When a button of the invented home was last pressed is the one thing that is not put back.
- Closed shadow roots, sounds, and what needs a real device, such as a camera stream, are not seen.

## A night

```sh
npm run build
node scripts/nightwatch/night.ts                    # into ~/.cache/full-house-night-watch/nights
node scripts/nightwatch/night.ts <folder> --before 2026.12.2 --after 2027.1.0b0
```

It compares the build of last night with a good one, so that a cause is looked for in one night and not in weeks. Which one that is, `basesFor` in `report.ts` decides:

1. the build of the last night that counts and was fine; without one, the pinned release;
2. **while a break is open, the good build from before it**, until a night is fine with that one. What breaks does not become the new normal. When GitHub no longer has it, an older good one is taken, or the release that was pinned before the break, and at last the first release of the month before that build, such as `2026.12.0` for `nightly-20270105`; never a release that was pinned since, which may have the break itself, and none below the lowest supported version (`hacs.json`). Each build is asked for twice; when none can be had, the night does not count and the break stays open. So **a break can stay open for longer than the 90 days** for which GitHub keeps a nightly: releases stay on PyPI. That first release of the month was never compared with the good build, so a night that is fine against it ends the break only when an earlier night had shown the break against it. Without such a night the break stays open, until the records of its alarms are gone as well. More has changed since that release, so such a night can also show things that are no part of the break;
3. **every Sunday (UTC) the pinned release**, also while a break is open, and at once when another one is pinned while none is. If nothing is known of a Sunday, the next night makes up for it. This finds what came in steps too small to be seen. When it shows a break, it stays the good build until that is gone, and the search goes over all nights since the release. A Sunday that is fine against a release pinned since the break does not end it.

Each run has a folder named after its day in UTC, such as `2027-01-02`, and `2027-01-02-2` for another run on the same day, so that no run hides an earlier one. In it are:

- `night.json`: date, builds, verdict, reasons, doubts, how far each step got and how long it took, dollars, which browser tests were repeated, the paths of the pictures, and whether the night counts (`NightRecord` in `types.ts`).
- `watch/`: the verdict, the pictures and, only for a break that may be repaired, `finding.json`, with which the repair begins: `node scripts/nightwatch/stage.ts propose <folder of the night>`.

**A night counts only when every step ran to its end**, the browser tests included. The record is written before the first step and after each one, so a night that was cut off says so itself. A doubt counts and is no alarm, but it is listed apart, and its build is not taken as a good one. An alarm stays one, even if a later step failed.

| Code | Meaning                                |
| ---- | -------------------------------------- |
| 0    | Fine                                   |
| 1    | A break                                |
| 2    | The night does not count               |
| 3    | A doubt, at which a person has to look |

The dollars are always 0: watching does not use Claude. What a repair costs is in the record of `budget.ts`.

**On GitHub** the job `watch` runs the very same steps (`runNight`), with the folder of the night directly in `/tmp/night-watch`:

1. `past` reads the records of earlier nights before any Home Assistant runs: those of this workflow on `main`, bound to their job like the costs. It goes back eight days, and further until a night says by itself whether a break was open: one that was compared with a nightly, or an alarm on any day but Sunday. A fine Sunday does not, for the pinned release may have the break itself. It reads 90 runs at most, about as long as GitHub keeps the records, and for five minutes at most (`MINUTES` in `past.ts`). Then the night goes on with what is known by then, the newest nights, and its record says so, also when it is not known whether a break was open before them. What is missing or not understood is left out and noted; without any, the pinned release is taken.
2. `watch` runs the night. A break is written down before its cause is looked for, and goes to its repair even when that search fails; such a night does not count.
3. `night.json` goes out as the artifact `night`, kept for 90 days, and the verdict with the pictures as `watch`, for 30.
4. None of the steps that only report keeps a break from its repair. When one fails, the job `reported` turns the run red.
5. `summary` shows the night on the page of the run, also one that was cut off: verdict, whether it counts and why not, builds, steps with their times, and the browser tests that were repeated.

**A doubt** leaves the run green, with a warning and its pictures, and starts no repair. A night that does not count ends red, unless it found a break. When a repair is checked, a doubt that the finding had already does not count against it with the new version, but the pull request names it. A new one, or any with another version, leaves the repair to a person: the pull request opens with it. A comparison that failed is no doubt and turns the repair down, as before.
