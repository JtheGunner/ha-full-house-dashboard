import type { ReactiveController, ReactiveControllerHost } from "lit";
import { followReports, onLastReport } from "../core/topics/last-report";
import type { HomeAssistant } from "../core/types";

/** Follows what detectors say, so that a danger stays when one of them falls silent. */
export class ReportWatch implements ReactiveController {
  private stop: (() => void) | undefined;

  constructor(
    private readonly host: ReactiveControllerHost & { hass: HomeAssistant | undefined },
    private readonly idsOf: (hass: HomeAssistant) => string[],
  ) {
    host.addController(this);
  }

  hostConnected(): void {
    this.stop = onLastReport(() => this.host.requestUpdate());
  }

  hostUpdated(): void {
    const { hass } = this.host;
    if (hass) followReports(hass, this.idsOf(hass));
  }

  hostDisconnected(): void {
    this.stop?.();
  }
}
