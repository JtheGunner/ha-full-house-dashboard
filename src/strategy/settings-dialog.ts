import { css, html, LitElement, nothing, type TemplateResult } from "lit";
import type { FullHouseConfig } from "../core/config";
import { SaveError, saveSettings } from "../core/dashboard-store";
import { t } from "../core/i18n";
import { HOME_PATH, navigate, TOPIC_PATHS } from "../core/navigate";
import type { SavedSettings, SettingsSource } from "../core/saved-dashboard";
import type { PageOrigins } from "../core/page-merge";
import { saveEdited, type Attempt } from "../core/save-attempt";
import type { HomeAssistant } from "../core/types";
import { toYaml } from "../core/yaml";
import { BackButton } from "../popup/back-button";
import { host } from "../popup/controller";
import { editorStyles, footerStyles } from "../popup/editor/editor-styles";
import { frameStyles } from "../popup/frame-styles";
import { generateDashboard } from "./dashboard";
import type { SettingsEditor } from "./settings-editor";

const messageOf = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/**
 * The settings of a dashboard, one tap away from every page. Home Assistant's own dialog for them
 * cannot be opened from here and is gone once it has taken control, so this one also saves.
 */
export class SettingsDialog extends LitElement {
  static override properties = {
    hass: { attribute: false },
    edited: { state: true },
    isValid: { state: true },
    isAsking: { state: true },
    isSaving: { state: true },
    message: { state: true },
    yaml: { state: true },
  };

  static override styles = [
    editorStyles,
    frameStyles,
    footerStyles,
    css`
      dialog {
        width: min(960px, calc(100vw - 48px));
        height: min(820px, calc(100dvh - var(--edge-above) - var(--edge-below)));
        max-height: none;
        margin: max(var(--edge-above), calc((100dvh - 820px) / 2)) auto auto;
      }
      header {
        flex: none;
        border-bottom: 1px solid var(--fh-line);
      }
      .body {
        flex: 1;
        min-height: 0;
        display: block;
        padding: 12px 18px 20px;
        overflow-y: auto;
      }
      .footer {
        flex: none;
        position: static;
        max-height: 55%;
        margin: 0;
        padding: 12px 18px calc(18px + var(--popup-inset-below, 0px));
        overflow-y: auto;
        overscroll-behavior: contain;
        border-top: 1px solid var(--fh-line);
      }
      /* Home Assistant's elements inside must not rise above the footer. */
      fh-settings-editor {
        isolation: isolate;
      }
      @media (min-width: 768px) {
        .body {
          padding: 0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }
        fh-settings-editor {
          flex: 1;
          min-height: 0;
          height: 100%;
        }
      }
      @media (max-width: 600px) {
        dialog {
          --popup-inset-below: var(--bar-below);
          width: 100vw;
          height: calc(100dvh - var(--edge-above));
          max-height: none;
          margin: var(--edge-above) 0 0;
          border-radius: var(--fh-radius-popup) var(--fh-radius-popup) 0 0;
        }
        .body {
          padding: 12px 18px 20px;
        }
      }
      @media (max-height: 500px) {
        header {
          padding: 12px 18px 10px;
        }
        .footer {
          padding: 10px 18px calc(12px + var(--popup-inset-below, 0px));
        }
        .footer pre {
          max-height: 110px;
        }
      }
    `,
  ];

  declare hass: HomeAssistant | undefined;
  declare edited: FullHouseConfig | undefined;
  /** Whether the editor shows nothing that the dashboard could not. */
  declare isValid: boolean;
  /** Someone wants to leave although there are changes. */
  declare isAsking: boolean;
  declare isSaving: boolean;
  declare message: string;
  declare yaml: string;

