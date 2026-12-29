import type { ReactiveController, ReactiveControllerHost } from "lit";

type Host = ReactiveControllerHost & HTMLElement & { readonly renderRoot: ParentNode };

/**
 * Sorts the rows of a list by dragging their handle or with the arrow keys on it. A list is a
 * `<ul data-list="…">`, its rows are `<li data-key="…">` in the order of the data.
 */
export class SortController implements ReactiveController {
  private dragged: { list: string; key: string } | undefined;

  constructor(
    private readonly host: Host,
    private readonly move: (list: string, from: number, to: number) => void,
  ) {
    host.addController(this);
  }

  hostDisconnected(): void {
    this.stop();
  }

  isDragged(list: string, key: string | number): boolean {
    return this.dragged?.list === list && this.dragged.key === String(key);
  }

  readonly onKey = (event: KeyboardEvent): void => {
    const handle = event.target as HTMLElement;
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (step === undefined || !handle.classList.contains("handle")) return;
    event.preventDefault();
    const place = placeOf(handle);
    if (!place) return;
    this.moveTo(place.list, place.key, this.indexOf(place.list, place.key) + step);
    void this.host.updateComplete.then(() => handle.focus());
  };

  readonly start = (event: PointerEvent): void => {
    if (event.button !== 0) return;
    this.dragged = placeOf(event.currentTarget as HTMLElement);
    this.host.requestUpdate();
    window.addEventListener("pointermove", this.onDrag);
    window.addEventListener("pointerup", this.stop);
    window.addEventListener("pointercancel", this.stop);
  };

  /** On the window, because the dragged row changes its place in the page on the way. */
  private readonly onDrag = (event: PointerEvent): void => {
    if (!this.dragged) return;
    const { list, key } = this.dragged;
    const above = this.rows(list).filter((row) => {
      const { top, height } = row.getBoundingClientRect();
      return row.dataset.key !== key && top + height / 2 < event.clientY;
    });
    this.moveTo(list, key, above.length);
  };

  private readonly stop = (): void => {
    if (this.dragged) this.host.requestUpdate();
    this.dragged = undefined;
    window.removeEventListener("pointermove", this.onDrag);
    window.removeEventListener("pointerup", this.stop);
    window.removeEventListener("pointercancel", this.stop);
  };

  private rows(list: string): HTMLElement[] {
    const element = this.host.renderRoot.querySelector(`ul[data-list="${list}"]`);
    return [...(element?.children ?? [])] as HTMLElement[];
  }

  private indexOf(list: string, key: string): number {
    return this.rows(list).findIndex((row) => row.dataset.key === key);
  }

  private moveTo(list: string, key: string, to: number): void {
    const from = this.indexOf(list, key);
    const target = Math.min(this.rows(list).length - 1, Math.max(0, to));
    if (from >= 0 && from !== target) this.move(list, from, target);
  }
}

function placeOf(handle: HTMLElement): { list: string; key: string } | undefined {
  const key = handle.closest("li")?.dataset.key;
  const list = handle.closest("ul")?.dataset.list;
  return key === undefined || list === undefined ? undefined : { list, key };
}
