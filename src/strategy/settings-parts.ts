import { css, html, nothing, type TemplateResult } from "lit";
import { t, type LocaleKey } from "../core/i18n";
import type { HomeAssistant } from "../core/types";
import type { SortController } from "../popup/editor/sort-controller";

export interface Field {
  name: string;
  label: LocaleKey;
  /** A sentence below the field. */
  helper?: LocaleKey;
  selector: object;
  /** Always has a value, so there is no button to empty it. */
  required?: boolean;
}

export type Values = Record<string, unknown>;

/**
 * What was typed. The field gets it back at once, so a space at the end has to stay: the next word
 * may follow. Only spaces are nothing.
 */
export const text = (value: unknown): string =>
  typeof value === "string" && value.trim() !== "" ? value : "";

/** The list a row belongs to: how it is sorted, and which of its rows is open. */
export interface List {
  hass: HomeAssistant;
  sort: SortController;
  /** The row whose details are shown, such as "rooms/kitchen". */
  opened: string | undefined;
  open: (id: string | undefined) => void;
}

export const partStyles = css`
  li ha-icon.room {
    flex: none;
    color: var(--fh-text-soft);
    --mdc-icon-size: 22px;
  }
  li.plain .row {
    padding-inline-start: 10px;
  }
  .kind {
    display: block;
    font-size: 14px;
    font-weight: 400;
    color: var(--fh-text-soft);
  }
  .form {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    padding: 12px 8px 8px;
  }
`;

/** One line of a list, with its details below while it is open. */
export function row(
  { hass, sort, opened, open }: List,
  {
    list,
    key,
    label,
    note,
    isHidden = false,
    isSortable = false,
    head = nothing,
    tools,
    details,
  }: {
    list: string;
    key: string;
    label: string;
    note?: string;
    isHidden?: boolean;
    isSortable?: boolean;
    head?: TemplateResult | typeof nothing;
    tools: TemplateResult | typeof nothing;
    /** Without them, the row has no button to edit it. */
    details?: () => TemplateResult;
  },
): TemplateResult {
  const id = `${list}/${key}`;
  const isOpen = opened === id;
  const classes = [
    isHidden && "hidden",
    !isSortable && "plain",
    sort.isDragged(list, key) && "dragged",
  ];
  return html`<li data-key=${key} class=${classes.filter(Boolean).join(" ")}>
    <div class="row">
      ${
        isSortable
          ? html`<button
              class="icon handle"
              aria-label="${t(hass, "move")}: ${label}"
              title=${t(hass, "move")}
              @pointerdown=${sort.start}
            >
              <ha-icon icon="mdi:drag-horizontal-variant"></ha-icon>
            </button>`
          : nothing
      }
      ${head}
      <span class="grow">${label}${note ? html`<span class="kind">${note}</span>` : nothing}</span>
      ${tools}
      ${
        details
          ? tool(
              hass,
              isOpen ? "mdi:chevron-up" : "mdi:pencil-outline",
              "edit",
              label,
              () => open(isOpen ? undefined : id),
              isOpen,
            )
          : nothing
      }
    </div>
    ${isOpen && details ? html`<div class="form">${details()}</div>` : nothing}
  </li>`;
}

/** A button that is only an icon, for what is called `label`. */
export function tool(
  hass: HomeAssistant,
  icon: string,
  action: LocaleKey,
  label: string,
  run: () => void,
  isExpanded?: boolean,
): TemplateResult {
  return html`<button
    class="icon"
    aria-label="${t(hass, action)}: ${label}"
    title=${t(hass, action)}
    aria-expanded=${isExpanded ?? nothing}
    @click=${run}
  >
    <ha-icon .icon=${icon}></ha-icon>
  </button>`;
}

/**
 * Home Assistant's own fields; they bring the pickers for entities, icons and colours. Only the
 * fields that differ are handed on: the others may show what is automatic.
 */
export function form(
  hass: HomeAssistant,
  fields: Field[],
  data: Values,
  change: (values: Values) => void,
  isDisabled = false,
): TemplateResult {
  const labels = Object.fromEntries(fields.map(({ name, label }) => [name, label]));
  const helpers = Object.fromEntries(fields.map(({ name, helper }) => [name, helper]));
  const helperOf = ({ name }: { name: string }): string | undefined =>
    helpers[name] && t(hass, helpers[name]);
  return html`<ha-form
    .hass=${hass}
    .data=${data}
    .disabled=${isDisabled}
    .schema=${fields.map(({ name, selector, required }) => ({ name, selector, required }))}
    .computeLabel=${({ name }: { name: string }) => t(hass, labels[name]!)}
    .computeHelper=${helperOf}
    @value-changed=${(event: CustomEvent<{ value: Values }>) => {
      event.stopPropagation();
      const { value } = event.detail;
      const changed = fields
        .map(({ name }) => name)
        .filter((name) => JSON.stringify(value[name]) !== JSON.stringify(data[name]));
      if (changed.length > 0)
        change(Object.fromEntries(changed.map((name) => [name, value[name]])));
    }}
  ></ha-form>`;
}
