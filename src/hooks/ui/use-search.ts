import { useLocation } from "@solidjs/router";

/** One search param of the URL, empty when missing. useSearchParams in a route trips RUN_WITH_ANCESTOR_OWNER. */
export function useSearch() {
  const location = useLocation();
  return (key: string) => new URLSearchParams(location.search).get(key) ?? "";
}
