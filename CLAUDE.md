# Working on this repository

- Read `docs/project-brief.md` first: goals, decisions, selection rules, local development, open points. Keep it up to date.
- Before you change or add anything visible, read `DESIGN.md` and follow it. If the design itself changes, change `DESIGN.md` in the same commit.
- `dist/` is committed. Build before you commit a change in `src/`.
- This repository becomes public with its history: no names, ids, addresses or screenshots of a real home. Use the invented home in `dev/` and `test/fixture.ts`.
- User-facing texts go into `src/core/locales/`, always in English and German. English is the fallback.
- Home Assistant's internal components change without notice. Use as few as possible, check that they exist, and list them in the brief.
