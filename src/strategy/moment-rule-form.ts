import { html, type TemplateResult } from "lit";
import {
  entityIdOf,
  MOMENT_WORDS,
  WEEKDAYS,
  type MomentContent,
  type MomentItem,
  type MomentRule,
  type MomentWord,
} from "../core/config";
import { t, type LocaleKey } from "../core/i18n";
import type { WhenType } from "../core/moment/edit";
import { isWord } from "../core/moment/tiles";
import { fieldsOf } from "../core/moment/when-fields";
import { weekdayName } from "../core/moment/when-text";
import type { HomeAssistant, LovelaceCardConfig } from "../core/types";
import { form, text, type Field, type Values } from "./settings-parts";

/** The two kinds of content, of which a rule has one. */
export type ContentKind = "tiles" | "cards";
export type CardsChanged = CustomEvent<{ cards: LovelaceCardConfig[]; isValid: boolean }>;

const KIND_LABELS: Record<WhenType, LocaleKey> = {
  time: "moment_time",
  date: "moment_date",
  calendar: "moment_calendar",
};
const WORD_LABELS: Record<MomentWord, LocaleKey> = {
  events: "moment_word_events",
  tasks: "moment_word_tasks",
  weather: "weather",
  lights: "lights",
  openings: "chip_openings",
};

const optionsOf = <T extends string>(
  hass: HomeAssistant,
  labels: Record<T, LocaleKey>,
): { value: T; label: string }[] =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: t(hass, labels[value]) }));

export interface RuleChanges {
  rule: (change: Partial<MomentRule>) => void;
  kind: (type: WhenType) => void;
  /** The changed fields of the kind, as `whenOf` takes them. */
  when: (changed: Values) => void;
}

/** Name and icon of a rule, and when it applies. `today` is the day at home. */
export function ruleForm(
  hass: HomeAssistant,
  { name, icon, when }: MomentRule,
  { hasCalendars, today }: { hasCalendars: boolean; today: string },
  changes: RuleChanges,
): TemplateResult {
  const kinds = optionsOf(hass, KIND_LABELS).filter(
    ({ value }) => value !== "calendar" || hasCalendars || when.type === "calendar",
  );
  return html`${form(
    hass,
    [
      { name: "name", label: "name", selector: { text: {} } },
      { name: "icon", label: "icon", selector: { icon: {} } },
      {
        name: "kind",
        label: "moment_kind",
        selector: { select: { mode: "dropdown", options: kinds } },
      },
    ],
    { name, icon, kind: when.type },
    ({ kind, ...changed }) => {
      if (kind) changes.kind(kind as WhenType);
      const texts = Object.entries(changed).map(([key, value]) => [key, text(value)]);
      if (texts.length > 0) changes.rule(Object.fromEntries(texts));
    },
  )}
  ${form(hass, whenFields(hass, when.type), fieldsOf(when, today), changes.when)}`;
}

function whenFields(hass: HomeAssistant, type: WhenType): Field[] {
  const times: Field[] = [
    { name: "start", label: "moment_start", selector: { time: { no_second: true } } },
    { name: "end", label: "moment_end", selector: { time: { no_second: true } } },
  ];
  const minutes = { number: { min: 0, max: 180, step: 5, mode: "box" } };
  switch (type) {
    case "time": {
      const options = WEEKDAYS.map((value) => ({ value, label: weekdayName(hass, value, "long") }));
      const selector = { select: { multiple: true, mode: "dropdown", options } };
      return [...times, { name: "weekdays", label: "moment_weekdays", selector }];
    }
    case "date":
      return [
        { name: "from", label: "moment_first_day", selector: { date: {} } },
        { name: "to", label: "moment_last_day", selector: { date: {} } },
        { name: "yearly", label: "moment_yearly", selector: { boolean: {} } },
        ...times,
      ];
    case "calendar":
      return [
        {
          name: "calendar",
          label: "moment_calendar",
          selector: { entity: { filter: { domain: "calendar" } } },
        },
        { name: "search", label: "moment_search", selector: { text: {} } },
        { name: "before", label: "moment_before", selector: minutes },
        { name: "after", label: "moment_after", selector: minutes },
      ];
  }
}

/** What a rule shows: tiles, or cards of the user. */
export function contentForm(
  hass: HomeAssistant,
  { tiles = [], cards = [] }: MomentContent,
  { kind, isLocked }: { kind: ContentKind; isLocked: boolean },
  changes: {
    kind: (kind: ContentKind) => void;
    tiles: (tiles: MomentItem[]) => void;
    cards: (event: CardsChanged) => void;
  },
): TemplateResult {
  const kinds = optionsOf(hass, { tiles: "moment_content_tiles", cards: "moment_content_cards" });
  return html`${form(
    hass,
    [
      {
        name: "content",
        label: "moment_content",
        selector: { select: { mode: "dropdown", options: kinds } },
      },
    ],
    { content: kind },
    ({ content }) => content && changes.kind(content as ContentKind),
    isLocked,
  )}
  ${
    kind === "tiles"
      ? tilesForm(hass, tiles, changes.tiles)
      : html`<fh-cards-editor
          .hass=${hass}
          .cards=${cards}
          @fh-cards-changed=${changes.cards}
        ></fh-cards-editor>`
  }`;
}

function tilesForm(
  hass: HomeAssistant,
  tiles: MomentItem[],
  change: (tiles: MomentItem[]) => void,
): TemplateResult {
  const words = tiles.filter(isWord);
  const devices = tiles.filter((item) => !isWord(item)).map(entityIdOf);
  const options = MOMENT_WORDS.map((value) => ({ value, label: t(hass, WORD_LABELS[value]) }));
  return form(
    hass,
    [
      {
        name: "words",
        label: "moment_words",
        selector: { select: { multiple: true, mode: "dropdown", reorder: true, options } },
      },
      {
        name: "devices",
        label: "moment_devices",
        selector: { entity: { multiple: true, reorder: true } },
      },
    ],
    { words, devices },
    (changed) => {
      const chosen = { words, devices, ...changed };
      const ids = [chosen.words, chosen.devices].flatMap((list) =>
        Array.isArray(list) ? (list as string[]) : [],
      );
      // Entries that stay keep the way they were written.
      change(ids.map((id) => tiles.find((item) => entityIdOf(item) === id) ?? id));
    },
  );
}
