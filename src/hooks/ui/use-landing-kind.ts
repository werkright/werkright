import { searches, useRouteSearch } from "@/i18n/routing";
import { KIND_LIST } from "@/lib/config/constants";

/** The category the landing page shows, switched by the header like Jobright's audience switch. */
export function useLandingKind() {
  const search = useRouteSearch(searches["/"]);
  const kind = () => search().kind;
  return { kind, list: () => KIND_LIST[kind()] };
}
