import type { ReactiveController, ReactiveControllerHost } from "lit";
import type { SourceChecks } from "../core/topics/presence";
import { checkOf, checkSources, onPresenceCheck } from "../core/topics/presence-store";
import type { HomeAssistant } from "../core/types";

/** What the past says of the sources of people, asked for only after the card was drawn. */
export class PresenceCheck implements ReactiveController {
  private stop: (() => void) | undefined;

  constructor(
    private readonly host: ReactiveControllerHost & { hass: HomeAssistant | undefined },
    /** The sources that count now. */
    private readonly idsOf: (hass: HomeAssistant) => string[],
  ) {
    host.addController(this);
  }

  readonly checks: SourceChecks = (id) => this.host.hass && checkOf(this.host.hass, id);

  hostConnected(): void {
    this.stop = onPresenceCheck(() => this.host.requestUpdate());
  }

  hostUpdated(): void {
    const { hass } = this.host;
    if (hass) checkSources(hass, this.idsOf(hass));
  }

  hostDisconnected(): void {
    this.stop?.();
  }
}