  /** The settings before the first change. */
  opened: FullHouseConfig | undefined;
  /** Where the settings are kept; "strategy": the dashboard builds itself. */
  source: SettingsSource = "strategy";
  /** Where to save, even if the page behind the dialog changes. */
  urlPath: string | null = null;
  /** Of the own pages in `edited`. */
  private pageOrigins: PageOrigins | undefined;
  /** What was sent without an answer; nobody knows whether it was saved. */
  private lost: Attempt | undefined;
  private path = "";
  private readonly backButton = new BackButton(() => this.requestClose());

  constructor() {
    super();
    this.isValid = true;
    this.isAsking = false;
    this.isSaving = false;
    this.message = "";
    this.yaml = "";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.path = window.location.pathname;
    window.addEventListener("location-changed", this.onNavigate);
    void this.backButton.enter();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("location-changed", this.onNavigate);
    window.removeEventListener("beforeunload", this.onUnload);
    void this.backButton.leave();
  }

  private get isChanged(): boolean {
    return this.edited !== undefined || !this.isValid;
  }

  /** Lets the browser ask before a reload or a closed tab drops the changes. */
  private readonly onUnload = (event: Event): void => event.preventDefault();

  private readonly onNavigate = (): void => {
    if (window.location.pathname !== this.path) this.requestClose();
  };

  /** Asks first when changes would be lost. */
  private readonly requestClose = (): void => {
    if (this.isSaving) this.backButton.mark();
    else if (this.isChanged) {
      this.isAsking = true;
      this.backButton.mark();
    } else this.remove();
  };

  /** Escape, and on Android the back gesture, which reaches an open dialog this way. */
  private onCancel(event: Event): void {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    this.requestClose();
  }

  /** The browser lets us prevent a close by Escape or the back gesture only once in a while. */
  private onClose(event: Event): void {
    if (event.target !== event.currentTarget || !this.isConnected) return;
    (event.currentTarget as HTMLDialogElement).showModal();
    this.requestClose();
  }

  protected override firstUpdated(): void {
    this.renderRoot.querySelector("dialog")?.showModal();
    this.renderRoot.querySelector("h2")?.focus();
    const editor = this.renderRoot.querySelector<SettingsEditor>("fh-settings-editor");
    try {
      if (this.opened) editor?.setConfig(this.opened);
    } catch (error) {
      this.message = messageOf(error);
    }
  }

  protected override updated(): void {
    if (this.isConnected && this.isChanged) window.addEventListener("beforeunload", this.onUnload);
    else window.removeEventListener("beforeunload", this.onUnload);
  }

  protected override render(): TemplateResult | typeof nothing {
    const { hass } = this;
    if (!hass) return nothing;
    return html`<dialog aria-labelledby="title" @close=${this.onClose} @cancel=${this.onCancel}>
      <header>
        <div class="titles">
          <h2 id="title" tabindex="-1">${t(hass, "dashboard_settings")}</h2>
        </div>
        <button class="tool" aria-label=${t(hass, "close")} @click=${this.requestClose}>
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </header>
      <div class="body">
        <fh-settings-editor
          .hass=${hass}
          .isTakenOver=${this.source !== "strategy"}
          .isInOwnDialog=${true}
          .inert=${this.isSaving}
          @config-changed=${this.onChange}
          @fh-settings-checked=${(event: CustomEvent<{ isValid: boolean }>) => {
            this.isValid = event.detail.isValid;
            this.message = "";
            this.yaml = "";
          }}
        ></fh-settings-editor>
      </div>
      ${this.footer(hass)}
    </dialog>`;
  }

  /** Kept here until it is saved; Home Assistant would take the event for a change of its own. */
  private onChange(
    event: CustomEvent<{ config: FullHouseConfig; pageOrigins?: PageOrigins }>,
  ): void {
    event.stopPropagation();
    const { config, pageOrigins } = event.detail;
    this.pageOrigins = pageOrigins;
    const isSame = JSON.stringify(config) === JSON.stringify(this.opened);
    this.edited = isSame ? undefined : config;
  }

