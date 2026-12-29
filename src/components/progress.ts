import { css, html, type TemplateResult } from "lit";

/** How far a program is. */
export const progressStyles = css`
  .progress {
    height: 6px;
    border-radius: 3px;
    background: var(--fh-track);
    overflow: hidden;
  }
  .progress.unknown {
    visibility: hidden;
  }
  .progress span {
    display: block;
    height: 100%;
    border-radius: inherit;
    background: var(--fh-fill);
    transition: width 0.3s;
  }
  @media (prefers-reduced-motion: reduce) {
    .progress span {
      transition: none;
    }
  }
`;

/** A bar from 0 to 100, or only its space while the value is not known. */
export function progressBar(label: string, value: number | undefined): TemplateResult {
  if (value === undefined) return html`<div class="progress unknown"></div>`;
  return html`<div
    class="progress"
    role="progressbar"
    aria-label=${label}
    aria-valuemin="0"
    aria-valuemax="100"
    aria-valuenow=${Math.round(value)}
  >
    <span style="width: ${value}%"></span>
  </div>`;
}
