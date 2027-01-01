import { css, LitElement, nothing, type TemplateResult } from "lit";
import { cardStyles } from "../cards/base-card";
import { lineList, lineListStyles } from "../cards/line-list";
import type { Line } from "../core/topics/household";
import type { HomeAssistant } from "../core/types";

/** What a device tells, in a popup: one line for each value, and nothing to press but the lines. */
export class ReadingList extends LitElement {
  static override properties = {
    hass: { attribute: false },
    lines: { attribute: false },
    open: { attribute: false },
  };

  static override styles = [
    cardStyles,
    lineListStyles,
    css`
      /* It comes with the popup, which moves already. */
      :host {
        animation: none;
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare lines: Line[];
  declare open: (entity: string) => void;

  protected override render(): TemplateResult | typeof nothing {
    return this.hass ? lineList(this.hass, this.lines, this.open) : nothing;
  }
}
