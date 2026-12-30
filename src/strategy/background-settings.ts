import { css, html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { keyed } from "lit/directives/keyed.js";
import { type Background, backgroundProblem, type ColorsBackground } from "../core/background";
import {
  backgroundOf,
  builtInDrafts,
  changeDraft,
  type Draft,
  type Drafts,
  readDrafts,
  type Slot,
  writeDrafts,
} from "../core/background-drafts";
import { hasPictureFailed, onPictureAnswer } from "../core/background-picture";
import type { FullHouseConfig } from "../core/config";
import { languageOf, t, type LocaleKey } from "../core/i18n";
import { builtInColors, lowestVeil, previewModes } from "../core/look-preview";
import { friendlyName } from "../core/names";
import { remembered } from "../core/remembered";
import { TIMES, type TimeOfDay, timeOfDay } from "../core/time-of-day";
import { modeOf, type StyleName, styleOf } from "../core/tokens";
import type { HomeAssistant } from "../core/types";
import { editorStyles } from "../popup/editor/editor-styles";

/** What Home Assistant's field for media takes and gives; only the id is stored. */
interface Media {
  media_content_id?: string;
  metadata?: object;
  [key: string]: unknown;
}

const UPLOADED = "media-source://image_upload/";
const IMAGE_ENTITY = "media-source://image/";

/**
 * What the field shows of a stored picture. With the id alone, it shows a sign for a video and a
 * long number. The two addresses are those that Home Assistant gives when such a picture is picked.
 */
function storedMedia(hass: HomeAssistant, image: string): Media {
  const describe = (title?: string, thumbnail?: string): Media => ({
    media_content_id: image,
    metadata: { media_class: "image", title, thumbnail },
  });
  if (image.startsWith(UPLOADED))
    return describe(
      t(hass, "background_picture"),
      `/api/image/serve/${image.slice(UPLOADED.length)}/256x256`,
    );
  if (!image.startsWith(IMAGE_ENTITY)) return describe();
  const entity = image.slice(IMAGE_ENTITY.length);
  const state = hass.states[entity];
  return describe(friendlyName(state, entity), state && `/api/image_proxy/${entity}`);
}

const PICTURE_FIELD = {
  name: "image",
  selector: { media: { accept: ["image/*"], image_upload: true, hide_content_type: true } },
};

/** Hardly anything of a picture is left beyond it. */
const STRONGEST_VEIL = 95;

/** What the look depends on besides the background. */
const lookKey = (hass: HomeAssistant, config: FullHouseConfig): unknown[] => [
  hass.themes,
  hass.selectedTheme?.primaryColor,
  styleOf(config),
  config.accent_color,
];

const presentTime = (hass: HomeAssistant): TimeOfDay => timeOfDay(hass.states, new Date());

const isOwn = ({ kind }: Draft): boolean => kind !== "built-in";

/**
 * The own background of the style that is chosen: colours or a picture, for the whole day or for
 * single times of day. Fires `background-changed` with what is to be stored, nothing for built in.
 * What was entered stays while the element is there, also where something else is shown.
 */
export class BackgroundSettings extends LitElement {
  static override properties = {
    hass: { attribute: false },
    config: { attribute: false },
    drafts: { state: true },
    opened: { state: true },
    problem: { state: true },
  };

  static override styles = [
    editorStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
        color: var(--fh-text);
        font-family: var(--fh-font);
      }
      .settings,
      .part {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
      }
      h3,
      h4 {
        margin: 0;
        font-size: 15px;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .choices {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      /* On the ground of a popup, the colour of controls is hard to tell from it. */
      button {
        background: var(--fh-surface);
        box-shadow: var(--fh-shadow);
      }
      .choices button[aria-pressed="true"] {
        color: var(--fh-on-accent);
        background: var(--fh-accent);
      }
      .times {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 8px;
      }
      .tile {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-content: start;
        justify-content: stretch;
        gap: 0;
        padding: 6px 6px 8px;
        text-align: start;
      }
      .tile[aria-expanded="true"] {
        /* Inside, because the ring around a button is that of the keyboard focus. */
        box-shadow: inset 0 0 0 2px var(--fh-text);
      }
      .tile span {
        padding: 0 4px;
        overflow-wrap: anywhere;
      }
      .tile .name {
        padding-top: 8px;
      }
      .tile .state {
        display: flex;
        align-items: center;
        gap: 4px;
        font-weight: 400;
        color: var(--fh-text-soft);
        --mdc-icon-size: 16px;
      }
      .previews {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 8px;
      }
      figure {
        min-width: 0;
        margin: 0;
      }
      figcaption {
        padding: 6px 4px 0;
        font-size: 14px;
        color: var(--fh-text-soft);
      }
      /* The slider brings room of its own. */
      label {
        gap: 0;
      }
      .veil-title {
        display: flex;
        justify-content: space-between;
        gap: 8px;
      }
      output {
        font-variant-numeric: tabular-nums;
      }
      input[type="range"] {
        height: 44px;
        margin: 0;
        padding: 0;
        background: none;
        accent-color: var(--fh-accent-text);
        cursor: pointer;
      }
      .problem {
        margin: 0;
        padding: 12px 16px;
        font-size: 14px;
        line-height: 1.5;
        border-radius: var(--fh-radius-control);
        background: color-mix(in srgb, var(--fh-warning) 14%, var(--fh-surface-solid));
      }
      .reset {
        justify-self: start;
        text-align: start;
      }
      /* Four in a row would be narrower than their words. */
      @container (max-width: 439px) {
        .times {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare config: FullHouseConfig | undefined;
  /** What was entered, by style. */
  declare drafts: Partial<Record<StyleName, Drafts>>;
  /** The time of day whose choice is shown below the tiles. */
  declare opened: TimeOfDay | undefined;
  /** Why the latest picture does not count. */
  declare problem: LocaleKey | undefined;

  /** What is stored for each style as far as we know, as text; every change is handed back. */
  private readonly known = new Map<StyleName, string>();
  /** Styles whose drafts changed while another one was shown; told once they are shown again. */
  private readonly late = new Set<StyleName>();
  /** What was picked, with its title and thumbnail, which the field shows. */
  private readonly picked = new Map<string, Media>();
  // Every change of a state asks for these, and both take many steps.
  private readonly rememberedVeil = remembered<number>();
  private readonly rememberedStart = remembered<ColorsBackground>();
  private shownStyle: StyleName | undefined;
  private stopListening: (() => void) | undefined;

  constructor() {
    super();
    this.drafts = {};
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // The previews load the pictures; what became of one is said here.
    this.stopListening = onPictureAnswer(() => this.requestUpdate());
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stopListening?.();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("config") && this.config) this.takeConfig(this.config);
  }

  private takeConfig(config: FullHouseConfig): void {
    const style = styleOf(config);
    if (style !== this.shownStyle) {
      this.shownStyle = style;
      this.opened = undefined;
      this.problem = undefined;
    }
    const own = config.backgrounds?.[style] ?? undefined;
    const text = JSON.stringify(own) ?? "";
    if (this.known.get(style) === text) return;
    this.known.set(style, text);
    this.late.delete(style);
    this.drafts = { ...this.drafts, [style]: readDrafts(own, this.drafts[style]) };
  }

  protected override updated(): void {
    const { shownStyle } = this;
    if (shownStyle && this.late.delete(shownStyle)) this.tell(shownStyle);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass, config } = this;
    const style = config && styleOf(config);
    const drafts = style && this.drafts[style];
    if (!hass || !drafts) return nothing;
    const isWholeDay = isOwn(drafts["whole-day"]);
    return html`<div class="settings">
      <h3 id="title">${t(hass, "background_of", { style: t(hass, `style_name_${style}`) })}</h3>
      <div class="choices" role="group" aria-labelledby="title">
        ${this.choice(hass, style, "whole-day", "built-in", "background_day")}
        ${this.kinds(hass, style, "whole-day")}
      </div>
      ${
        isWholeDay
          ? this.editor(hass, config, drafts, "whole-day")
          : this.throughDay(hass, config, drafts)
      }
      ${this.previews(hass, config, drafts)} ${this.reset(hass, style, drafts)}
    </div>`;
  }

  private choice(
    hass: HomeAssistant,
    style: StyleName,
    slot: Slot,
    kind: Draft["kind"],
    label: LocaleKey,
  ): TemplateResult {
    return html`<button
      aria-pressed=${this.drafts[style]![slot].kind === kind}
      @click=${() => {
        this.problem = undefined;
        this.change(style, slot, { kind });
      }}
    >
      ${t(hass, label)}
    </button>`;
  }

  private kinds(hass: HomeAssistant, style: StyleName, slot: Slot): TemplateResult {
    return html`${this.choice(hass, style, slot, "colors", "background_colors")}
    ${this.choice(hass, style, slot, "picture", "background_picture")}`;
  }

  private throughDay(hass: HomeAssistant, config: FullHouseConfig, drafts: Drafts): TemplateResult {
    const { opened } = this;
    return html`<p class="note">${t(hass, "background_day_note")}</p>
      <div class="times" role="group" aria-label=${t(hass, "background_day")}>
        ${TIMES.map((time) => this.tile(hass, config, drafts, time))}
      </div>
      ${opened ? this.time(hass, config, drafts, opened) : nothing}`;
  }

  private tile(
    hass: HomeAssistant,
    config: FullHouseConfig,
    drafts: Drafts,
    time: TimeOfDay,
  ): TemplateResult {
    const background = backgroundOf(drafts[time]);
    const isOpen = this.opened === time;
    return html`<button
      class="tile"
      data-time=${time}
      aria-expanded=${isOpen}
      aria-controls=${isOpen ? "time-settings" : nothing}
      @click=${() => {
        this.opened = isOpen ? undefined : time;
        this.problem = undefined;
      }}
    >
      <fh-background-preview
        small
        .hass=${hass}
        .config=${config}
        .background=${background}
        .mode=${modeOf(hass)}
        .time=${time}
      ></fh-background-preview>
      <span class="name">${t(hass, `time_${time}`)}</span>
      <span class="state"
        >${t(hass, background ? "background_own" : "background_built_in")}
        ${background ? html`<ha-icon icon="mdi:pencil-outline"></ha-icon>` : nothing}</span
      >
    </button>`;
  }

  /** The choice for one time of day. */
  private time(
    hass: HomeAssistant,
    config: FullHouseConfig,
    drafts: Drafts,
    time: TimeOfDay,
  ): TemplateResult {
    const name = t(hass, `time_${time}`);
    return html`<div class="part time" id="time-settings">
      <h4 id="time">${name}</h4>
      <div class="choices" role="group" aria-labelledby="time">
        ${this.kinds(hass, styleOf(config), time)}
      </div>
      ${this.editor(hass, config, drafts, time)}
      ${
        isOwn(drafts[time])
          ? html`<button
              class="reset"
              @click=${() => {
                this.change(styleOf(config), time, { kind: "built-in" });
                void this.focusLater(`[data-time=${time}]`);
              }}
            >
              <ha-icon icon="mdi:restore"></ha-icon
              >${t(hass, "background_reset_time", { time: name })}
            </button>`
          : nothing
      }
    </div>`;
  }

  private editor(
    hass: HomeAssistant,
    config: FullHouseConfig,
    drafts: Drafts,
    slot: Slot,
  ): TemplateResult | typeof nothing {
    const { kind } = drafts[slot];
    if (kind === "built-in") return nothing;
    const content =
      kind === "colors"
        ? this.colors(hass, config, drafts, slot)
        : this.picture(hass, config, drafts, slot);
    // Another one each, so that a half-typed text does not move on to another time or style.
    return html`${keyed(`${styleOf(config)} ${slot}`, content)}`;
  }

  /** Starts with the colours of the built-in background. */
  private colors(
    hass: HomeAssistant,
    config: FullHouseConfig,
    drafts: Drafts,
    slot: Slot,
  ): TemplateResult {
    const { colors } = drafts[slot];
    const style = styleOf(config);
    const time = slot === "whole-day" ? presentTime(hass) : slot;
    const start = this.rememberedStart([...lookKey(hass, config), time], () => ({
      colors: builtInColors(hass, config, time),
    }));
    return html`<fh-gradient-editor
        .hass=${hass}
        .value=${colors ?? start}
        @gradient-changed=${(event: CustomEvent<{ value: ColorsBackground }>) =>
          this.change(style, slot, { colors: event.detail.value })}
      ></fh-gradient-editor>
      ${colors ? nothing : html`<p class="note">${t(hass, "background_no_colors")}</p>`}`;
  }

  private picture(
    hass: HomeAssistant,
    config: FullHouseConfig,
    drafts: Drafts,
    slot: Slot,
  ): TemplateResult {
    const { image } = drafts[slot];
    // The settings around it have loaded the form, if there is one.
    const hasForm = customElements.get("ha-form") !== undefined;
    return html`<div class="part">
      ${
        hasForm
          ? this.pictureField(hass, styleOf(config), slot)
          : html`<p class="note">${t(hass, "background_no_form")}</p>`
      }
      ${this.problem ? html`<p class="problem" role="alert">${t(hass, this.problem)}</p>` : nothing}
      ${
        image && hasPictureFailed(hass, image)
          ? html`<p class="note" role="status">${t(hass, "background_picture_failed")}</p>`
          : nothing
      }
      ${
        image
          ? this.veil(hass, config, drafts, slot)
          : html`<p class="note">${t(hass, "background_no_picture")}</p>`
      }
    </div>`;
  }

  private pictureField(hass: HomeAssistant, style: StyleName, slot: Slot): TemplateResult {
    const { image } = this.drafts[style]![slot];
    const media = image && (this.picked.get(image) ?? storedMedia(hass, image));
    return html`<ha-form
      .hass=${hass}
      .data=${media ? { image: media } : {}}
      .schema=${[PICTURE_FIELD]}
      .computeLabel=${() => t(hass, "background_picture")}
      @value-changed=${(event: CustomEvent<{ value: { image?: Media } }>) => {
        // Home Assistant's dialog would take it for a change of the whole configuration.
        event.stopPropagation();
        const media = event.detail.value.image;
        const id = media?.media_content_id || undefined;
        if (media && id) this.picked.set(id, media);
        this.takePicture(style, slot, id);
      }}
    ></ha-form>`;
  }

  private veil(
    hass: HomeAssistant,
    config: FullHouseConfig,
    drafts: Drafts,
    slot: Slot,
  ): TemplateResult {
    const style = styleOf(config);
    const minimum = this.lowestVeil(hass, config);
    const strongest = Math.max(STRONGEST_VEIL, minimum);
    const veil = Math.min(strongest, Math.max(minimum, Math.round(drafts[slot].veil ?? 0)));
    const percent = new Intl.NumberFormat(languageOf(hass), { style: "percent" }).format(
      veil / 100,
    );
    return html`<div class="part">
      <label>
        <span class="veil-title">${t(hass, "background_veil")} <output>${percent}</output></span>
        <input
          type="range"
          aria-label=${t(hass, "background_veil")}
          aria-valuetext=${percent}
          aria-describedby="veil-note"
          min=${minimum}
          max=${strongest}
          .value=${String(veil)}
          @input=${(event: Event) => {
            const value = Number((event.target as HTMLInputElement).value);
            // The minimum counts anyway, so it is not worth an entry.
            this.change(style, slot, { veil: value > minimum ? value : undefined });
          }}
        />
      </label>
      <p class="note" id="veil-note">${t(hass, "background_veil_note")}</p>
    </div>`;
  }

  private lowestVeil(hass: HomeAssistant, config: FullHouseConfig): number {
    return this.rememberedVeil(lookKey(hass, config), () => lowestVeil(hass, config));
  }

  private previews(hass: HomeAssistant, config: FullHouseConfig, drafts: Drafts): TemplateResult {
    const isWholeDay = isOwn(drafts["whole-day"]);
    const time = (isWholeDay ? undefined : this.opened) ?? presentTime(hass);
    const background = backgroundOf(drafts[isWholeDay ? "whole-day" : time]);
    const modes = previewModes(hass, config);
    const title = isWholeDay
      ? t(hass, "background_preview")
      : t(hass, "background_preview_time", { time: t(hass, `time_${time}`) });
    return html`<h4 class="preview-title">${title}</h4>
      <div class="previews">
        ${modes.map((mode) => this.preview(hass, config, background, mode, time, modes.length > 1))}
      </div>`;
  }

  private preview(
    hass: HomeAssistant,
    config: FullHouseConfig,
    background: Background | undefined,
    mode: "light" | "dark",
    time: TimeOfDay,
    isNamed: boolean,
  ): TemplateResult {
    return html`<figure>
      <fh-background-preview
        .hass=${hass}
        .config=${config}
        .background=${background}
        .mode=${mode}
        .time=${time}
      ></fh-background-preview>
      ${isNamed ? html`<figcaption>${t(hass, `mode_${mode}`)}</figcaption>` : nothing}
    </figure>`;
  }

  private reset(
    hass: HomeAssistant,
    style: StyleName,
    drafts: Drafts,
  ): TemplateResult | typeof nothing {
    const isWholeDay = isOwn(drafts["whole-day"]);
    if (!isWholeDay && !TIMES.some((time) => isOwn(drafts[time]))) return nothing;
    return html`<button
      class="reset"
      @click=${() => {
        this.problem = undefined;
        this.store(style, builtInDrafts(this.drafts[style]!));
        void this.focusLater(".choices button");
      }}
    >
      <ha-icon icon="mdi:restore"></ha-icon
      >${t(hass, isWholeDay ? "background_reset" : "background_reset_all")}
    </button>`;
  }

  /** After a button that is gone with what it did, else the focus would be lost. */
  private async focusLater(selector: string): Promise<void> {
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLElement>(selector)?.focus();
  }

  /** Whether the choice for this part is on the screen. */
  private isShown(style: StyleName, slot: Slot): boolean {
    if (style !== this.shownStyle) return false;
    const isWholeDay = isOwn(this.drafts[style]!["whole-day"]);
    return slot === (isWholeDay ? "whole-day" : this.opened);
  }

  /** A picture can be uploaded long after the user went on to another time or style. */
  private takePicture(style: StyleName, slot: Slot, image: string | undefined): void {
    const problem = image && backgroundProblem({ [style]: { image } })?.message;
    if (!problem) this.change(style, slot, { image });
    else if (this.isShown(style, slot))
      this.problem =
        problem === "config_background_camera" ? "background_camera" : "background_picture_invalid";
  }

  /**
   * Every field changes its own style and time, on top of what is there now: it may fire when
   * something else is shown already.
   */
  private change(style: StyleName, slot: Slot, change: Partial<Draft>): void {
    if (this.isShown(style, slot)) this.problem = undefined;
    this.store(style, changeDraft(this.drafts[style]!, slot, change));
  }

  private store(style: StyleName, drafts: Drafts): void {
    this.drafts = { ...this.drafts, [style]: drafts };
    if (style === this.shownStyle) this.tell(style);
    else this.late.add(style);
  }

  /** Tells what is to be stored for the style that is shown, but only what the dashboard can show. */
  private tell(style: StyleName): void {
    const value = writeDrafts(this.drafts[style]!);
    const text = JSON.stringify(value) ?? "";
    if (text === this.known.get(style) || backgroundProblem({ [style]: value })) return;
    this.known.set(style, text);
    this.dispatchEvent(new CustomEvent("background-changed", { detail: { value } }));
  }
}