  private footer(hass: HomeAssistant): TemplateResult {
    if (this.isAsking)
      return html`<div class="footer" role="alert">
        <p class="problem">${t(hass, "discard_question")}</p>
        <div class="row">
          <button class="keep" @click=${() => (this.isAsking = false)}>
            ${t(hass, "keep_editing")}
          </button>
          <button class="discard" @click=${() => this.remove()}>${t(hass, "discard")}</button>
        </div>
      </div>`;
    return html`<div class="footer">
      ${this.message ? html`<p class="problem" role="alert">${this.message}</p>` : nothing}
      ${this.yaml ? html`<pre tabindex="0">${this.yaml}</pre>` : nothing}
      <div class="row">
        <button class="cancel" @click=${this.requestClose}>${t(hass, "cancel")}</button>
        <button
          class="primary"
          ?disabled=${!this.edited || !this.isValid || this.isSaving}
          @click=${() => void this.save()}
        >
          ${t(hass, "save")}
        </button>
      </div>
    </div>`;
  }

  private async save(): Promise<void> {
    const { hass, opened, edited } = this;
    if (!hass || !opened || !edited || this.isSaving) return;
    this.isSaving = true;
    this.message = "";
    this.yaml = "";
    const options = { origins: this.pageOrigins, dashboard: this.urlPath };
    let strategy = edited;
    let attempt: Attempt | undefined;
    try {
      await saveSettings(hass, this.urlPath, (saved) => {
        const next = saveEdited(saved, opened, edited, options, this.lost);
        ({ attempt, settings: strategy } = next);
        return strategy;
      });
      this.remove();
    } catch (error) {
      if (error instanceof SaveError && error.isAnswerLost) this.lost = attempt;
      if (error instanceof SaveError && error.reason === "yaml") {
        this.message = t(hass, error.block ? "yaml_settings" : "yaml_strategy");
        this.yaml = toYaml(error.block ?? { strategy });
      } else this.message = `${t(hass, "save_failed")}: ${messageOf(error)}`;
    } finally {
      this.isSaving = false;
    }
    if (this.isConnected) return;
    const isFoundHidden = !opened.hide_found && edited.hide_found === true;
    if (this.isPageGone(hass, strategy, isFoundHidden)) await this.goHome();
  }

  /**
   * Whether the page behind the dialog went with the change, such as a room that was hidden. Home
   * Assistant would show another page in its place, or the old one until it is loaded again.
   */
  private isPageGone(
    hass: HomeAssistant,
    config: FullHouseConfig,
    isFoundHidden: boolean,
  ): boolean {
    const path = this.path.split("/")[2];
    // It keeps its address, so only the change that hides it leads away.
    if (path === TOPIC_PATHS.found) return isFoundHidden;
    // Home Assistant also knows its pages by their number.
    if (this.source !== "strategy" || !path || !Number.isNaN(Number(path))) return false;
    return !generateDashboard(config, hass).views.some((view) => view.path === path);
  }

  private async goHome(): Promise<void> {
    // Our entry leaves the history first, which leads back to the page.
    await this.backButton.leave();
    if (window.location.pathname === this.path) navigate(document.body, HOME_PATH, true);
  }
}

const openDialog = (): SettingsDialog | null =>
  host().querySelector<SettingsDialog>("fh-settings-dialog");

/**
 * Hands texts of Home Assistant that are loaded late to settings that are open. Other changes, such
 * as those of states, would only draw everything again.
 */
export function updateSettings(hass: HomeAssistant): void {
  const dialog = openDialog();
  if (dialog?.hass && dialog.hass.localize !== hass.localize) dialog.hass = hass;
}

/** Opens the settings of the dashboard at `urlPath`. */
export function openSettings(
  hass: HomeAssistant,
  urlPath: string | null,
  { config, source }: SavedSettings,
): void {
  if (openDialog()) return;
  const dialog = document.createElement("fh-settings-dialog") as SettingsDialog;
  Object.assign(dialog, { hass, urlPath, opened: config, source });
  host().appendChild(dialog);
}
