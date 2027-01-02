import { css, html, nothing, type TemplateResult } from "lit";
import { MEDIA, supports } from "../../core/features";
import { t } from "../../core/i18n";
import { lookOf } from "../../core/state";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls, type IconButton } from "./base-controls";

const isOff = (state: HassEntityState): boolean => ["off", "standby"].includes(state.state);

/** What is playing, playback, volume and source of a media player. */
export class MediaControls extends DeviceControls {
  static override properties = {
    hass: { attribute: false },
    entity: { type: String },
    broken: { state: true },
  };

  static override styles = [
    controlStyles,
    css`
      .now {
        display: flex;
        align-items: center;
        gap: 14px;
        height: 80px;
      }
      .now > div {
        min-width: 0;
      }
      .picture {
        display: grid;
        place-items: center;
        color: var(--fh-text-soft);
        background: var(--fh-control);
        --mdc-icon-size: 28px;
      }
      img,
      .picture {
        flex: none;
        width: 72px;
        height: 72px;
        object-fit: cover;
        border-radius: var(--fh-radius-control);
      }
      .title {
        font-size: 15px;
        font-weight: 600;
        line-height: 1.25;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        overflow: hidden;
        overflow-wrap: anywhere;
      }
      .artist {
        font-size: 14px;
        color: var(--fh-text-soft);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .volume {
        display: flex;
        gap: 8px;
      }
      .volume fh-slider {
        flex: 1;
      }
      .volume button {
        flex: none;
        width: 52px;
      }
    `,
  ];

  /** The address of a picture that could not be loaded; the next one gets its chance. */
  declare broken: string | undefined;

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    return [
      this.nowPlaying(hass, state),
      this.playback(hass, state),
      this.volume(hass, state),
      supports(state, MEDIA.SOURCE)
        ? this.choice(
            t(hass, "source"),
            state.attributes.source_list,
            state.attributes.source,
            (source) => source,
            (source) => this.call("select_source", { source }),
            isOff(state),
          )
        : nothing,
    ];
  }

  /** Always there and always as high, so that no button below moves with the title. */
  private nowPlaying(hass: HomeAssistant, state: HassEntityState): TemplateResult {
    const { media_title, media_artist, media_series_title, entity_picture } = state.attributes;
    const artist = media_artist ?? media_series_title;
    const title = media_title || (hass.formatEntityState?.(state) ?? state.state);
    return html`<div class="now">
      ${
        typeof entity_picture === "string" && entity_picture !== this.broken
          ? html`<img
              src=${entity_picture}
              alt=""
              @error=${() => (this.broken = entity_picture)}
            />`
          : html`<span class="picture"><ha-icon .icon=${lookOf(state).icon}></ha-icon></span>`
      }
      <div>
        <div class="title" title=${String(title)}>${title}</div>
        ${artist ? html`<div class="artist">${artist}</div>` : nothing}
      </div>
    </div>`;
  }

  private playback(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const isPlaying = state.state === "playing";
    const disabled = isOff(state);
    const buttons: IconButton[] = [];
    if (supports(state, MEDIA.PREVIOUS))
      buttons.push({
        key: "previous",
        icon: "mdi:skip-previous",
        label: t(hass, "previous"),
        disabled,
        action: () => this.call("media_previous_track"),
      });
    if (supports(state, MEDIA.PAUSE | MEDIA.PLAY))
      buttons.push({
        key: "play",
        icon: isPlaying ? "mdi:pause" : "mdi:play",
        label: t(hass, isPlaying ? "pause" : "play"),
        disabled: disabled || !supports(state, isPlaying ? MEDIA.PAUSE : MEDIA.PLAY),
        action: () => this.call(isPlaying ? "media_pause" : "media_play"),
      });
    if (supports(state, MEDIA.NEXT))
      buttons.push({
        key: "next",
        icon: "mdi:skip-next",
        label: t(hass, "next"),
        disabled,
        action: () => this.call("media_next_track"),
      });
    return this.buttons(buttons);
  }

  private volume(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const reported = state.attributes.volume_level;
    const disabled = isOff(state);
    const isIdle = !["playing", "paused"].includes(state.state);
    const level = typeof reported === "number" ? reported : isIdle ? 0 : undefined;
    const isMuted = state.attributes.is_volume_muted === true;
    const mute = supports(state, MEDIA.MUTE)
      ? html`<button
          class=${isMuted ? "on" : ""}
          aria-label=${t(hass, "mute")}
          ?disabled=${disabled}
          aria-pressed=${isMuted}
          @click=${() => this.call("volume_mute", { is_volume_muted: !isMuted })}
        >
          <ha-icon .icon=${isMuted ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>`
      : nothing;
    if (supports(state, MEDIA.VOLUME) && level !== undefined) {
      const percent = Math.round(level * 100);
      return this.row(
        t(hass, "volume"),
        isMuted ? t(hass, "muted") : typeof reported === "number" ? `${percent} %` : "–",
        html`<div class="volume">
          <fh-slider
            label=${t(hass, "volume")}
            unit=" %"
            .disabled=${disabled || typeof reported !== "number"}
            .value=${percent}
            @fh-change=${(event: CustomEvent<{ value: number }>) =>
              this.call("volume_set", { volume_level: event.detail.value / 100 })}
          ></fh-slider>
          ${mute}
        </div>`,
      );
    }
    if (!supports(state, MEDIA.VOLUME_STEP)) return mute;
    return this.row(
      t(hass, "volume"),
      isMuted ? t(hass, "muted") : "",
      html`<div class="buttons">
        <button
          ?disabled=${disabled}
          aria-label=${t(hass, "quieter")}
          @click=${() => this.call("volume_down")}
        >
          <ha-icon icon="mdi:volume-minus"></ha-icon>
        </button>
        <button
          ?disabled=${disabled}
          aria-label=${t(hass, "louder")}
          @click=${() => this.call("volume_up")}
        >
          <ha-icon icon="mdi:volume-plus"></ha-icon>
        </button>
        ${mute}
      </div>`,
    );
  }
}
