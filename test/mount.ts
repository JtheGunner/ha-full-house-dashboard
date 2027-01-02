import type { LitElement } from "lit";
import { vi } from "vitest";
import "../src/index";
import type { HomeAssistant } from "../src/core/types";

/** Browsers do not report a cancelled animation as an unhandled error, unlike happy-dom. */
const { animate } = Element.prototype;
Element.prototype.animate = function (...options): Animation {
  const animation = animate.apply(this, options);
  animation.finished.catch(() => undefined);
  return animation;
};

export interface ServiceCall {
  domain: string;
  service: string;
  data?: Record<string, unknown>;
}

/** Records the service calls instead of sending them. */
export function recordCalls(hass: HomeAssistant): ServiceCall[] {
  const calls: ServiceCall[] = [];
  hass.callService = vi.fn(async (domain, service, data) => {
    calls.push({ domain, service, data });
  });
  return calls;
}

/** The same home with one entity changed, as a new object like Home Assistant hands it out. */
export function withState(
  hass: HomeAssistant,
  id: string,
  state: string,
  attributes: Record<string, unknown> = {},
): HomeAssistant {
  const old = hass.states[id]!;
  return {
    ...hass,
    states: {
      ...hass.states,
      [id]: { ...old, state, attributes: { ...old.attributes, ...attributes } },
    },
  };
}

export async function mount<T extends LitElement>(tag: string, props: object): Promise<T> {
  const element = Object.assign(document.createElement(tag), props) as T;
  document.body.append(element);
  await element.updateComplete;
  return element;
}

export function find<T extends Element = HTMLElement>(host: Element, selector: string): T {
  const found = host.shadowRoot?.querySelector<T>(selector);
  if (!found) throw new Error(`${host.localName} has no ${selector}`);
  return found;
}

export function findAll<T extends Element = HTMLElement>(host: Element, selector: string): T[] {
  return [...(host.shadowRoot?.querySelectorAll<T>(selector) ?? [])];
}

/** What a finger does that comes down on `from` and is lifted over `to`, with `change` in between. */
export async function tapWhile(
  from: Element,
  change: () => Promise<unknown>,
  to: () => Element,
): Promise<void> {
  const send = (target: Element, type: string): boolean =>
    target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, composed: true, cancelable: true, isPrimary: true }),
    );
  send(from, "pointerdown");
  await change();
  send(to(), "pointerup");
  send(to(), "click");
}

export const textOf = (element: Element): string =>
  (element.textContent ?? "").replace(/\s+/g, " ").trim();

/** All that stands in a part of the page, with attributes, fields and shadow roots. */
export function everythingIn(root: ParentNode): string {
  return [...root.querySelectorAll("*")]
    .flatMap((element) => [
      ...[...element.attributes].map(({ name, value }) => `${name}=${value}`),
      ...[...element.childNodes].map((node) => (node.nodeType === 1 ? "" : node.nodeValue)),
      String((element as HTMLInputElement).value ?? ""),
      element.shadowRoot ? everythingIn(element.shadowRoot) : "",
    ])
    .join("\n");
}
