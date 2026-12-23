import { useLocation } from "@solidjs/router";
import { useHref } from "@/i18n/routing";
import { useCurrentRoute } from "./use-current-route";

/** The sign in page's address that brings the visitor back to where they are now, the home page leads on to the jobs. */
export function useSigninHref() {
  const href = useHref();
  const location = useLocation();
  const route = useCurrentRoute();
  const here = () => location.pathname + location.search;
  return () => {
    if (route.current() === "/signin") return here();
    return href("/signin", undefined, {
      return_to: route.current() === "/" ? undefined : here(),
    });
  };
}
