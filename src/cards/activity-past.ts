import type { ReactiveController, ReactiveControllerHost } from "lit";
import { askPasts, onActivityPast, pastOf } from "../core/topics/activity-store";
import type { HomeAssistant } from "../core/types";

/** The last seven days of some sensors, asked for only after the card was drawn. */
export class ActivityPast implements ReactiveController {
  private stop: (() => void) | undefined;

  constructor(
    private readonly host: ReactiveControllerHost & { hass: HomeAssistant | undefined },
    /** The sensors that count now; none for anybody who may not see them. */
    private readonly idsOf: (hass: HomeAssistant) => string[],
  ) {
    host.addController(this);
  }

  readonly of =
    (hass: HomeAssistant, now: Date) =>
    (id: string): ReturnType<typeof pastOf> =>
      pastOf(hass, id, now);

  hostConnected(): void {
    this.stop = onActivityPast(() => this.host.requestUpdate());
  }

  hostUpdated(): void {
    const { hass } = this.host;
    if (hass) askPasts(hass, this.idsOf(hass));
  }

  hostDisconnected(): void {
    this.stop?.();
  }
}
