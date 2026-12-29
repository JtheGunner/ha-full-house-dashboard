export interface EditorElements {
  picker: boolean;
  cardEditor: boolean;
  form: boolean;
  yaml: boolean;
}

const LOAD_TIMEOUT_MS = 5000;

let loading: Promise<EditorElements> | undefined;

/**
 * Loads the elements of Home Assistant's own card editor. They are not an official interface:
 * the result says which of them exist, and every caller needs an answer for a missing one.
 */
export function loadEditorElements(): Promise<EditorElements> {
  loading ??= load().then((elements) => {
    if (!elements.cardEditor) loading = undefined;
    return elements;
  });
  return loading;
}

async function load(): Promise<EditorElements> {
  try {
    await Promise.race([requestEditor(), timeout()]);
  } catch (error) {
    console.warn("Full House Dashboard: Home Assistant's card editor is not available", error);
  }
  const has = (tag: string): boolean => customElements.get(tag) !== undefined;
  return {
    picker: has("hui-card-picker"),
    cardEditor: has("hui-card-element-editor"),
    form: has("ha-form"),
    yaml: has("ha-yaml-editor"),
  };
}

/** The editor of the stack card contains the card picker and the editor for any card. */
async function requestEditor(): Promise<void> {
  const helpers = await window.loadCardHelpers?.();
  if (!helpers) return;
  helpers.createCardElement({ type: "vertical-stack", cards: [] });
  await customElements.whenDefined("hui-vertical-stack-card");
  const card = customElements.get("hui-vertical-stack-card") as unknown as {
    getConfigElement?: () => Promise<unknown>;
  };
  await card.getConfigElement?.();
}

const timeout = (): Promise<never> =>
  new Promise((_, reject) =>
    setTimeout(() => reject(new Error("loading took too long")), LOAD_TIMEOUT_MS),
  );
