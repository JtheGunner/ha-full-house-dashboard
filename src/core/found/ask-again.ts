import type { FullHouseConfig } from "../config";
import type { Choice, LineState } from "./choices";

/** The one way back from a refusal of which nothing else is known any more: to forget it. */
export const askAgainChoices = (
  { is }: LineState,
  change: (config: FullHouseConfig) => FullHouseConfig,
): Choice[] => [{ label: "ask_again", isDisabled: is !== "left_out", change }];
