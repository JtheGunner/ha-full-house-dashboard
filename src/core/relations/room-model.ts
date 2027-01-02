/**
 * How likely two motion sensors share a room. The numbers were learnt from recordings of real
 * homes in which the rooms are known; they say nothing about any particular home.
 */

/** What speaks for a shared room, the higher the more. `NaN` is unknown. */
export interface Clues {
  /** See `Walking`. */
  sameEnd: number;
  sameNeighbours: number;
  together: number;
  noDoor: number;
  /** See `isUnusualWith` and `jumpsWith`. */
  unusualLight: number;
  lightJumps: number;
}

interface Weighing {
  weight: number;
  /** The value that a tenth of all pairs reach at most, then two tenths, and so on from the least. */
  tenths: readonly number[];
}

const WEIGHINGS: Record<keyof Clues, Weighing> = {
  sameEnd: {
    weight: 3.887,
    tenths: [
      0, 0.0001986, 0.001759, 0.005282, 0.01525, 0.03928, 0.09346, 0.2914, 0.7274, 0.9849, 1,
    ],
  },
  sameNeighbours: {
    weight: 2.8,
    tenths: [
      -0.7778, -0.3505, -0.2672, -0.1986, -0.1398, -0.07197, 0.03703, 0.1998, 0.3834, 0.6344,
      0.9983,
    ],
  },
  together: {
    weight: 1.217,
    tenths: [
      0, 0.000126, 0.001329, 0.002827, 0.004678, 0.007337, 0.01184, 0.0211, 0.04277, 0.1014, 0.5824,
    ],
  },
  noDoor: {
    weight: 1.552,
    tenths: [
      -0.9519, -0.09132, -0.05064, -0.03562, -0.02898, -0.02379, -0.01806, -0.01156, -0.006186,
      -0.002312, 0,
    ],
  },
  unusualLight: {
    weight: 2.574,
    tenths: [
      -0.2269, 0.07674, 0.1723, 0.26, 0.3427, 0.4362, 0.5373, 0.6576, 0.7892, 0.8936, 0.9952,
    ],
  },
  lightJumps: {
    weight: 2.211,
    tenths: [
      -0.2957, 0.03839, 0.1236, 0.2139, 0.2978, 0.3925, 0.4747, 0.5473, 0.6271, 0.7008, 0.9546,
    ],
  },
};
const NAMES = Object.keys(WEIGHINGS) as (keyof Clues)[];
const BASE = -10.917;
const WITHOUT_DOORS = -0.252;
const WITHOUT_LIGHT = 0.458;
/** An unknown clue counts as an ordinary one. */
const ORDINARY = 0.5;
/** From here on 95 of 100 were right in homes that the numbers were not learnt from. */
const SURE = 0.835;

/** Where a value lies among those of all pairs, from 0 to 1. */
function rankOf(value: number, tenths: readonly number[]): number {
  if (Number.isNaN(value)) return ORDINARY;
  const above = tenths.findIndex((limit) => value < limit);
  if (above === 0) return 0;
  if (above === -1) return 1;
  const [low, high] = [tenths[above - 1]!, tenths[above]!];
  return (above - 1 + (value - low) / (high - low)) / (tenths.length - 1);
}

export const likelihoodOfEvidence = (evidence: number): number => 1 / (1 + Math.exp(-evidence));

/** What speaks for a shared room less what speaks against it; 0 is even (log odds). */
export function evidenceOfRoom(clues: Clues): number {
  let evidence = BASE;
  for (const name of NAMES) {
    const { weight, tenths } = WEIGHINGS[name];
    evidence += weight * rankOf(clues[name], tenths);
  }
  if (Number.isNaN(clues.noDoor)) evidence += WITHOUT_DOORS;
  if (Number.isNaN(clues.unusualLight)) evidence += WITHOUT_LIGHT;
  return evidence;
}

export const likelihoodOfRoom = (clues: Clues): number =>
  likelihoodOfEvidence(evidenceOfRoom(clues));

export const isSureOfRoom = (likelihood: number): boolean => likelihood >= SURE;

/** What speaks for it that a sensor is in an area: the evidence with each sensor known to be there. */
export type AreaEvidence = readonly number[];

/**
 * From here on 96 of 100 were right, measured like `SURE`. Stricter than there, because a home whose
 * rooms are known has more to lose by a wrong one.
 */
const SURE_OF_AREA = 0.9; a little more for safety. */
const SURE_OF_AREA = 0.84;

/**
 * How likely a sensor is in an area, next to the area that comes second. To fit to all sensors of
 * an area says more than to fit to one of them, and the more there are, the more it says.
 */
export function likelihoodOfArea(area: AreaEvidence, second: AreaEvidence): number {
  const mean = area.reduce((total, value) => total + value, 0) / area.length;
  const lead = Math.max(...area) - Math.max(...second);
  return likelihoodOfEvidence(-1.32 + 1.264 * mean + 0.485 * lead + 1.266 * Math.log(area.length));
}

export const isSureOfArea = (likelihood: number): boolean => likelihood >= SURE_OF_AREA;
