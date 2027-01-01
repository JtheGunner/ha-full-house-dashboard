/** What can be changed of the pages that are there by themselves. */
import type { TemplateResult } from "lit";
import type { FullHouseConfig } from "../core/config";
import { TOPIC_KEYS, topicsOfPage, type PageTopic } from "../core/page-names";
import { nameStart, nameTopic, showToEveryone } from "../core/topics-edit";
import { isFieldTopic } from "../core/topics/field-pages";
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
  const { names = {}, show_to_everyone } = config.topics ?? {};
  const topics = topicsOfPage(topic);
  const nameFields = topics.map<Field>((name) => ({
    name,
    label: topics.length > 1 ? TOPIC_KEYS[name] : "name",
    selector: { text: {} },
  }));
  const isForField = isFieldTopic(topic);
  return form(
    hass,
    isForField ? [...nameFields, FOR_EVERYONE] : nameFields,
    {
      ...Object.fromEntries(topics.map((name) => [name, names[name] ?? ""])),
      ...(isForField && { show_to_everyone: show_to_everyone === true }),
    },
    (changed) => {
      let next = config;
      for (const name of topics)
        if (name in changed) next = nameTopic(next, name, text(changed[name]));
      if ("show_to_everyone" in changed)
        next = showToEveryone(next, changed.show_to_everyone === true);
      change(next);
    },
  );
}
