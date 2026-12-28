import { useCollections } from "@/components/provider/state/collections-provider";
import { useCurrentRoute } from "./use-current-route";

/** Whether the operator is on one of the /admin pages. Anybody else sees the not found page there with the usual menu. */
export function useAdminArea() {
  const route = useCurrentRoute();
  const collections = useCollections();
  return () =>
    collections.me()?.admin === true &&
    route.current()?.startsWith("/admin") === true;
}
