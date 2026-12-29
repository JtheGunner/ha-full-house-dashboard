import { css, html, nothing, type TemplateResult } from "lit";
import { MEDIA, supports } from "../../core/features";
import { t } from "../../core/i18n";
import type { HassEntityState, HomeAssistant } from "../../core/types";
import { controlStyles, DeviceControls, type IconButton } from "./base-controls";

/** What is playing, playback, volume and source of a media player. */
export class MediaControls extends DeviceControls {
  static override styles = [
    controlStyles,
    css`
      .now {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      img {
        flex: none;
        width: 72px;
        height: 72px;
        object-fit: cover;
        border-radius: var(--fh-radius-control);
      }
      .title {
        font-size: 15px;
        font-weight: 600;
        overflow-wrap: anywhere;
      }
      .artist {
        font-size: 13px;
        color: var(--fh-text-soft);
        overflow-wrap: anywhere;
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

  protected override controls(hass: HomeAssistant, state: HassEntityState): unknown[] {
    if (["off", "standby"].includes(state.state)) return [this.power(hass, state, false)];
    return [
      this.nowPlaying(state),
      this.playback(hass, state),
      this.volume(hass, state),
      supports(state, MEDIA.SOURCE)
        ? this.choice(
            t(hass, "source"),
            state.attributes.source_list,
            state.attributes.source,
            (source) => source,
            (source) => this.call("select_source", { source }),
          )
        : nothing,
      this.power(hass, state, true),
    ];
  }

  private nowPlaying(state: HassEntityState): TemplateResult | typeof nothing {
    const { media_title, media_artist, media_series_title, entity_picture } = state.attributes;
    const artist = media_artist ?? media_series_title;
    if (!media_title && !entity_picture) return nothing;
    return html`<div class="now">
      ${
        typeof entity_picture === "string"
          ? html`<img
              src=${entity_picture}
              alt=""
              @error=${(event: Event) => (event.target as HTMLElement).remove()}
            />`
          : nothing
      }
      <div>
        <div class="title">${media_title}</div>
        ${artist ? html`<div class="artist">${artist}</div>` : nothing}
      </div>
    </div>`;
  }

  private playback(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const isPlaying = state.state === "playing";
    const buttons: IconButton[] = [];
    if (supports(state, MEDIA.PREVIOUS))
      buttons.push({
        icon: "mdi:skip-previous",
        label: t(hass, "previous"),
        action: () => this.call("media_previous_track"),
      });
    if (supports(state, isPlaying ? MEDIA.PAUSE : MEDIA.PLAY))
      buttons.push({
        icon: isPlaying ? "mdi:pause" : "mdi:play",
        label: t(hass, isPlaying ? "pause" : "play"),
        action: () => this.call(isPlaying ? "media_pause" : "media_play"),
      });
    if (supports(state, MEDIA.NEXT))
      buttons.push({
        icon: "mdi:skip-next",
        label: t(hass, "next"),
        action: () => this.call("media_next_track"),
      });
    return this.buttons(buttons);
  }

  private volume(hass: HomeAssistant, state: HassEntityState): TemplateResult | typeof nothing {
    const level = state.attributes.volume_level;
    const isMuted = state.attributes.is_volume_muted === true;
    const mute = supports(state, MEDIA.MUTE)
      ? html`<button
          class=${isMuted ? "on" : ""}
          aria-label=${t(hass, "mute")}
          aria-pressed=${isMuted}
          @click=${() => this.call("volume_mute", { is_volume_muted: !isMuted })}
        >
          <ha-icon .icon=${isMuted ? "mdi:volume-off" : "mdi:volume-high"}></ha-icon>
        </button>`
      : nothing;
    if (supports(state, MEDIA.VOLUME) && typeof level === "number") {
      const percent = Math.round(level * 100);
      return this.row(
        t(hass, "volume"),
        isMuted ? t(hass, "muted") : `${percent} %`,
        html`<div class="volume">
          <fh-slider
            label=${t(hass, "volume")}
            value-text="${percent} %"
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
        <button aria-label=${t(hass, "quieter")} @click=${() => this.call("volume_down")}>
          <ha-icon icon="mdi:volume-minus"></ha-icon>
        </button>
        <button aria-label=${t(hass, "louder")} @click=${() => this.call("volume_up")}>
          <ha-icon icon="mdi:volume-plus"></ha-icon>
        </button>
        ${mute}
      </div>`,
    );
  }

  private power(
    hass: HomeAssistant,
    state: HassEntityState,
    isOn: boolean,
  ): TemplateResult | typeof nothing {
    if (!supports(state, isOn ? MEDIA.TURN_OFF : MEDIA.TURN_ON)) return nothing;
    return html`<button @click=${() => this.call(isOn ? "turn_off" : "turn_on")}>
      ${t(hass, isOn ? "turn_off" : "turn_on")}
    </button>`;
  }
}
