import { useLocation } from "@solidjs/router";
import { createEffect } from "solid-js";

/**
 * The router restores only places it saw a scroll event for, so back to a page left at its top kept the place of the
 * page left now. Called once by the shell, it reports every page's place after it opened.
 */
export function useTopPlaces() {
  const location = useLocation();
  createEffect(
    () => location.pathname + location.search,
    () => {
      // The router writes the history entry only after the new page has settled.
      const timer = setTimeout(() => window.dispatchEvent(new Event("scroll")));
      return () => clearTimeout(timer);
    },
  );
}
