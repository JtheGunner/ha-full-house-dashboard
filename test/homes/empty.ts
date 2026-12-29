import type { HomeAssistant } from "../../src/core/types";
import { fixtureHass } from "../fixture";

export const empty = (): HomeAssistant => fixtureHass({}, []);
