import { css } from "lit";

/** Cards inside a popup or a dialog are solid in every style, so that long content stays legible. */
export const SOLID_SURFACES = css`
  --fh-surface: var(--fh-surface-solid);
  --fh-surface-rest: var(--fh-surface-solid);
  --fh-shadow: var(--fh-shadow-solid);
  --fh-shadow-rest: var(--fh-shadow-solid);
`;
