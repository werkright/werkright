import { useLocation } from "@solidjs/router";
import { createEffect, createSignal } from "solid-js";
import { localeOf } from "@/i18n";
import { matchRoute } from "@/i18n/routing";

type Origin = { path: string; search: string; steps: number };

// This tab's pages by the router's history depth, a job's own page as null.
const pages: (Omit<Origin, "steps"> | null | undefined)[] = [];
const [origin, setOrigin] = createSignal<Origin>();

/** The page the open job was reached from and how many history steps back it is, none on a direct visit. */
export { origin };

/** Keeps `origin` current, called once by the shell. Other ads of a job and language switches lie between the two. */
export function useOrigin() {
  const location = useLocation();
  createEffect(
    () => location.pathname + location.search,
    () => {
      // The router writes the history entry only after the new page has settled.
      const timer = setTimeout(() => {
        const depth: unknown = history.state?.["_depth"];
        if (typeof depth !== "number") return;
        const path = window.location.pathname;
        const search = window.location.search;
        const job = matchRoute(path, localeOf(path))?.path.endsWith(":id");
        pages[depth] = job ? null : { path, search };
        for (let at = depth - 1; at >= 0 && pages[at] !== undefined; at--) {
          const page = pages[at];
          if (page) {
            setOrigin({ ...page, steps: depth - at });
            return;
          }
        }
        setOrigin(undefined);
      });
      return () => clearTimeout(timer);
    },
  );
}
