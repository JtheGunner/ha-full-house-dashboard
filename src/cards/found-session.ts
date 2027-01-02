import { Refusal } from "../core/answer";
import { answerAgain, storedRoom, storeRoom } from "../core/assumed-rooms";
import type { FullHouseConfig } from "../core/config";
import { saveSettings, SaveError } from "../core/dashboard-store";
import type { Discovery } from "../core/discovery/discovery";
import type { FoundLine } from "../core/found/lines";
import { t, type LocaleKey } from "../core/i18n";
import { currentUrlPath, SETTINGS_KEY } from "../core/saved-dashboard";
import { shownDashboard } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import { AreaTrack } from "./area-track";
import { toYaml } from "../core/yaml";
import type { Move } from "../core/found/choices";
import type { Waiting } from "../core/found/waiting";

type Change = (config: FullHouseConfig) => FullHouseConfig;

/** What the user chose for a line, until the dashboard says it itself. */
interface Made {
  key: string;
  /** What it sets, where a line has several settings; a later choice replaces only the same one. */
  setting: string | undefined;
  /** The keys of everything it decides about, such as each device of a group. */
  sets: ReadonlySet<string>;
  change: Change;
  isSaved: boolean;
  /** Whether it is done without being saved: an area in Home Assistant, which the settings only remember. */
  isDoneByApply: boolean;
  /** Nobody knows whether it is done, so its lines for the file stay. */
  isUncertain?: true;
  /** Its place in the order of all choices. */
  at: number;
}

/** A choice that was not saved. */
interface Failure {
  setting: string | undefined;
  message: string;
  change: Change;
  /** What it was about and nobody has decided since. */
  open: Set<string>;
  at: number;
}

const isWithin = (some: ReadonlySet<string>, all: ReadonlySet<string>): boolean =>
  [...some].every((key) => all.has(key));

/** The lines as they were at the first choice. They stay like that, only their state goes on. */
export interface FoundView {
  lines: FoundLine[];
  /** Whether there is no topic, which the page explains. */
  isAlone: boolean;
  /** What the lines were made from; the rest is counted from it. */
  config: FullHouseConfig;
  discovery: Discovery;
  /** Whether the names of integrations were known. */
  isNamed: boolean;
}

/**
 * The page "What was found" while it is open. Saving a choice makes Home Assistant draw the whole
 * dashboard anew, so this outlives the card.
 */
export class FoundSession {
  readonly path = window.location.pathname;
  /** Kept from the first choice on. */
  frozen: FoundView | undefined;
  /** The parts that are open. */
  readonly opened = new Set<string>();
  /** What was suggested stays, whatever its values become, with the key it had. */
  readonly offered = new Map<string, string>();
  /** Why something in the rest is no question, as it was when the rest was opened first. */
  waiting: Waiting | undefined;
  private names: HomeAssistant["localize"];
  /** The button that was pressed last, which gets the focus back. */
  pressed: string | undefined;

  private made: Made[] = [];
  /** What is being changed in Home Assistant, by device, so that the next answer waits for it. */
  private readonly running = new Map<string, Promise<void>>();
  private readonly tracks = new Map<string, AreaTrack>();
  private readonly errors = new Map<string, Failure>();
  private count = 0;
  private isFile = false;
  /** Whether that file has the settings at its top level, as after "Take control". */
  private isBlock = false;
  private readonly urlPath = currentUrlPath();
  private readonly listeners = new Set<() => void>();
  private settled: FullHouseConfig | undefined;
  private dashboard: FullHouseConfig | undefined;
  private corrected: { dashboard: FullHouseConfig; config: FullHouseConfig } | undefined;

  onChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** Knows the names of integrations, once they are loaded. */
  get localize(): HomeAssistant["localize"] {
    return this.names;
  }

  /** They can arrive when Home Assistant has replaced the card that asked for them. */
  setLocalize(localize: HomeAssistant["localize"]): void {
    this.names = localize;
    this.changed();
  }

