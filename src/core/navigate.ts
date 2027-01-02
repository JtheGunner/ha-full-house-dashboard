export const HOME_PATH = "home";

/** The view of a room; the prefix keeps an area called "Home" apart from the home view. */
export const roomPath = (roomId: string): string => `room-${roomId}`;

/** The views of the topics, and those that explain them. */
export const TOPIC_PATHS = {
  today: "topic-today",
  household: "topic-household",
  security: "topic-security",
  home: "topic-home",
  energy: "topic-energy",
  projects: "topic-projects",
  technology: "topic-technology",
  projects_technology: "topic-projects-technology",
  good_to_know: "topic-good-to-know",
  activity: "topic-activity",
  unassigned: "topic-unassigned",
  found: "topic-found",
} as const;

/**
 * Opens another view of the same dashboard; the one that is open already needs no step back. With
 * `replace` nothing leads back to the view that is left, for one that is gone.
 */
export function navigate(node: HTMLElement, viewPath: string, replace = false): void {
  const dashboard = window.location.pathname.split("/")[1] ?? "";
  const target = `/${dashboard}/${viewPath}`;
  if (window.location.pathname === target) return;
  window.history[replace ? "replaceState" : "pushState"](null, "", target);
  node.dispatchEvent(
    new CustomEvent("location-changed", {
      detail: { replace },
      bubbles: true,
      composed: true,
    }),
  );
}
