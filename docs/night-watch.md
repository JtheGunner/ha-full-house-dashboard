# The night watch

Every night the whole dashboard runs with the Home Assistant that is being made, and with every beta and release. What breaks is found, explained and repaired as a pull request before the version comes out.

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
| report | `report.ts`                   | Writes what was found, repaired and is open, with pictures, duration and costs                                                                  |

The steps hand each other the types in `types.ts`. A **subject** is this dashboard or any other card, so that the steps can be tested with real breaks of other projects.

## Rules

- A difference in the looks alone is not a break: Home Assistant changes its looks on purpose. A control that is there and does nothing is one.
- A run that fails for another reason, such as a download, is repeated and never reported as a break.
- A repair counts only when the dashboard looks and reacts the same with the new and the lowest supported version (`hacs.json`). A loosened, skipped or deleted test turns it down.
- The result is a pull request. Nothing is merged or released on its own yet, see [Merging](#cause-and-repair).
- No data of a real home: only the invented home of the browser tests is shown, and its pictures are the only ones kept.

## Cause and repair

`findCause` halves first between core and frontend, then the nights between the last good and the first bad build, and ranks the commits in between by what the finding names. A build that cannot be judged is passed over, never counted as good or bad.

`repair` goes through three stages that hand each other only files (`stages.ts`), so that each can be a job of its own with its own rights:

| Stage   | File         | May                                                                 | Leaves                                                            |
| ------- | ------------ | ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| propose | `propose.ts` | Sign in to Claude, read the repository                              | `proposal.patch`, `proposal.json`                                 |
| check   | `check.ts`   | Run what the patch changes, without secrets and in the sandbox      | `checked.patch` with the built file, `checked.json` with its hash |
| publish | `publish.ts` | Write to the repository; runs nothing of the patch, not even a hook | A commit with exactly the files that were checked                 |

`repair.ts` runs all three on one computer, and tries again with the reasons when a proposal is turned down. `alsoOn` checks the same repair on other bases, such as the tag of the last release, and makes a branch for each.

What decides in `check`:

1. `guard.ts` turns down changes to anything but sources, tests and their setup, and loosened, skipped or deleted tests. What may be right but needs a look becomes a flag.
2. The bundle is built anew; a built file in the patch is not used.
3. Format, lint, types and unit tests pass.
4. **The original tests** pass over the repaired sources. A repair that passes only with changed tests needs a person.
5. The comparison and the browser tests are fine with the new, the pinned and the lowest supported version.

**Sandbox.** Everything that a repair contains runs through `confined-run.ts`: in a new folder with a copy of the source and a home folder of its own, which is the only place it can write to. It cannot read the home folder or any temporary folder, has no secrets and reaches no other computer. Whatever it starts ends with it, and only plain files are taken from it. A Mac uses `sandbox-exec` and `/usr/bin/python3`, Linux `bwrap` (package `bubblewrap`). Without one of them nothing is run. On a Mac it still reaches services of the same computer.

**Costs.** Each attempt has a limit of 5 dollars and 40 minutes, a break three attempts, a calendar month (UTC) 30 dollars. `budget.ts` writes each run to a file before it starts, with the most it may cost, and replaces that by the real costs afterwards. A run that could exceed the month does not start.

**Merging.** Nothing is merged by itself yet. Once it is, `mayMerge` (`may-merge.ts`) decides alone: the verdict was `broken`, there is no objection and no flag, every check was run, the patch is the one that was checked, and it was fine with the new, the pinned and the lowest supported version. Whatever is missing counts against it. An `unclear` or `fine` verdict never leads to a repair.

## On GitHub

[`night-watch-workflow.yaml`](night-watch-workflow.yaml) is a draft with one job for each stage (`stage.ts`), and is **not switched on**. To use it, the owner

1. creates an API key of Anthropic in a **workspace of its own with a limit of 30 dollars a month**. This is the limit that always holds, whatever goes wrong here;
2. creates the environment `night-watch` (Settings → Environments), allows it **only for the branch `main`**, and puts the key there as the secret `ANTHROPIC_API_KEY`, not as a secret of the repository;
3. allows GitHub Actions to create pull requests (Settings → Actions → General);
4. moves the file to `.github/workflows/night-watch.yaml` and starts it by hand, with `first-run` ticked the first time only.

**The key.** Claude reads what others wrote, such as release notes and changes, so it never gets the key. `key-proxy.ts` runs as another user of the computer, adds the key and lets through nothing but requests for messages to `api.anthropic.com`. `key-proxy-request.ts` names every field and kind of content that such a request may have, and builds the request that is sent on from those alone; anything else is refused and its name is in the log, above all what would make the API fetch an address or run a tool. Whoever asks has to know a word that is made for each run: Claude Code has it, the commands it runs do not. Claude has no web and may not read `/proc`, and its commands reach no other computer. Before anything leaves the job, `key-scan.ts` looks for the key in every file and in the log: as it is, in base64, as hex, encoded for an address, and backwards. That is a second line of defence only: a key that is hidden in another way is not found.

**The costs.** Before a request goes on, the proxy sets aside the most that it can cost, and refuses it when a run could exceed 5 dollars with it. It counts on at least two bytes for each token, which holds for usual text but is no guarantee. What a request did cost takes the place of that amount once the API says so. `costs.ts` takes the record of the runs only from an earlier run of this workflow on `main` of this repository, and checks each line. When it is missing or not understood, nothing more is spent until a person has looked. The same holds for a run that is repeated: start a new one instead. To begin anew, delete the run that left no record, after looking up in the Console what it cost.

**What the jobs hand over.** Each has a folder of its own. `publish` takes only the patch whose hash `check` gave to GitHub itself, and looks again at what it changes (`guard.ts`). Texts of others are never part of a command.

- The fields are those of the Claude Code that the workflow installs. With a newer one, look at the log of the proxy first.
- It makes one attempt for each run. The reasons of a check that failed are not handed to another one yet.
- GitHub starts no checks for a pull request that is opened with the token of a workflow. Close and open it again, or use a GitHub App of your own. Merging by itself needs such an app.
- The artifacts of a public repository can be downloaded by anybody who is signed in: the findings, the patch and the costs.
- On Linux the commands of Claude do not reach the browser that is started for them, so Claude cannot run browser tests there. The check runs them all the same.
- One pass of all browser tests takes about half an hour on GitHub, and a check needs up to six. That is close to the six hours that a job may take there: split them over several jobs before this is relied on.
- Home Assistant and Chromium have not been tried in the sandbox of Linux yet.

## Builds

```sh
node scripts/nightwatch/builds.ts list 2026-12-15      # since a day, 30 days without one
node scripts/nightwatch/builds.ts install nightly-20270101
```

`list` names every night without a build and why, and fails when it is the last one. An older build is never taken instead.

| Name                                 | What is installed                                                                |
| ------------------------------------ | -------------------------------------------------------------------------------- |
| `2026.12.2`, `2027.1.0b0`            | The release or beta from PyPI                                                    |
| `nightly-20270101`                   | The core of that night with the newest frontend that was ready when it was built |
| `nightly-20270101+frontend-20261230` | The same core with the frontend that `nightly-20261230` has; also with a release |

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

A page is looked at after coming from another dashboard. While a page loads, the bundle and Home Assistant race: card-mod, for example, never styles a card that was drawn before it ran, so a page just loaded differs by luck. The page itself is loaded three times in each build as well: errors, error cards, and cards without a size or their text count, but only what every load of the old build has and no load of the new one.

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
