export const HOME_PATH = "home";

/** The view of a room; the prefix keeps an area called "Home" apart from the home view. */
export const roomPath = (roomId: string): string => `room-${roomId}`;

/** The views of the topics, and those that explain them. */
export const TOPIC_PATHS = {
  today: "topic-today",
  household: "topic-household",
  security: "topic-security",
  home: "topic-home",
  unassigned: "topic-unassigned",
  found: "topic-found",
} as const;

/** Opens another view of the same dashboard; the one that is open already needs no step back. */
export function navigate(node: HTMLElement, viewPath: string): void {
  const dashboard = window.location.pathname.split("/")[1] ?? "";
  const target = `/${dashboard}/${viewPath}`;
  if (window.location.pathname === target) return;
  window.history.pushState(null, "", target);
  node.dispatchEvent(
    new CustomEvent("location-changed", {
      detail: { replace: false },
      bubbles: true,
      composed: true,
    }),
  );
}
