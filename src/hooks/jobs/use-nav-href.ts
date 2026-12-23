import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import {
  searches,
  useHref,
  useRouteSearch,
  type StaticPathname,
} from "@/i18n/routing";

/** The URL of a nav entry. From one listing category to the other it keeps the words and the filters both share. */
export function useNavHref() {
  const href = useHref();
  const route = useCurrentRoute();
  const search = useRouteSearch(searches["/jobs"]);
  return (path: StaticPathname) => {
    const other =
      (path === "/freelance" && route.current() === "/jobs") ||
      (path === "/jobs" && route.current() === "/freelance");
    if (!other) return href(path);
    const s = search();
    return href(path, undefined, {
      q: s.q,
      country: s.country,
      region: s.region,
      field: s.field,
      level: s.level,
      workplace: s.workplace,
      posted: s.posted,
    });
  };
}
