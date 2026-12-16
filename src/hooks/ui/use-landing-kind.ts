import { useSearch } from "@/hooks/ui/use-search";
import { KIND_LIST } from "@/lib/config/constants";
import { JobKind } from "@/openapi/model";

/** The category the landing page shows, switched by the header like Jobright's audience switch. */
export function useLandingKind() {
  const search = useSearch();
  const kind = (): JobKind =>
    search("kind") === JobKind.freelance ? JobKind.freelance : JobKind.job;
  return { kind, list: () => KIND_LIST[kind()] };
}
