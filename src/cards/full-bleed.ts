import type { LitElement, ReactiveController } from "lit";
import { around } from "../core/page";

/** How much further to one side than to the other a card in the middle of the page may be. */
const TOLERANCE_PX = 2;

/**
 * Tells a card in `--bleed` how far it is from the edges of the page, so that a row can scroll up to
 * them. Beside other columns, and outside of a page of Home Assistant, it is 0.
 */
export class FullBleed implements ReactiveController {
  private readonly sizes = new ResizeObserver(() => this.measure());
  private page: Element | undefined;

  constructor(private readonly host: LitElement) {
    host.addController(this);
  }

  hostConnected(): void {
    this.page = around(this.host, "hui-view-container");
    if (!this.page) return;
    this.sizes.observe(this.host);
    this.sizes.observe(this.page);
  }

  hostDisconnected(): void {
    this.sizes.disconnect();
  }

  private measure(): void {
    if (!this.page) return;
    const [card, page] = [this.host, this.page].map((element) => element.getBoundingClientRect());
    const [left, right] = [card!.left - page!.left, page!.right - card!.right];
    const isAlone = Math.abs(left - right) <= TOLERANCE_PX && card!.width > page!.width / 2;
    const bleed = isAlone ? Math.max(0, Math.floor(Math.min(left, right))) : 0;
    this.host.style.setProperty("--bleed", `${bleed}px`);
  }
}
