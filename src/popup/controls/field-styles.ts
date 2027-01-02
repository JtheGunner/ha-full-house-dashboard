import { css } from "lit";

/** A field to type in, like the lists to choose from. */
export const fieldStyles = css`
  input {
    box-sizing: border-box;
    width: 100%;
    min-width: 0;
    min-height: 48px;
    padding: 0 12px;
    border: 0;
    border-radius: var(--fh-radius-control);
    font: inherit;
    /* Below 16 px, a phone zooms in when somebody types. */
    font-size: 16px;
    font-weight: 600;
    color: var(--fh-text);
    background: var(--fh-control);
  }
  input::placeholder {
    font-weight: 500;
    letter-spacing: normal;
    color: var(--fh-text-soft);
    opacity: 1;
  }
  input:disabled {
    opacity: 0.4;
  }
  input:focus-visible {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: 2px;
  }
`;
