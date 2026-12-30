import { css } from "lit";
import { SOLID_SURFACES } from "../core/surfaces";

/** The frame of everything that opens above the dashboard: window, header and scrolling content. */
export const frameStyles = css`
  dialog {
    /* Home Assistant's values include the bars of a phone that only its app reports. */
    --bar-above: var(--safe-area-inset-top, env(safe-area-inset-top, 0px));
    --bar-below: var(--safe-area-inset-bottom, env(safe-area-inset-bottom, 0px));
    --edge-above: max(24px, calc(var(--bar-above) + 12px));
    --edge-below: max(24px, var(--bar-below));
    /* What the content keeps free at its end; here the whole popup ends above the bar. */
    --popup-inset-below: 0px;
    width: min(560px, calc(100vw - 32px));
    max-width: none;
    max-height: min(860px, calc(100dvh - var(--edge-above) - var(--edge-below)));
    padding: 0;
    border: 0;
    border-radius: var(--fh-radius-popup);
    ${SOLID_SURFACES}
    color: var(--fh-text);
    background: var(--fh-popup);
    box-shadow: var(--fh-shadow-popup);
    overflow: hidden;
    /* The upper edge is fixed: whatever changes below, the switch stays under the finger. */
    margin: max(var(--edge-above), calc((100dvh - 860px) / 2)) auto auto;
    font-family: var(--fh-font);
    font-variant-numeric: tabular-nums;
    -webkit-font-smoothing: antialiased;
  }
  dialog[open] {
    display: flex;
    flex-direction: column;
    animation: appear 0.24s cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  dialog::backdrop {
    background: var(--fh-backdrop);
    animation: dim 0.24s ease-out;
  }
  @keyframes appear {
    from {
      opacity: 0;
      transform: translateY(16px) scale(0.97);
    }
  }
  @keyframes slide-in {
    from {
      transform: translateY(100%);
    }
  }
  @keyframes dim {
    from {
      opacity: 0;
    }
  }
  header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 20px 18px 14px;
  }
  .titles {
    flex: 1;
    min-width: 0;
  }
  h2 {
    margin: 0;
    font-size: 19px;
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.25;
    overflow-wrap: anywhere;
  }
  /* Focused by the popup itself when its content changes; it is no control. */
  h2:focus {
    outline: none;
  }
  .tool,
  .wide {
    font: inherit;
    color: inherit;
    border: 0;
    cursor: pointer;
    background: var(--fh-control);
  }
  .tool {
    display: grid;
    place-items: center;
    flex: none;
    width: 44px;
    height: 44px;
    padding: 0;
    border-radius: 50%;
    --mdc-icon-size: 20px;
  }
  .wide {
    min-height: 48px;
    border-radius: var(--fh-radius-control);
    font-size: 14px;
    font-weight: 600;
  }
  @media (hover: hover) {
    .tool:hover,
    .wide:hover {
      background: color-mix(in srgb, var(--fh-text) 8%, var(--fh-control));
    }
  }
  button:focus-visible {
    outline: 2px solid var(--fh-accent-text);
    outline-offset: 2px;
  }
  .body {
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 2px 18px 24px;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
  }
  @media (max-width: 600px) {
    dialog {
      --popup-inset-below: var(--bar-below);
      width: 100vw;
      height: calc(100dvh - var(--edge-above));
      max-height: none;
      margin: var(--edge-above) 0 0;
      border-radius: var(--fh-radius-popup) var(--fh-radius-popup) 0 0;
    }
    dialog[open] {
      animation: slide-in 0.32s cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    .body {
      flex: 1;
      align-content: start;
      padding-bottom: calc(20px + var(--popup-inset-below));
    }
  }
  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
    }
    dialog[open],
    dialog::backdrop {
      animation: none;
    }
  }
`;
