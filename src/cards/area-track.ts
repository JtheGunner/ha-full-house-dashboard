/** Home Assistant tells of a change soon after it has made it. */
const SHOWN_AFTER_MS = 10_000;

/**
 * What this page has changed about the area of one device and Home Assistant does not show yet. Until
 * then the line goes by the answer instead of the old area. It is only for the display: before a
 * change, Home Assistant is asked for the area.
 */
export class AreaTrack {
  /** In order. */
  private awaited: (string | null)[] = [];
  private changedAt = 0;

  constructor(private shown: string | null) {}

  get isBehind(): boolean {
    return this.awaited.length > 0 && Date.now() < this.changedAt + SHOWN_AFTER_MS;
  }

  /** What Home Assistant shows now. Several changes can arrive as one. */
  show(areaId: string | null): void {
    if (areaId === this.shown) return;
    this.shown = areaId;
    // What nobody here has asked for was set by somebody else, and nothing is awaited then.
    const at = this.awaited.lastIndexOf(areaId);
    this.awaited = at < 0 ? [] : this.awaited.slice(at + 1);
  }

  /** Changes it with `write`. It can be shown before the answer is there. */
  async change(areaId: string | null, write: () => Promise<void>): Promise<void> {
    this.awaited = [...this.awaited, areaId];
    this.changedAt = Date.now();
    try {
      await write();
    } catch (error) {
      const at = this.awaited.lastIndexOf(areaId);
      this.awaited = this.awaited.filter((_, index) => index !== at);
      throw error;
    }
  }
}
