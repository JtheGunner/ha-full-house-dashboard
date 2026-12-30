import { SteadyLines } from "../cards/line-list";
import { t } from "../core/i18n";
import type { Hint } from "../core/topics/hints";
import type { Teller } from "../core/topics/household";
import type { HomeAssistant } from "../core/types";

/** A line of the open list; `isSettled` when it is no longer a hint. */
export interface ListedHint extends Hint {
  isSettled?: boolean;
}

/** The hints an open list has shown. They keep their places, and each says what became of it. */
export class ListedHints {
  private readonly lines = new SteadyLines<ListedHint>();
  /** Each as it was last told, with all that ever told it. */
  private readonly told = new Map<string, { hint: Hint; tellers: Map<string, Teller> }>();

  update(hass: HomeAssistant, current: Hint[]): ListedHint[] {
    for (const hint of current) {
      const tellers = this.told.get(hint.key)?.tellers ?? new Map<string, Teller>();
      for (const teller of hint.tellers) tellers.set(teller.id, teller);
      this.told.set(hint.key, { hint, tellers });
    }
    return this.lines.update(current, ({ key }) => this.settle(hass, key));
  }

  /** Done only when everything that told the problem says that it is over. */
  private settle(hass: HomeAssistant, key: string): ListedHint {
    const { hint, tellers } = this.told.get(key)!;
    const says = [...tellers.values()].map((teller) => teller.says(hass));
    // Still there, although it is not a hint any more, such as a machine that stopped long ago.
    if (says.includes(true)) return hint;
    const isDone = says.every((isProblem) => isProblem === false);
    return {
      ...hint,
      text: t(hass, isDone ? "done" : "device_not_reachable"),
      pieces: undefined,
      value: undefined,
      icon: isDone ? "mdi:check" : "mdi:help-circle-outline",
      isDanger: false,
      isSettled: true,
    };
  }
}