  /** The configuration with what was chosen, also before Home Assistant has it. */
  configOf(dashboard: FullHouseConfig): FullHouseConfig {
    this.dashboard = dashboard;
    if (this.settled !== dashboard) {
      // What the dashboard says by now is not repeated, so that a later change elsewhere counts.
      const isKnown = (...changes: { change: Change }[]): boolean =>
        JSON.stringify(changes.reduce((config, { change }) => change(config), dashboard)) ===
        JSON.stringify(dashboard);
      // With what was chosen later about a part of it, which else would make it look unknown.
      this.made = this.made.filter(
        (made, index, all) =>
          !(
            made.isSaved &&
            isKnown(
              made,
              ...all
                .slice(index + 1)
                .filter((it) => it.isSaved && [...it.sets].some((key) => made.sets.has(key))),
            )
          ),
      );
      for (const [key, error] of this.errors) if (isKnown(error)) this.errors.delete(key);
      this.settled = dashboard;
      this.corrected = undefined;
    }
    if (this.made.length === 0) return dashboard;
    this.corrected ??= {
      dashboard,
      config: this.made.reduce((config, { change }) => change(config), dashboard),
    };
    return this.corrected.config;
  }

  /** Whether the choice with this key failed, or waits to be copied into a file. */
  hasProblem(key: string, sets: string[] = [key]): boolean {
    const isWaiting = (made: Made): boolean =>
      !made.isDoneByApply && sets.some((it) => made.sets.has(it));
    return this.hasFailed(key) || (this.isFile && this.made.some(isWaiting));
  }

  /** Whether a choice about these is done, but the file of the dashboard does not know of it. */
  isOnlyApplied(sets: string[]): boolean {
    return (
      this.isFile &&
      this.made.some((made) => made.isDoneByApply && sets.some((it) => made.sets.has(it)))
    );
  }

  /** Whether Home Assistant still has to carry out or to show what this page has changed there. */
  isMoving(hass: HomeAssistant, deviceId: string): boolean {
    const track = this.tracks.get(deviceId);
    track?.show(hass.devices[deviceId]?.area_id ?? null);
    return this.running.has(deviceId) || track?.isBehind === true;
  }

  private trackOf(hass: HomeAssistant, deviceId: string): AreaTrack {
    const areaId = hass.devices[deviceId]?.area_id ?? null;
    const track = this.tracks.get(deviceId) ?? new AreaTrack(areaId);
    track.show(areaId);
    this.tracks.set(deviceId, track);
    return track;
  }

  hasFailed(key: string): boolean {
    return this.errors.has(key);
  }

  /** Why something was not saved. */
  get messages(): string[] {
    return [...new Set([...this.errors.values()].map(({ message }) => message))];
  }

  /** Where in the file it belongs. */
  get fileNote(): LocaleKey {
    return this.isBlock ? "yaml_settings" : "found_yaml";
  }

  /** What belongs into the file of the dashboard, if it is kept in one. */
  linesToCopy(dashboard: FullHouseConfig): string | undefined {
    if (!this.isFile || this.made.length === 0) return undefined;
    const config = this.configOf(dashboard);
    // A dashboard that was taken over earlier may not have the block yet, so it is there as a whole.
    if (this.isBlock) return toYaml({ [SETTINGS_KEY]: config });
    // With the indentation it has below `strategy`. A setting of which nothing is left has to
    // replace the one in the file.
    const parts = (["topics", "light_pairs", "assumed_rooms"] as const).flatMap((key) => {
      const value = config[key] ?? (dashboard[key] && {});
      return value ? [[key, value]] : [];
    });
    return toYaml(parts.length > 0 ? Object.fromEntries(parts) : { topics: {} }, "  ");
  }

