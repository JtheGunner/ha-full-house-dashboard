import type { FullHouseConfig } from "../core/config";
import { saveSettings, SaveError } from "../core/dashboard-store";
import type { Discovery } from "../core/discovery/discovery";
import type { FoundLine } from "../core/found/lines";
import type { LocaleKey } from "../core/i18n";
import { currentUrlPath, SETTINGS_KEY } from "../core/saved-dashboard";
import { shownDashboard } from "../core/shown-dashboard";
import type { HomeAssistant } from "../core/types";
import { toYaml } from "../core/yaml";

type Change = (config: FullHouseConfig) => FullHouseConfig;

/** What the user chose for a line, until the dashboard says it itself. */
interface Made {
  key: string;
  /** What it sets, where a line has several settings; a later choice replaces only the same one. */
  setting: string | undefined;
  /** The keys of the single devices that it sets as well. */
  parts: ReadonlySet<string>;
  change: Change;
  isSaved: boolean;
}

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
  /** What was suggested stays, whatever its values become. */
  readonly offered = new Set<string>();
  private names: HomeAssistant["localize"];
  /** The button that was pressed last, which gets the focus back. */
  pressed: string | undefined;

  private made: Made[] = [];
  private readonly errors = new Map<string, { message: string; change: Change }>();
  private isFile = false;
  /** Whether that file has the settings at its top level, as after "Take control". */
  private isBlock = false;
  private readonly urlPath = currentUrlPath();
  private readonly listeners = new Set<() => void>();
  private settled: FullHouseConfig | undefined;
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
              ...all.slice(index + 1).filter((it) => it.isSaved && made.parts.has(it.key)),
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

  hasProblem(key: string): boolean {
    const isAbout = (made: Made): boolean => made.key === key || made.parts.has(key);
    return this.errors.has(key) || (this.isFile && this.made.some(isAbout));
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
    // With the indentation it has below `strategy`.
    return toYaml({ topics: config.topics ?? {} }, "  ");
  }

  /**
   * Shows a choice at once and saves it. If that fails, it returns and its line says so. `parts`:
   * the keys of the single devices that it sets as well. `covered`: those of the other lines it
   * decides about. Their earlier failures no longer matter.
   */
  async choose(
    hass: HomeAssistant,
    key: string,
    change: Change,
    {
      setting,
      parts = [],
      covered = [],
    }: { setting?: string | undefined; parts?: string[]; covered?: string[] } = {},
  ): Promise<void> {
    const made: Made = { key, setting, parts: new Set(parts), change, isSaved: false };
    // An earlier choice of the same setting stays until this one is saved: it applies again if that fails.
    this.made = [...this.made, made];
    for (const other of [key, ...parts, ...covered]) this.errors.delete(other);
    this.changed();
    if (this.isFile) {
      this.replaceEarlier(made);
      return;
    }
    try {
      await saveSettings(hass, this.urlPath, change);
      made.isSaved = true;
      // After "Take control" the cards have the new settings already, not only once Home Assistant
      // has drawn the dashboard anew.
      const shown = shownDashboard(hass, this.urlPath);
      if (typeof shown === "object" && shown.source !== "strategy") this.settled = undefined;
      this.replaceEarlier(made);
    } catch (error) {
      if (error instanceof SaveError && error.reason === "yaml") {
        this.isFile = true;
        this.isBlock = error.block !== undefined;
      } else {
        const isLast = !this.made.some((other) => this.isAfter(other, made));
        this.drop(made);
        const message = error instanceof Error ? error.message : String(error);
        if (isLast) this.errors.set(key, { message, change });
      }
    }
    this.changed();
  }

  private replaceEarlier(made: Made): void {
    this.made = this.made.filter((other) => !this.isAfter(made, other));
  }

  private isAfter(other: Made, made: Made): boolean {
    return (
      (other.key === made.key || other.parts.has(made.key)) &&
      other.setting === made.setting &&
      this.made.indexOf(other) > this.made.indexOf(made)
    );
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
