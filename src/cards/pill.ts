import { css } from "lit";

/**
 * A device as one flat piece of a row: icon, name, state and at most one round button. Every piece
 * has the same size, whatever it says; the popup has the full texts.
 */
export const pillStyles = css`
  :host([pill]) {
    flex: none;
    width: 206px;
    height: 60px;
  }
  :host([pill]) .surface {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 100%;
    padding: 0;
    padding-inline: 14px 8px;
  }
  :host([pill]) .icon {
    --mdc-icon-size: 24px;
  }
  :host([pill]) .text {
    display: block;
    flex: 1;
    align-self: center;
    min-width: 0;
  }
  :host([pill]) .name {
    font-size: 14px;
    line-height: 1.35;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
