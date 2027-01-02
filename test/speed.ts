/** The computers of GitHub differ, and the slow ones take half as long again as the limits allow. */
const SLOWNESS = process.env.CI ? 2 : 1;

/** How many milliseconds something may take on the computer that runs the test. */
export const limit = (milliseconds: number): number => milliseconds * SLOWNESS;
