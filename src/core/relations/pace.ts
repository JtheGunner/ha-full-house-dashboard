/** The display needs the main thread several times within the time that somebody notices. */
const WORK_MS = 10;

/** Lets long work on the main thread pause often enough that the page stays smooth. */
export class Pace {
  private since = performance.now();

  /** To be awaited between small pieces of work, if it is time for a pause. */
  isDue(): boolean {
    return performance.now() - this.since >= WORK_MS;
  }

  async pause(ms = 0): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
    this.since = performance.now();
  }
}
