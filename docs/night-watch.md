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
- The result is a pull request. Nothing is merged or released on its own.
- No data of a real home: only the invented home of the browser tests is shown, and its pictures are the only ones kept.
