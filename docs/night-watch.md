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

## Watching

`compare(subject, before, after, folder)` starts both builds at the same time, each with the invented home of the browser tests, a dashboard with the subject and one without it. Chromium shows them on a desktop and a phone. `recording.json` in the folder holds everything that was seen, next to the pictures and the log of Home Assistant.

| What                 | How it is found                                                                                                                                                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| What the subject is  | The elements its bundle defines. A bundle that only changes the cards of others, or hides the menu, is seen by those                                                                                                                                       |
| What it uses         | Elements, WebSocket commands, services, members of `hass`, card helpers and CSS variables are read from the bundle (`uses.ts`) and looked up in the running build                                                                                          |
| Looks                | Every text, picture, control and surface that the subject renders, by its place in the template, which is the same in every build. An element of Home Assistant is looked at from outside only: what it is made of may change                              |
| Reactions            | Each control is pressed, long, twice, with the keyboard or a finger, and dragged when it slides; entities change their state; dark mode; leaving and coming back; every field of the card editor. What counts is what follows: a service, a dialog, a page |
| What changes by luck | Two looks at the same page tell what never rests. Times and dates are not compared, `Math.random` gives the same numbers, and animations end at once                                                                                                       |

What looks like a break is watched again from the start, with both builds. Only what happens twice counts. The browser tests of this dashboard run last; a failed one is repeated, and then tried with the build before.

## Judging

`judge(comparison)` applies one rule to each difference (`RULES` in `judge.ts`, each with its reason). The idea behind them:

- **On purpose:** a variable of Home Assistant has another value, something is a little larger, moved along or is worded differently. Nobody is worse off.
- **Broken:** something is gone, empty, cut, covered, unreadable or on top of something else; a colour that no variable of Home Assistant held is different; a variable that gave a colour is gone; a press does nothing, something else or more than before.
- **Only a hint:** an element that the code names but does not show, or a CSS variable without a visible effect. Many cards know the old and the new way. It is mentioned, as it often explains a break.
- **Unclear:** the run failed, or the subject did not even work with the build before.

`announced` lists warnings of Home Assistant about the subject, which tell of breaks to come, and `unseen` what could not be looked at.

### Limits

- Only what the given dashboard shows is watched. A card that is configured in another way can break unseen.
- At most fourteen controls, six entities and two editors are tried per screen (`LIMITS` in `record.ts`).
- Closed shadow roots, sounds, and what needs a real device, such as a camera stream, are not seen.