  /**
   * Shows a choice at once and saves it. If that fails, it returns and its line says so. `sets`:
   * the keys of everything it decides about, if that is not only the line itself.
   */
  async choose(
    hass: HomeAssistant,
    key: string,
    change: Change,
    {
      setting,
      sets = [key],
      move,
    }: {
      setting?: string | undefined;
      sets?: string[];
      move?: Move | undefined;
    } = {},
  ): Promise<void> {
    const made: Made = {
      key,
      setting,
      sets: new Set(sets),
      change,
      isSaved: false,
      isDoneByApply: typeof move?.areaId === "string",
      at: this.count++,
    };
    // An earlier choice of the same setting stays until this one is saved: it applies again if that fails.
    this.made = [...this.made, made];
    for (const [other, failure] of this.errors)
      if (other === key || (failure.setting === setting && isWithin(failure.open, made.sets)))
        this.errors.delete(other);
    const moving = move && this.inTurn(move.deviceId, () => this.moveOrDrop(hass, made, move));
    this.changed();
    if (this.isFile && !moving) {
      this.replaceEarlier(made);
      this.changed();
      return;
    }
    try {
      await (moving ?? saveSettings(hass, this.urlPath, change));
      made.isSaved = true;
      // After "Take control" the cards have the new settings already, not only once Home Assistant
      // has drawn the dashboard anew.
      const shown = shownDashboard(hass, this.urlPath);
      if (typeof shown === "object" && shown.source !== "strategy") this.settled = undefined;
      this.replaceEarlier(made);
    } catch (error) {
      if (error instanceof SaveError && error.reason === "yaml") {
        this.waitForFile(error, made);
      } else {
        this.dropFailed(made);
        const message = error instanceof Error ? error.message : String(error);
        const later = this.made.filter(
          ({ at, setting: other }) => at > made.at && other === setting,
        );
        const open = new Set(sets.filter((it) => !later.some((other) => other.sets.has(it))));
        if (open.size > 0) this.errors.set(key, { setting, message, change, open, at: made.at });
      }
    }
    this.changed();
  }

  /** Two answers about one device at the same time could end as a mix of both. */
  private async inTurn(deviceId: string, run: () => Promise<void>): Promise<void> {
    const job = (this.running.get(deviceId) ?? Promise.resolve()).then(run);
    const ended = job.catch(() => undefined);
    this.running.set(deviceId, ended);
    try {
      await job;
    } finally {
      if (this.running.get(deviceId) === ended) this.running.delete(deviceId);
    }
  }

  /** A failed answer is dropped before the next one begins, which asks what applied before it. */
  private async moveOrDrop(hass: HomeAssistant, made: Made, move: Move): Promise<void> {
    try {
      await this.move(hass, made, move);
    } catch (error) {
      if (!(error instanceof SaveError && error.reason === "yaml")) this.dropFailed(made);
      throw error;
    }
  }

  private dropFailed(made: Made): void {
    if (!made.isUncertain && !made.isSaved) this.drop(made);
  }

  /** The settings say it although it was not applied, or nobody knows whether it was. */
  private keepSaved(made: Made): void {
    made.isSaved = true;
    this.replaceEarlier(made);
  }

  private waitForFile({ block }: SaveError, made: Made): void {
    this.isFile = true;
    this.isBlock = block !== undefined;
    this.replaceEarlier(made);
  }

