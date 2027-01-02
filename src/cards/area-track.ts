/**
 * The area of one device while this page changes it. Home Assistant shows a change some time after
 * it was carried out, and one after the other; until then the old area is none that somebody else
 * has set.
 */
export class AreaTrack {
  /** What was asked for and is not shown yet, in order. */
  private awaited: (string | null)[] = [];

  constructor(private shown: string | null) {}

  /** The area that it has by all that is known. */
  get now(): string | null {
    return this.awaited.at(-1) ?? (this.awaited.length > 0 ? null : this.shown);
  }

  /** Whether what is shown is older than what was carried out. */
  get isBehind(): boolean {
    return this.awaited.length > 0;
  }

  /** What Home Assistant shows now. Several changes can arrive as one. */
  show(areaId: string | null): void {
    if (areaId === this.shown) return;
    this.shown = areaId;
    const at = this.awaited.indexOf(areaId);
    // Somebody else has set what nobody here has asked for.
    this.awaited = at < 0 ? [] : this.awaited.slice(at + 1);
  }

  /** Changes it with `write`. It can be shown before the answer is there. */
  async change(areaId: string | null, write: () => Promise<void>): Promise<void> {
    if (areaId === this.now) return write();
    this.awaited = [...this.awaited, areaId];
    try {
      await write();
    } catch (error) {
      const at = this.awaited.lastIndexOf(areaId);
      this.awaited = this.awaited.filter((_, index) => index !== at);
      throw error;
    }
  }
}
