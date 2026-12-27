import { useLocation } from "@solidjs/router";
import { useLocale } from "@/i18n";
import { matchRoute, type StaticPathname } from "@/i18n/routing";

/** The page the URL shows, and whether a nav entry points at it (the job list owns its detail pages). */
export function useCurrentRoute() {
  const location = useLocation();
  const locale = useLocale();
  const current = () => matchRoute(location.pathname, locale())?.path;
  const isActive = (path: StaticPathname) =>
    current() === path ||
    (path === "/jobs" && current() === "/jobs/:id") ||
    (path === "/freelance" && current() === "/freelance/:id") ||
    (path === "/docs" && current() === "/docs/:id");
  return { current, isActive };
}
