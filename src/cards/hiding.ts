/**
 * For a card that leaves nothing behind while it has nothing to say. It also needs
 * `connectedWhileHidden`, else Home Assistant takes it off the page and it cannot come back.
 */
import { css } from "lit";

export const hiddenStyles = css`
  :host([hidden]) {
    display: none;
  }
`;

export function setHidden(card: HTMLElement, isHidden: boolean): void {
  if (isHidden === card.hidden) return;
  card.hidden = isHidden;
  // Home Assistant takes the space of the card and its section away.
  card.dispatchEvent(
    new CustomEvent("card-visibility-changed", {
      detail: { value: !isHidden },
      bubbles: true,
      composed: true,
    }),
  );
}
