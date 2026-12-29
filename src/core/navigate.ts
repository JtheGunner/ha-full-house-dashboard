export const HOME_PATH = "home";

/** The view of a room; the prefix keeps an area called "Home" apart from the home view. */
export const roomPath = (roomId: string): string => `room-${roomId}`;

/** Opens another view of the same dashboard. */
export function navigate(node: HTMLElement, viewPath: string): void {
  const dashboard = window.location.pathname.split("/")[1] ?? "";
  window.history.pushState(null, "", `/${dashboard}/${viewPath}`);
  node.dispatchEvent(
    new CustomEvent("location-changed", {
      detail: { replace: false },
      bubbles: true,
      composed: true,
    }),
  );
}
