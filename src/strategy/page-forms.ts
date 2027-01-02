/** What can be changed of the pages that are there by themselves. */
import { html, type TemplateResult } from "lit";
import type { FullHouseConfig } from "../core/config";
import { t } from "../core/i18n";
import { TOPIC_KEYS, topicsOfPage, type PageTopic } from "../core/page-names";
import { hideWeight, nameStart, nameTopic, showToEveryone } from "../core/topics-edit";
import { CLOSED_FIELDS, fieldsOf, isFieldTopic } from "../core/topics/field-pages";
import type { HomeAssistant } from "../core/types";
import { form, text, type Field } from "./settings-parts";

type Change = (config: FullHouseConfig) => void;

/** One setting for both pages of fields. */
const FOR_EVERYONE: Field = {
  name: "show_to_everyone",
  label: "show_to_everyone",
  helper: "show_to_everyone_note",
  selector: { boolean: {} },
};

/** Only for Activity. */
const WITHOUT_WEIGHT: Field = {
  name: "hide_weight",
  label: "hide_weight",
  selector: { boolean: {} },
};

/** The name of Start, which only the bar shows. */
export const startForm = (
  hass: HomeAssistant,
  config: FullHouseConfig,
  change: Change,
): TemplateResult =>
  form(
    hass,
    [{ name: "home", label: "name", selector: { text: {} } }],
    { home: config.bar?.home ?? "" },
    ({ home }) => change(nameStart(config, text(home))),
  );

/** The name of a page, or of each topic on a shared one, which is called after them. */
export function topicForm(
  hass: HomeAssistant,
  config: FullHouseConfig,
  topic: PageTopic,
  change: Change,
): TemplateResult {
  const { names = {}, show_to_everyone, hide_weight } = config.topics ?? {};
  const topics = topicsOfPage(topic);
  const nameFields = topics.map<Field>((name) => ({
    name,
    label: topics.length > 1 ? TOPIC_KEYS[name] : "name",
    selector: { text: {} },
  }));
  // Everybody sees energy and what is good to know anyway.
  const isForField =
    isFieldTopic(topic) && fieldsOf(topic).some((name) => CLOSED_FIELDS.includes(name));
  const isActivity = topic === "activity";
  const fields = form(
    hass,
    [...nameFields, ...(isForField ? [FOR_EVERYONE] : []), ...(isActivity ? [WITHOUT_WEIGHT] : [])],
    {
      ...Object.fromEntries(topics.map((name) => [name, names[name] ?? ""])),
      ...(isForField && { show_to_everyone: show_to_everyone === true }),
      ...(isActivity && { hide_weight: hide_weight === true }),
    },
    (changed) => {
      let next = config;
      for (const name of topics)
        if (name in changed) next = nameTopic(next, name, text(changed[name]));
      if ("show_to_everyone" in changed)
        next = showToEveryone(next, changed.show_to_everyone === true);
      if ("hide_weight" in changed) next = hideWeight(next, changed.hide_weight === true);
      change(next);
    },
  );
  return isActivity
    ? html`<p class="note">${t(hass, "activity_note")}</p>
        ${fields}`
    : fields;
}