  /**
   * Gives a device another area in Home Assistant. It leaves the one that this page gave it, then the
   * settings remember the answer, then it enters the new one: wherever that breaks off, the settings
   * never name another area than Home Assistant has, which would look like one of somebody else.
   * What applied before is asked when it is its turn, because an earlier answer may have failed or
   * somebody else may have given it an area, which is never touched.
   */
  private async move(hass: HomeAssistant, made: Made, { deviceId, areaId }: Move): Promise<void> {
    const track = this.tracks.get(deviceId) ?? this.trackOf(hass, deviceId);
    const answer = this.configBefore(made)?.assumed_rooms?.[deviceId];
    const from = await storedRoom(hass, deviceId);
    const ofOthers = (): Refusal => new Refusal(t(hass, "found_settled"));
    if (from !== null && from !== answer && from !== areaId) throw ofOthers();
    const write = (id: string | null): Promise<void> =>
      track.change(id, () => storeRoom(hass, deviceId, id));
    /** Saving takes a moment, in which somebody else can have given it an area. */
    const enter = async (id: string): Promise<void> => {
      const now = await storedRoom(hass, deviceId);
      if (now === id) return;
      if (now !== null) throw ofOthers();
      await write(id);
    };
    const isLeaving = from !== null && from !== areaId;
    const putBack = async (): Promise<void> => {
      if (!isLeaving) return;
      // If that fails, it is in no area, and the line says that the earlier answer is not there yet.
      await enter(from).catch((reason: unknown) =>
        console.warn("Full House: a device could not be put back into its room", reason),
      );
    };
    if (isLeaving) await write(null);
    let file: SaveError | undefined;
    try {
      await saveSettings(hass, this.urlPath, made.change);
    } catch (error) {
      // A dashboard in a file is no reason not to do it; the user copies what it remembers.
      if (!(error instanceof SaveError) || error.reason !== "yaml") {
        if (!(error instanceof SaveError && error.isAnswerLost)) await putBack();
        throw error;
      }
      file = error;
    }
    try {
      if (areaId !== null) await enter(areaId);
    } catch (error) {
      if (error instanceof Refusal) {
        if (file || (await this.saysAgain(hass, deviceId, answer))) await putBack();
        else this.keepSaved(made);
      } else if (file) {
        // Without an answer it may be done all the same, and then has to be remembered.
        this.waitForFile(file, made);
        made.isUncertain = true;
      } else this.keepSaved(made);
      throw error;
    }
    if (file) throw file;
  }

  /** Whether the settings could be given their earlier answer back. */
  private async saysAgain(
    hass: HomeAssistant,
    deviceId: string,
    answer: string | false | undefined,
  ): Promise<boolean> {
    try {
      await saveSettings(hass, this.urlPath, (config) => answerAgain(config, deviceId, answer));
      return true;
    } catch (reason) {
      // What is left in the settings means nothing as long as it was not carried out.
      console.warn("Full House: an answer could not be taken back", reason);
      return false;
    }
  }

  /** The settings as they are without this choice and later ones. */
  private configBefore({ at }: Made): FullHouseConfig | undefined {
    const { dashboard } = this;
    return (
      dashboard &&
      this.made
        .filter((other) => other.at < at)
        .reduce((config, { change }) => change(config), dashboard)
    );
  }

  /** What it decides about needs neither the earlier choices nor their failures any more. */
  private replaceEarlier(made: Made): void {
    this.made = this.made.filter(
      (other) =>
        other.at >= made.at || other.setting !== made.setting || !isWithin(other.sets, made.sets),
    );
    for (const [key, { open, at, setting }] of this.errors) {
      if (at > made.at || setting !== made.setting) continue;
      for (const it of made.sets) open.delete(it);
      if (open.size === 0) this.errors.delete(key);
    }
  }

  private drop(made: Made): void {
    this.made = this.made.filter((other) => other !== made);
  }

  private changed(): void {
    this.corrected = undefined;
    for (const listener of this.listeners) listener();
  }
}

let session: FoundSession | undefined;

const isOpen = (): boolean => session?.path === window.location.pathname;

/** Goes on with the page that is open, or begins anew. */
export function openSession(): FoundSession {
  if (!session || !isOpen()) session = new FoundSession();
  return session;
}

/**
 * Forgets the page when it was left. Home Assistant changes the address before it takes a page away;
 * with the same address it only draws it anew.
 */
export function leaveSession(): void {
  if (!isOpen()) session = undefined;
}
