# Working on this repository

- Read `docs/project-brief.md` first: goals, decisions, selection rules, local development, open points. Keep it up to date.
- Before you change or add anything visible, read `DESIGN.md` and follow it. If the design itself changes, change `DESIGN.md` in the same commit.
- `dist/` is committed. Build before you commit a change in `src/`.
- This repository is public with its history: no names, ids, addresses or screenshots of a real home. Use the invented home in `dev/` and `test/fixture.ts`.
- User-facing texts go into `src/core/locales/`, always in every language there; the type check fails otherwise. English is the fallback. Write whole texts with placeholders and plural forms, never join pieces of a sentence in code: word order and endings differ. Say in a comment in `en.ts` what is counted or where a text appears when the text alone does not tell.
- Home Assistant's internal components change without notice. Use as few as possible, check that they exist, and list them in the brief.
